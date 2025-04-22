const MqttBroker = require("./mqtt-broker/MqttBroker")
const RemindersMqttGateway = require("./gateways/RemindersMqttGateway")
const TestingMqttGateway = require("./gateways/TestingMqttGateway.js")

module.exports = class MqttGatewayFactory {
    static create(port, host) {
        const broker = new MqttBroker(port, host)
        new TestingMqttGateway(broker) 
        new RemindersMqttGateway(broker)
    }
}