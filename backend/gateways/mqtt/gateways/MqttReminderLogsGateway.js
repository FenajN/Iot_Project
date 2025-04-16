const ReminderLogsService = require("../../../services/ReminderLogs.service")

module.exports = class MqttReminderLogsGateway {
    constructor(broker) {
        this.broker = broker
    }
    submitReminderLog() {

    }
}