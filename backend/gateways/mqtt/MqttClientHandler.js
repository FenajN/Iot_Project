const mqttPacket = require("mqtt-packet")
const MqttPacketHandler = require("./MqttPacketHandler")

module.exports = class MqttClientHandler {
    #broker
    #socket
    #parser
    constructor(broker, socket) {
        this.#broker = broker
        this.#socket = socket
        this.#parser = mqttPacket.parser()
        this.#parser.on("packet", this.#onPacket.bind(this))
        this.#parser.on("error", this.#onError.bind(this))
        this.#socket.on("data", this.#onData.bind(this))
        this.#socket.on("close", this.#onClose.bind(this))
    }
    #onData(chunk) {
        const socket = this.#socket
        if (!socket._checkedProtocol && chunk.length > 8) {
            const protoNameLen = chunk.readUInt16BE(2)
            const versionOffset = 4 + protoNameLen
            if (chunk.length > versionOffset) {
                const versionByte = chunk.readUInt8(versionOffset)
                socket.mqttVersion = versionByte
                socket._checkedProtocol = true
                console.log("MQTT Broker:", "detected protocol version,", socket.mqttVersion)
            } else {
                return
            }
        }
        this.#parser.parse(chunk)
    }
    #onPacket(packet) {
        const mqttPacketHandler = new MqttPacketHandler(this.#broker, this.#socket, packet)
        const packetCmds = {
            "connect": mqttPacketHandler.connect,
            "subscribe": mqttPacketHandler.subscribe,
            "publish": mqttPacketHandler.publish,
            "pingreq": mqttPacketHandler.pingreq,
            "disconnect": mqttPacketHandler.disconnect
        }
        const packetHandler = packetCmds[packet.cmd]
        if (packetHandler) {
            packetHandler.call(mqttPacketHandler)
        }
    }
    #onError(err) {
        console.error("MQTT Broker:", "parser error,", err)
        this.#socket.destroy()
    }
    #onClose() {
        const clientId = this.#socket.clientId
        if (clientId) {
            this.#broker.clients.delete(clientId)
        }
    }
}