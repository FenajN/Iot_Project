const ReminderService = require("../../../services/reminder.service")
const MqttGateway = require("../MqttGateway")

module.exports = class MqttRemindersGateway extends MqttGateway {
    constructor(broker) {
        super(broker, "MqttRemindersGateway", {
            "reminders/get": this.#handleGet
        })
    }
    async #handleGet(payload) {
        const { userId, page = 1, limit = 10 } = payload
        const reminders = await ReminderService.getReminders(userId, page, limit)
        this.broker.publish("reminders/data", JSON.stringify(reminders), "MqttRemindersGateway")
    }
}