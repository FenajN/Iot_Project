const DevicesService = require("../../../services/device.service")
const ClientDeviceMapper  = require("../helpers/ClientDeviceMapper")

module.exports = class DevicesMqttGateway {
  #broker
  #clientDeviceMapper 
  constructor(broker) {
    this.#broker = broker
    this.#broker.subscribe("devices/button/pressed", this.#buttonPressed.bind(this))
    this.#broker.subscribe("devices/buzzer/started", this.#buttonPressed.bind(this))
    this.#clientDeviceMapper = new ClientDeviceMapper(broker)
    DevicesService.events.on("startBuzzer", this.#startBuzzer.bind(this))
  }
  #buttonPressed(payload, clientId) {
    this.#stopBuzzer(clientId, deviceId)
  }
  #buzzerStarted(payload, clientId) {
    DevicesService.buzzedStarted(payload.deviceId)
  }
  #stopBuzzer(clientId, deviceId) {
    this.#broker.publish(
      "/devices/buzzer/stop",
      clientId,
      {deviceId: deviceId}
    )
  }
  #startBuzzer(deviceId) {
    const userId = null
    const clientId = this.#clientDeviceMapper.getClientId(deviceId)
    this.#broker.publish(
        "/devices/buzzer/start",
        clientId,
        {deviceId: deviceId}
    )
  }
}