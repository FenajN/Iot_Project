const ReminderLogsService = require("../../../services/ReminderLogs.service")
const Device = require("../../../models/Device")
const MqttGateway = require("../MqttGateway")

module.exports = class MqttReminderLogsGateway extends MqttGateway {
    constructor(broker) {
        const handlerMap = {
            "reminderlogs/submit": async (...args) => this.#handleSubmit(...args)
        }
        super(broker, "MqttReminderLogsGateway", handlerMap)
    }
    async #handleSubmit(payload, clientId) {
        const { reminderId, status } = payload
        const device = await Device.findOne({ mqttClientId: clientId })
        if (!device || !device.isActive) {
            return this.broker.publish(
                "reminderlogs/status",
                JSON.stringify({ success: false, message: "Invalid or inactive device" }),
                "MqttReminderLogsGateway"
            )
        }
        await ReminderLogsService.submitLog(reminderId, status)
        this.broker.publish(
            "reminderlogs/status",
            JSON.stringify({ success: true }),
            "MqttReminderLogsGateway"
        )
    }
}