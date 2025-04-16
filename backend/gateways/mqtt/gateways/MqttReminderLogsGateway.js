const ReminderLogsService = require("../../../services/ReminderLogs.service")
const Device = require("../../../models/Device")
const MqttGateway = require("../MqttGateway")

module.exports = class MqttReminderLogsGateway extends MqttGateway {
    constructor(broker) {
        super(broker, "MqttReminderLogsGateway", {
            "reminderlogs/submit": this.#handleSubmit
        })
    }
    async #handleSubmit(payload) {
        const { reminderId, status, deviceId } = payload
        const device = await Device.findById(deviceId)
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