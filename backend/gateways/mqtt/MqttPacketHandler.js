const MqttClient = require("./MqttClient")
const mqttPacket = require("mqtt-packet")

module.exports = class MqttPacketHandler {
    #broker
    #socket
    #packet
    #topic
    constructor(broker, socket, packet) {
        this.#broker = broker
        this.#socket = socket
        this.#packet = packet
        this.#topic = packet.topic?.trim()
    }
    connect() {
        this.#socket.clientId = this.#packet.clientId
        this.#broker.clients.set(this.#socket.clientId, new MqttClient(this.#socket))
        this.#socket.write(
            mqttPacket.generate({
                cmd: "connack",
                returnCode: 0,
                sessionPresent: false,
            })
        )
        console.log("MQTT Broker:", "client connected with clientId", this.#socket.clientId)
    }
    publish() {
        const handler = this.#broker.topics.get(this.#topic.trim())
        if (!handler) { return }
        let parsed
        try {
            const rawPayload = this.#packet.payload
            parsed = typeof rawPayload === "string" ? JSON.parse(rawPayload) : JSON.parse(rawPayload.toString())
        } catch (err) {
            console.warn("MQTT Broker:", "failed to parse incoming payload on", this.#topic, "from", this.#socket.clientId)
            return
        }
        console.log("MQTT Broker:", "client sent request to topic,", this.#topic, "with payload", parsed)
        handler(parsed, this.#socket.clientId)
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
        console.log("MQTT Broker:", "client disconnected with clientId", this.#socket.clientId)
    }
}