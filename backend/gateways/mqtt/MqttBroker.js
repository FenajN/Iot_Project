const net = require("net")
const mqttPacket = require("mqtt-packet")

class MqttBroker {
  constructor(port = 1883) {
    this.clients = new Map()
    this.subscriptions = new Map()
    this.server = net.createServer((socket) => this.handleClient(socket))
    this.server.listen(port, () => {
      console.log(`🟢 MQTT Broker running on port ${port}`)
    })
  }
  handleClient(socket) {
    const parser = mqttPacket.parser()
    socket.on("data", (chunk) => {
      parser.parse(chunk)
    })
    parser.on("packet", (packet) => {
      this.handlePacket(socket, packet)
    })
    parser.on("error", (err) => {
      console.error("MQTT parser error:", err)
      socket.destroy()
    })
    socket.on("close", () => {
      const clientId = socket.clientId
      if (clientId) {
        this.clients.delete(clientId)
        for (const subs of this.subscriptions.values()) {
          subs.delete(clientId)
        }
        console.log(`Client disconnected: ${clientId}`)
      }
    })
  }
  handlePacket(socket, packet) {
    switch (packet.cmd) {
      case "connect": {
        const clientId = packet.clientId
        socket.clientId = clientId
        this.clients.set(clientId, {
          socket: socket,
          write: (publishPacket) => {
            try {
              const raw = mqttPacket.generate({
                cmd: "publish",
                topic: publishPacket.topic,
                payload: publishPacket.payload,
                qos: 0,
                retain: false,
                dup: false,
              })
              socket.write(raw)
            } catch (err) {
              console.error("Failed to write MQTT publish packet:", err)
            }
          },
        })
        socket.write(
          mqttPacket.generate({
            cmd: "connack",
            returnCode: 0,
            sessionPresent: false,
          })
        )
        console.log(`Client connected: ${clientId}`)
        break
      }
      case "subscribe": {
        if (!Array.isArray(packet.subscriptions)) {
          console.error("Invalid subscriptions format from client:", packet)
          return
        }
        const grants = []
        const validSubscriptions = []
        for (const sub of packet.subscriptions) {
          if (!sub || typeof sub.topic !== "string") {
            console.warn("Skipping invalid subscription:", sub)
            continue
          }
          const topic = sub.topic
          let qos = sub.qos
          if (typeof qos !== "number" || ![0, 1, 2].includes(qos)) {
            console.warn(`Invalid QoS "${qos}" for topic "${topic}", defaulting to 0`)
            qos = 0
          }
          if (!this.subscriptions.has(topic)) {
            this.subscriptions.set(topic, new Set())
          }
          this.subscriptions.get(topic).add(socket.clientId)
          validSubscriptions.push(sub)
          grants.push(qos)
          console.log(`[MQTT] ${socket.clientId} subscribed to ${topic}`)
        }
        try {
          socket.write(
            mqttPacket.generate({
              cmd: "suback",
              messageId: packet.messageId,
              granted: grants,
            })
          )
        } catch (err) {
          console.error("Failed to generate suback packet:", err)
        }
        break
      }
      case "publish": {
        console.log(socket.clientId)
        this.publish(packet.topic, packet.payload, socket.clientId)
        break
      }
      case "pingreq":
        socket.write(mqttPacket.generate({ cmd: "pingresp" }))
        break
      case "disconnect":
        socket.end()
        break
    }
  }
  publish(topic, payload, senderId) {
    const subs = this.subscriptions.get(topic)
    if (!subs) {
      console.warn(`[MQTT] No subscribers for topic: ${topic}`)
      return
    }
    const payloadBuffer = Buffer.isBuffer(payload)
      ? payload
      : Buffer.from(typeof payload === "string" ? payload : JSON.stringify(payload))
    const packet = {
      topic,
      payload: payloadBuffer,
      senderId,
    }
    for (const clientId of subs) {
      const client = this.clients.get(clientId)
      if (!client) {
        console.warn(`[MQTT] No client found for clientId: ${clientId}`)
        continue
      }
      if (client.write.length === 1) {
        client.write(packet)
      } else {
        const raw = mqttPacket.generate({
          cmd: "publish",
          topic: packet.topic,
          payload: packet.payload,
          qos: 0,
          retain: false,
          dup: false,
        })
        client.socket.write(raw)
      }
    }
  }
}

module.exports = MqttBroker