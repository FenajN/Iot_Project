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

/*
const { reminderId, status } = payload
    const device = await Device.findOne({ mqttClientId: clientId })
    if (!device || !device.isActive) {
      return this.#broker.publish(
        "post/reminder-logs/response",
        JSON.stringify({ success: false, message: "Invalid or inactive device" }),
        "MqttReminderLogsGateway"
      )
    }
    await ReminderLogsService.submitLog(reminderId, status)
    this.#broker.publish(
      "post/reminder-logs/response",
      JSON.stringify({ success: true }),
      "MqttReminderLogsGateway"
    )
*/