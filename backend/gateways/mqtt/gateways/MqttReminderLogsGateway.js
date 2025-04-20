const ReminderLogsService = require("../../../services/ReminderLogs.service")
const Device = require("../../../models/Device")

module.exports = class MqttReminderLogsGateway {
  #broker
  constructor(broker) {
    this.#broker = broker
    this.#broker.subscribe("post/reminder-logs/submit", this.#submitReminderLog.bind(this))
  }
  async #submitReminderLog(payload, clientId) {
    this.#broker.publish(
      "post/reminder-log/response",
      { success: true, message: "test" },
      clientId
    )
  }
}