const ReminderService = require("../../../services/reminder.service")
const Device = require("../../../models/Device")
const MqttGateway = require("../MqttGateway")

module.exports = class MqttRemindersGateway extends MqttGateway {
    constructor(broker) {
        const handlerMap = {
            "reminders/get": async (...args) => this.#handleGet(...args)
        }
        super(broker, "MqttRemindersGateway", handlerMap)
    }
    async #handleGet(payload, clientId) {
        const { userId, page = 1, limit = 10 } = payload
        const device = await Device.findOne({ mqttClientId: clientId })
        if (!device || !device.isActive) {
            return this.broker.publish(
                "reminders/data",
                JSON.stringify({ success: false, message: "Invalid or inactive device" }),
                "MqttRemindersGateway"
            )
        }
        const reminders = await ReminderService.getReminders(userId, page, limit)
        this.broker.publish(
            "reminders/data",
            JSON.stringify({ success: true, data: reminders }),
            "MqttRemindersGateway"
        )
    }
}