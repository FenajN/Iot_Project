const DevicesService = require("../../../services/device.service")
const ClientDeviceMapper  = require("../helpers/ClientDeviceMapper")

module.exports = class DevicesMqttGateway {
  #broker
  #clientDeviceMapper 
  constructor(broker) {
    this.#broker = broker
    this.#broker.subscribe("devices/button/pressed", this.#buttonPressed.bind(this))
    this.#broker.subscribe("set/devices", this.#setDevices.bind(this))
    this.#broker.subscribe("test", this.#test.bind(this))
    this.#clientDeviceMapper = new ClientDeviceMapper(broker)
    DevicesService.events.on("startBuzzer", this.#startBuzzer.bind(this))
  }
  #test(payload, clientId) {
    this.#broker.publish("test/response", clientId, "hello client")
  }
  #setDevices(payload, clientId) {
    const client = this.#broker.clients.get(clientId)
    if (!client) { return }
    client.socket.devics = payload.devices
  }
  #buttonPressed(payload, clientId) {
    this.#stopBuzzer(clientId, payload.deviceId)
  }
  #stopBuzzer(clientId, deviceId) {
    this.#broker.publish(
      "/devices/buzzer/stop",
      clientId,
      {deviceId: deviceId}
    )
  }
  #startBuzzer(deviceId) {
    const clientId = this.#clientDeviceMapper.getClientId(deviceId)
    const client = this.#broker.clients.get(clientId)
    if (client) {
      this.#broker.publish(
        "devices/buzzer/start",
        clientId,
        {deviceId: deviceId}
      )
    }
  }
}