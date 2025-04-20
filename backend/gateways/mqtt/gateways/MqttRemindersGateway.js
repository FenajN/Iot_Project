const ReminderService = require("../../../services/reminder.service")
const Device = require("../../../models/Device")


module.exports = class MqttRemindersGateway {
  #broker
  constructor(broker) {
    this.#broker = broker
    this.#broker.subscribe("get/reminders", this.#getReminders.bind(this))
  }
  async #getReminders(payload, clientId) {
    if (typeof payload !== "object" || payload === null) {
      return this.#broker.publish(
        "get/reminders/response",
        { success: false, message: "Invalid payload format. Expected a JSON object." },
        clientId
      )
    }
    const deviceId = payload.deviceId
    if (!deviceId) {
      return this.#broker.publish(
        "get/reminders/response",
        { success: false, message: "Missing deviceId from connection" },
        clientId
      )
    }
    try {
      const device = await Device.findOne({ serialNumber: deviceId }).populate("owner")
      if (!device || !device.isActive) {
        return this.#broker.publish(
          "get/reminders/response",
          { success: false, message: "Invalid or inactive device" },
          clientId
        )
      }
      const userId = device.owner?._id?.toString()
      if (!userId) {
        return this.#broker.publish(
          "get/reminders/response",
          { success: false, message: "Device is not associated with a valid user" },
          clientId
        )
      }
      const { page = 1, limit = 10 } = payload || {}
      const remindersData = await ReminderService.getReminders(userId, page, limit)
      this.#broker.publish(
        "get/reminders/response",
        { success: true, data: remindersData },
        clientId
      )
    } catch (err) {
      console.error("Error in getReminders:", err)
      this.#broker.publish(
        "get/reminders/response",
        { success: false, message: err.message || "Unknown error" },
        clientId
      )
    }
  }
}