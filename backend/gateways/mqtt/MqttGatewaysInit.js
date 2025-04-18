const MqttBroker = require("./mqtt-broker/MqttBroker")
const MqttGatewaysMapper = require("./MqttGatewaysMapper")

module.exports = class MqttGatewaysInit {
    static init(port) {
        const broker = new MqttBroker(port)
        for (const MqttGateway of MqttGatewaysMapper) {
            new MqttGateway(broker)
        }
    }
}