const net = require("net")
const mqttPacket = require("mqtt-packet")

module.exports = class MqttBroker {
  constructor(port = 1883) {
    this.clients = new Map()
    this.subscriptions = new Map()
    this.server = net.createServer(this.#handleClient.bind(this))
    this.server.listen(port, () => {
      console.log(`🟢 MQTT Broker running on port ${port}`)
    })
  }
  #handleClient(socket) {
    const parser = mqttPacket.parser()
    socket.on("data", (chunk) => parser.parse(chunk))
    parser.on("packet", (packet) => this.#handlePacket(socket, packet))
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
  #handlePacket(socket, packet) {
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
        const grants = []
        for (const sub of packet.subscriptions || []) {
          const topic = sub.topic
          let qos = [0,1,2].includes(sub.qos) ? sub.qos : 0
          if (!this.subscriptions.has(topic)) {
            this.subscriptions.set(topic, new Set())
          }
          this.subscriptions.get(topic).add(socket.clientId)
          grants.push(qos)
          console.log(`[MQTT] ${socket.clientId} subscribed to ${topic}`)
        }
        socket.write(
          mqttPacket.generate({
            cmd: "suback",
            messageId: packet.messageId,
            granted: grants,
          })
        )
        break
      }
      case "publish": {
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
    if (!subs) return
    const bufferPayload = Buffer.isBuffer(payload)
      ? payload
      : Buffer.from(typeof payload === "string" ? payload : JSON.stringify(payload))
    for (const clientId of subs) {
      const client = this.clients.get(clientId)
      if (client) {
        client.write({ topic, payload: bufferPayload, senderId })
      }
    }
  }
}