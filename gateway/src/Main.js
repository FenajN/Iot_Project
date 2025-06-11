const mqtt = require("mqtt")
const SerialClient = require("./util/SerialClient")
const DeviceService = require("./services/DeviceService")
const DeviceSerialGateway = require("./gateways/DeviceSerialGateway")
const BackendMqttGateway = require("./gateways/BackendMqttGateway")
const DeviceSchedulerService = require("./services/DeviceScheduleService")

async function bootstrap() {
    const gatewayConfig = { gatewayId: "1" }
    const mqttClient = mqtt.connect("mqtt://127.0.0.1:1885")
    const serialClient = new SerialClient({ path: "COM6", baudRate: 115200 })
    const deviceSchedulerService = new DeviceSchedulerService()
    const deviceService = new DeviceService(serialClient, mqttClient, deviceSchedulerService, gatewayConfig)
    new DeviceSerialGateway(serialClient, deviceService)
    new BackendMqttGateway(mqttClient, deviceService, gatewayConfig)
}

bootstrap()