const MqttBroker = require("./MqttBroker")
const MqttGatewaysMapper = require("./MqttGatewaysMapper")

module.exports = class MqttGatewaysInit {
    static broker
    static init(port = 1883) {
        this.broker = new MqttBroker(port)
        for (const GatewayClass of Object.values(MqttGatewaysMapper)) {
            new GatewayClass(this.broker)
        }
    }
}