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
      case "connect":
        this.clients.set(packet.clientId, socket)
        socket.clientId = packet.clientId
        socket.write(
          mqttPacket.generate({
            cmd: "connack",
            returnCode: 0,
            sessionPresent: false,
          })
        )
        console.log(`Client connected: ${packet.clientId}`)
        break
      case "subscribe":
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
            console.warn(
              `Invalid QoS "${qos}" for topic "${topic}", defaulting to 0`
            )
            qos = 0
          }
          if (!this.subscriptions.has(topic)) {
            this.subscriptions.set(topic, new Set())
          }
          this.subscriptions.get(topic).add(socket.clientId)

          validSubscriptions.push(sub)
          grants.push(qos)
        }
        if (grants.length !== validSubscriptions.length) {
          console.error("Mismatch between valid subscriptions and grants", {
            expected: validSubscriptions.length,
            actual: grants.length,
          })
          return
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
      case "publish":
        this.publish(packet.topic, packet.payload, socket.clientId)
        break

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
    const packet = mqttPacket.generate({
      cmd: "publish",
      topic,
      payload,
      qos: 0,
      retain: false,
      dup: false,
    })
    for (const clientId of subs) {
      const clientSocket = this.clients.get(clientId)
      if (clientSocket && clientId !== senderId) {
        clientSocket.write(packet)
      }
    }
  }
}

module.exports = MqttBroker