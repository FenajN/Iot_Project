const net = require("net")
const MqttClientHandler = require("./MqttClientHandler")

module.exports = class MqttBroker {
  constructor(port = 1883) {
    this.clients = new Map()
    this.topics = new Map()
    this.server = net.createServer((socket) => new MqttClientHandler(this, socket))
    this.server.listen(port, '0.0.0.0', () => {
      console.log("MQTT Broker: running on port", port)
    })
    this.server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`MQTT Broker: port ${port} is already in use.`)
      } else {
        console.error("MQTT Broker: server error:", err)
      }
      process.exit(1)
    })
  }
  subscribe(topic, handler) {
    this.topics.set(topic, handler)
  }
  publish(topic, clientId, payload) {
    try {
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
    } catch (err) {
      const msg = err?.message || ""
      if (msg.includes("socket is destroyed") || msg.includes("destroyed or missing")) {
        console.warn("MQTT Broker:", "publish failed — socket destroyed or missing for client", clientId)
      } else if (msg.includes("socket.write failed unexpectedly")) {
        console.warn("MQTT Broker:", "publish failed — socket write error for client", clientId, "-", msg)
      } else {
        console.error("MQTT Broker:", "error while broker.publish()", err)
      }
    }
  }
}