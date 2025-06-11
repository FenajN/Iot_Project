const { EventEmitter } = require("events")
const NotificationService = require("../../services/notification.service")
const WsClientAuthenticator = require("../../utils/WsClientAuthenticator")

module.exports = class NotificationWsGateway extends EventEmitter {
    #wss
    #namespace
    #notificationService = NotificationService
    constructor(namespace, wss) {
        super()
        this.#namespace = namespace
        this.#wss = wss
        this.on("connection", this.#onConnection.bind(this))
        this.on("disconnect", this.#onDisconnect.bind(this))
    }
    async #onConnection(ws, req) {
        const user = await WsClientAuthenticator.authenticateWsClient(process.env.JWT_SECRET, ws, req)
        if (!user) return
        ws.send(JSON.stringify({ type: "connected", userId: ws.userId }))
        this.#notificationService.events.emit("ws/client/connected", ws, req)
    }
    async #onDisconnect(ws) {
        this.#notificationService.events.emit("ws/client/disconnected", ws)
    }
}