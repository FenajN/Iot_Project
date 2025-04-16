const ReminderLogsService = require("../../../services/ReminderLogs.service")
const Device = require("../../../models/Device")
const MqttGateway = require("../MqttGateway")

module.exports = class MqttReminderLogsGateway {
  constructor(broker) {
    this.broker = broker
    this.mqttGateway = new MqttGateway(broker)
    this.mqttGateway.registerVirtualClients({
      "post/reminderlogs": this.#handleSubmit.bind(this),
    })
  }
  async #handleSubmit(payload, clientId) {
    const { reminderId, status } = payload
    const device = await Device.findOne({ mqttClientId: clientId })
    if (!device || !device.isActive) {
      return this.broker.publish(
        "post/reminderlogs/response",
        JSON.stringify({
          success: false,
          message: "Invalid or inactive device",
        }),
        "MqttReminderLogsGateway"
      )
    }
    await ReminderLogsService.submitLog(reminderId, status)
    this.broker.publish(
      "post/reminderlogs/response",
      JSON.stringify({ success: true }),
      "MqttReminderLogsGateway"
    )
  }
}