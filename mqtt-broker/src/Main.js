const MqttBroker = require("./util/MqttBroker")
const path = require("path")

async function boostrap() {
    const mqttBroker = new MqttBroker()
    const mqttBrokerConfigPath = path.resolve(__dirname, "./MqttBroker.conf")
    mqttBroker.start(mqttBrokerConfigPath)
}

boostrap()