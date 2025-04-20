const MqttBroker = require("./mqtt-broker/MqttBroker")
const DevicesMqttGateway = require("./gateways/DevicesMqttGateway")

module.exports = class MqttGatewayFactory {
    static create(port) {
        const broker = new MqttBroker(port)
        new DevicesMqttGateway(broker)
    }
}