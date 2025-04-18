const ReminderService = require("../../../services/reminder.service")
const Device = require("../../../models/Device")

module.exports = class MqttRemindersGateway {
  #broker
  constructor(broker) {
    this.#broker = broker
    this.#broker.subscribe("get/reminders", this.#getReminders.bind(this))
  }
  async #getReminders(payload, clientId) {
    this.#broker.publish(
      "get/reminders/response",
      { success: true, message: "test" },
      clientId
    )
  }
}

/*
    const { userId, page = 1, limit = 10 } = payload
    const device = await Device.findOne({ mqttClientId: clientId })
    if (!device || !device.isActive) {
      return this.#broker.publish(
        "get/reminders/response",
        { success: false, message: "Invalid or inactive device" },
        clientId
      )
    }
    try { 
      const reminders = await ReminderService.getReminders(userId, page, limit)
      this.#broker.publish(
        "get/reminders/response",
        { success: true, data: reminders },
        clientId
      )
    } catch (err) {
      this.#broker.publish(
        "get/reminders/response",
        { success: false, message: err.message },
        clientId
      )
    }
*/