const ClientDeviceMapper  = require("../helpers/ClientDeviceMapper")

module.exports = class TestingMqttGateway {
  #broker
  #clientDeviceMapper 
  constructor(broker) {
    this.#broker = broker
    this.#clientDeviceMapper = new ClientDeviceMapper(broker)
    this.#broker.subscribe("test", this.#test.bind(this))
  }
  #test(payload, clientId) {
    this.#broker.publish("test/response", clientId, "hello client")
  }
}