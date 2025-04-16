const ReminderService = require("../../../services/reminder.service")

module.exports = class MqttRemindersGateway {
    constructor(broker) {
        this.broker = broker
        this.broker.subscriptions.set("reminders/get", new Set())
        this.broker.subscriptions.get("reminders/get").add("MqttRemindersGateway")
        this.broker.clients.set("MqttRemindersGateway", {
            write: async (packet) => {
                const topic = packet.topic.toString()
                const payload = JSON.parse(packet.payload.toString())
                if (topic === "reminders/get") {
                    const { userId, page = 1, limit = 10 } = payload
                    const reminders = await ReminderService.getReminders(userId, page, limit)
                    this.broker.publish("reminders/data", JSON.stringify(reminders), "MqttRemindersGateway")
                }
            }
        })
    }
}