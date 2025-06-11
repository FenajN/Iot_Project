const MqttBroker = require("./src/util/MqttBroker")
const path = require("path")
const DeviceMqttGateway = require("../backend/gateways/mqtt/gateways/DeviceMqttGateway")
const mqtt = require("mqtt")
const Dotconf = require("../backend/gateways/mqtt/util/Dotconf")

module.exports = class MqttBackendFactory {
    static async create() {
        const mqttBroker = new MqttBroker()
        const mqttBrokerConfigPath = path.resolve(__dirname, "./MqttBroker.conf")
        await mqttBroker.start(mqttBrokerConfigPath)
        const confJson = Dotconf.toJSON(mqttBrokerConfigPath)
        const listenerConfig = confJson.listener
        const port = listenerConfig[0]
        const host = listenerConfig[1]
        const mqttClient = mqtt.connect(`mqtt://${host}:${port}`)
        new DeviceMqttGateway(mqttClient)
    }
}