module.exports = class MqttGateway {
    constructor(broker, clientId, handlerMap = {}) {
        this.broker = broker
        for (const topic of Object.keys(handlerMap)) {
            if (!this.broker.subscriptions.has(topic)) {
                this.broker.subscriptions.set(topic, new Set())
            }
            this.broker.subscriptions.get(topic).add(clientId)
        }
        this.broker.clients.set(clientId, {
            write: async (packet) => {
                const topic = packet.topic.toString()
                const payload = JSON.parse(packet.payload.toString())
                const handler = handlerMap[topic]
                if (handler) {
                    try {
                        await handler(payload, clientId)
                    } catch (err) {
                        console.error(`Error handling MQTT topic ${topic}:`, err.message)
                    }
                }
            }
        })
    }
}