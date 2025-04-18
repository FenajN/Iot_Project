const net = require("net")
const MqttClientHandler = require("./MqttClientHandler")

module.exports = class MqttBroker {
  constructor(port = 1883) {
    this.clients = new Map()
    this.topics = new Map()
    this.server = net.createServer((socket) => new MqttClientHandler(this, socket))
    this.server.listen(port, () => {
      console.log("MQTT Broker:", "running on port,", port)
    })
  }
  subscribe(topic, handler) {
    this.topics.set(topic, handler)
  }
  publish(topic, payload, clientId) {
    console.log("MQTT Broker:", "publishing...,", {topic: topic, payload: payload, clientId: clientId})    
    const client = this.clients.get(clientId)
    if (!client) {
      console.error("MQTT Broker:", "failed to publish, no client found, received clientId:", clientId)    
      return
    }
    if (!client.isSubscribed(topic)) {
      console.error("MQTT Broker:", "client is not subscribed to topic", topic)   
      return
    }
    client.write(topic, payload)
  }
}