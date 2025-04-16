const MqttRemindersGateway = require("./gateways/MqttRemindersGateway")
const MqttReminderLogsGateway = require("./gateways/MqttReminderLogsGateway")
const MqttBroker = require("./MqttBroker")

module.exports = class MqttGatewaysInit {
    static broker
    static init() {
        this.broker = new MqttBroker(1883)
        new MqttRemindersGateway(this.broker)
        new MqttReminderLogsGateway(this.broker)
    }
}