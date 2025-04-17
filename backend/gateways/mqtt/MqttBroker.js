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
    socket._mqttVersion = 4
    socket.on("data", (chunk) => {
      if (!socket._checkedProtocol && chunk.length > 8) {
        const protoNameLen = chunk.readUInt16BE(2)
        const protoName = chunk.toString("utf8", 4, 4 + protoNameLen)
        const versionByte = chunk.readUInt8(4 + protoNameLen)
        socket._mqttVersion = versionByte
        socket._checkedProtocol = true
        console.log(`[MQTT] Detected protocol version: ${socket._mqttVersion}`)
      }
      parser.parse(chunk)
    })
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
      }
    })
  }
  #handlePacket(socket, packet) {
    const isV5 = socket._mqttVersion === 5
    const optionalV5 = (version, data = {}) => (version === 5 ? data : {})
    switch (packet.cmd) {
      case "connect": {
        const clientId = packet.clientId
        socket.clientId = clientId
        this.clients.set(clientId, {
          socket: socket,
          write: (publishPacket) => {
            try {
              const topic = publishPacket.topic
              const payload = publishPacket.payload
              const raw = mqttPacket.generate({
                cmd: "publish",
                topic,
                payload,
                qos: 0,
                retain: false,
                dup: false,
                ...optionalV5(socket._mqttVersion, { properties: {} }),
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
            ...optionalV5(socket._mqttVersion, { reasonCode: 0 }),
          })
        )
        break
      }
      case "subscribe": {
        const grants = []
        for (const sub of packet.subscriptions || []) {
          const topic = sub.topic.trim()
          const qos = [0, 1, 2].includes(sub.qos) ? sub.qos : 0
          if (!this.subscriptions.has(topic)) {
            this.subscriptions.set(topic, new Set())
          }
          this.subscriptions.get(topic).add(socket.clientId)
          grants.push(qos)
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
        const topic = packet.topic?.trim()
        const props = packet.properties || {}
        console.log(`[MQTT] Publishing to ${topic}, props:`, props)
        const allowedProps = [
          "payloadFormatIndicator",
          "messageExpiryInterval",
          "topicAlias",
          "responseTopic",
          "correlationData",
          "userProperties",
          "subscriptionIdentifier",
          "contentType",
        ]
        for (const key of Object.keys(props)) {
          if (!allowedProps.includes(key)) {
            console.warn(`[MQTT] Unknown property received: ${key}`)
          }
        }
        this.publish(topic, packet.payload, socket.clientId)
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
    topic = topic.trim()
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