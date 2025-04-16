const ReminderLogsService = require("../../../services/ReminderLogs.service")
const Device = require("../../../models/Device")

module.exports = class MqttReminderLogsGateway {
    constructor(broker) {
        this.broker = broker
        this.broker.subscriptions.set("reminderlogs/submit", new Set())
        this.broker.subscriptions.get("reminderlogs/submit").add("MqttReminderLogsGateway")
        this.broker.clients.set("MqttReminderLogsGateway", {
            write: async (packet) => {
                const topic = packet.topic.toString()
                const payload = JSON.parse(packet.payload.toString())
                if (topic === "reminderlogs/submit") {
                    const { reminderId, status, deviceId } = payload
                    const device = await Device.findById(deviceId)
                    if (!device || !device.isActive) {
                        return this.broker.publish(
                            "reminderlogs/status",
                            JSON.stringify({ success: false, message: "Invalid or inactive device" }),
                            "MqttReminderLogsGateway"
                        )
                    }
                    await ReminderLogsService.submitLog(reminderId, status)
                    this.broker.publish("reminderlogs/status", JSON.stringify({ success: true }), "MqttReminderLogsGateway")
                }
            }
        })
    }
}