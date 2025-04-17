const mqttPacket = require("mqtt-packet")

module.exports = class MqttClient {
    #socket
    constructor(socket) {
        this.#socket = socket
    }
    write(topic, payloadBuffer) {
        try {
            const packet = mqttPacket.generate({
                cmd: "publish",
                topic,
                payload: payloadBuffer,
                qos: 0,
                retain: false,
                dup: false
            })
            this.#socket.write(packet)
        } catch (err) {
            console.error("MQTT Broker:", "failed to write MQTT publish packet,", err)
        }
    }
}