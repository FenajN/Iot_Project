module.exports = class MqttGateway {
  #broker
  constructor(broker) {
    this.#broker = broker
  }
  subscribeTopic(topic, handler) {
    const internalClientId = `$internal_gateway_${topic}`
    if (!this.#broker.subscriptions.has(topic)) {
      this.#broker.subscriptions.set(topic, new Set())
    }
    this.#broker.subscriptions.get(topic).add(internalClientId)
    this.#broker.clients.set(internalClientId, {
      write: async (packet) => {
        const topic = packet.topic?.toString()
        const payloadStr = packet.payload?.toString()
        if (!topic || !payloadStr) return
        let payload
        try {
          payload = JSON.parse(payloadStr)
        } catch {
          console.warn(`Invalid JSON on topic "${topic}":`, payloadStr)
          return
        }
        await handler(payload, packet.senderId)
      },
    })
  }
}