const net = require("net")
const mqttPacket = require("mqtt-packet")

class MqttBroker {
    constructor(port = 1883) {
        this.clients = new Map()
        this.subscriptions = new Map()
        this.server = net.createServer(socket => this.handleClient(socket))
        this.server.listen(port, () => {
            console.log(`🟢 MQTT Broker running on port ${port}`)
        })
    }
    handleClient(socket) {
        const parser = mqttPacket.parser()
        socket.on("data", (chunk) => {
            parser.parse(chunk)
        })
        parser.on("packet", (packet) => {
            this.handlePacket(socket, packet)
        })
        socket.on("close", () => {
            const clientId = socket.clientId
            if (clientId) {
                this.clients.delete(clientId)
                for (const subs of this.subscriptions.values()) {
                    subs.delete(clientId)
                }
                console.log(`Client disconnected: ${clientId}`)
            }
        })
    }
    handlePacket(socket, packet) {
        switch (packet.cmd) {
            case "connect":
                this.clients.set(packet.clientId, socket)
                socket.clientId = packet.clientId
                socket.write(mqttPacket.generate({
                    cmd: "connack",
                    returnCode: 0,
                    sessionPresent: false,
                }))
                console.log(`Client connected: ${packet.clientId}`)
                break
            case "subscribe":
                for (const { topic } of packet.subscriptions) {
                    if (!this.subscriptions.has(topic)) {
                        this.subscriptions.set(topic, new Set())
                    }
                    this.subscriptions.get(topic).add(socket.clientId)
                }
                socket.write(mqttPacket.generate({
                    cmd: "suback",
                    messageId: packet.messageId,
                    grants: packet.subscriptions.map(() => 0),
                }))
                break
            case "publish":
                this.publish(packet.topic, packet.payload, socket.clientId)
                break
            case "pingreq":
                socket.write(mqttPacket.generate({ cmd: "pingresp" }))
                break
            case "disconnect":
                socket.end()
                break
        }
    }

    publish(topic, payload, senderId) {
        const subs = this.subscriptions.get(topic)
        if (!subs) return
        const packet = mqttPacket.generate({
            cmd: "publish",
            topic,
            payload,
            qos: 0,
            retain: false,
            dup: false,
        })
        for (const clientId of subs) {
            const clientSocket = this.clients.get(clientId)
            if (clientSocket && clientId !== senderId) {
                clientSocket.write(packet)
            }
        }
    }
}

module.exports = MqttBroker