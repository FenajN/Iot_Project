const mqttPattern = require("mqtt-pattern")
const DeviceService = require("../../services/device.service")
const TimeUtils = require("../../utils/TimeUtils")

module.exports = class DeviceMqttGateway {
    #mqttClient
    #deviceService = DeviceService
    constructor(mqttClient) {
        this.#mqttClient = mqttClient
        this.#mqttClient.subscribe("backend/#")
        this.#deviceService.events.on("gateway/device/unregister", (device) => {
            this.#mqttClient.publish(`gateways/${device.gatewayId}/devices/${device.serialNumber}/removed`, null , {
                qos: 2, retain: true
            })
        })
        this.#deviceService.events.on("device/schedule/new", (device) => {
            this.#mqttClient.publish(`gateways/${device.gatewayId}/devices/${device.serialNumber}/schedule`, JSON.stringify(device.schedule), {
                qos: 2, retain: true
            })
        })
        this.#deviceService.events.on("gateway/device/register", (device) => {
            this.#mqttClient.publish(`gateways/${device.gatewayId}/devices/${device.serialNumber}/added`, null, {
                qos: 2, retain: true
            })
        })
        this.#mqttClient.on("message", async (topic, payload) => {
            let pattern

            console.log(topic)

            pattern = "backend/gateways/+gatewayId/devices/+serialNumber/register"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const gatewayId = params.gatewayId
                const serialNumber = params.serialNumber
                try {
                    await this.#deviceService.registerDeviceToGateway(serialNumber, gatewayId)
                } catch (err) {
                    console.log(err)
                }
            }

            pattern = "backend/gateways/+gatewayId/devices/+serialNumber/log/pub"
            if (mqttPattern.matches(pattern, topic)) {
                const params = mqttPattern.exec(pattern, topic)
                const publishReminderLogDto = JSON.parse(payload)
                publishReminderLogDto.serialNumber = params.serialNumber
                publishReminderLogDto.gatewayId = params.gatewayId
                publishReminderLogDto.executedAt = new Date(publishReminderLogDto.executedAt)
                try {
                    await this.#deviceService.publishReminderLog(publishReminderLogDto)
                } catch (err) {
                    console.log(err)
                }
            }
        })
    }
}