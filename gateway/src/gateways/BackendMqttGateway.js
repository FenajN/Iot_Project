const mqttPattern = require("mqtt-pattern")

module.exports = class BackendMqttGateway {
    #mqttClient
    #deviceService
    constructor(mqttClient, deviceService, gatewayConfig) {
        this.#mqttClient = mqttClient
        this.#deviceService = deviceService
        this.#mqttClient.subscribe(`gateways/${gatewayConfig.gatewayId}/#`)
        this.#mqttClient.on("message", async (topic, payload) => {
            let pattern

            console.log(topic)

            pattern = "gateways/+/devices/+serialNumber/added"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                this.#deviceService.onDeviceAdded(serialNumber)
            }

            pattern = "gateways/+/devices/+serialNumber/removed"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                this.#deviceService.onDeviceRemoved(serialNumber)
            }

            pattern = "gateways/+/devices/+serialNumber/schedule"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const serialNumber = params.serialNumber
                const schedule = JSON.parse(payload)
                this.#deviceService.setDeviceSchedule(serialNumber, schedule)
            }
        })
    }
}