const MqttBroker = require("./mqtt-broker/MqttBroker")
const RemindersMqttGateway = require("./gateways/RemindersMqttGateway")
const TestingMqttGateway = require("./gateways/TestingMqttGateway.js")

module.exports = class MqttGatewayFactory {
    static create(port) {
        const broker = new MqttBroker(port)
        new TestingMqttGateway(broker) 
        new RemindersMqttGateway(broker)
    }
}