const MqttClient = require("./MqttClient")
const mqttPacket = require("mqtt-packet")

module.exports = class MqttPacketHandler {
    #broker
    #socket
    #packet
    #topic
    #clientId
    constructor(broker, socket, packet) {
        this.#broker = broker
        this.#socket = socket
        this.#packet = packet
        this.#topic = packet.topic?.trim()
        this.#clientId = packet.clientId
    }
    connect() {
        this.#broker.clients.set(this.#clientId, new MqttClient(this.#socket))
        this.#socket.write(
            mqttPacket.generate({
                cmd: "connack",
                returnCode: 0,
                sessionPresent: false,
            })
        )
    }
    publish() {
        const handler = this.#broker.topics.get(this.#topic.trim())
        if (!handler) { return }
        let parsed
        try {
            const rawPayload = this.#packet.payload
            parsed = typeof rawPayload === "string" ? JSON.parse(rawPayload) : JSON.parse(rawPayload.toString())
        } catch (err) {
            console.warn("MQTT Broker:", "Failed to parse incoming payload on", this.#topic, "from", this.#clientId)
            return
        }
        handler(parsed, this.#clientId)
    }
    subscribe() {
        const grants = (this.#packet.subscriptions || []).map(() => 0)
        this.#socket.write(
          mqttPacket.generate({
            cmd: "suback",
            messageId: this.#packet.messageId,
            granted: grants,
          })
        )
    }
    pingreq() {
        this.#socket.write(mqttPacket.generate({ cmd: "pingresp" }))
    }
    disconnect() {
        this.#socket.end()
    }
}