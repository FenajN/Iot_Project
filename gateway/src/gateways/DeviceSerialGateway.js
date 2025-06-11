const mqttPattern = require("mqtt-pattern")

module.exports = class DeviceSerialGateway {
    #serialClient
    #deviceService
    constructor(serialClient, deviceService) {
        this.#serialClient = serialClient
        this.#deviceService = deviceService
        this.#serialClient.on("message", async (topic, payload) => {
            let pattern

            pattern = "+serialNumber/radio/listening"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                const radioListenMs = payload
                this.#deviceService.emit("radio/listening", serialNumber, radioListenMs)
            }
            
            pattern = "+serialNumber/button/pressed"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                const reminderId = payload
                this.#deviceService.emit("button/pressed/ack", serialNumber, reminderId)
                this.#deviceService.buttonPressedAck(serialNumber, reminderId)
            }

            pattern = "+serialNumber/buzzer/buzz/ack"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                const reminderId = payload
                this.#deviceService.emit("buzzer/buzz/ack", serialNumber, reminderId)
                this.#deviceService.buzzerBuzzAckAck(serialNumber, reminderId)
            }

            pattern = "+serialNumber/work_id"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                const workId = payload
                this.#deviceService.emit("work_id", serialNumber, workId)
            }
        })
    }
}