const ReminderService = require("../../../services/reminder.service")

module.exports = class MqttReminderGateway {
    constructor(broker) {
        this.broker = broker
    }
    getReminders() {

    }
}