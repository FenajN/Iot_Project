module.exports = class MqttGateway {
  constructor(broker) {
    this.broker = broker
  }
  registerVirtualClient(topic, handler) {
    const internalClientId = `$internal_gateway_${topic}`
    if (!this.broker.subscriptions.has(topic)) {
      this.broker.subscriptions.set(topic, new Set())
    }
    this.broker.subscriptions.get(topic).add(internalClientId)
    this.broker.clients.set(internalClientId, {
      write: async (packet) => {
        try {
          const topic = packet.topic?.toString()
          const payloadStr = packet.payload?.toString()
          const senderId = packet.senderId
          if (!topic || !payloadStr) return
          let payload
          try {
            payload = JSON.parse(payloadStr)
          } catch (err) {
            console.warn(`Invalid JSON on topic "${topic}":`, payloadStr)
            return
          }
          const handler = handlerMap[topic]
          if (handler) {
            await handler(payload, senderId)
          } else {
            console.warn(`No handler for topic: ${topic}`)
          }
        } catch (err) {
          console.error("MQTT gateway handler error:", err)
        }
      },
    })
  }
  registerVirtualClients(handlersMap) {
    for (const [topic, handler] of Object.entries(handlersMap)) {
      this.registerVirtualClient(topic, handler)
    }  
  }
}