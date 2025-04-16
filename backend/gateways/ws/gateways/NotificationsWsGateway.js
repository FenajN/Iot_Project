const jwt = require("jsonwebtoken")
const User = require("../../../models/User")
const NotificationService = require("../../../services/notification.service")
const WsGateway = require("../WsGateway")

module.exports = class NotificationWsGateway {
    static #clients = new Map()
    static #notificationService = NotificationService

    static init(wss) {
        const gateway = new WsGateway(wss, {
            get_notifications: this.#handleGetNotifications
        })
        this.#notificationService.events.on("notification.created", this.#notificationCreated.bind(this))
    }
    static async #handleGetNotifications(ws, data) {
        const token = data.token
        if (!token) return ws.close()
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.id)
        if (!user) return ws.close()
        const userId = user._id.toString()
        this.#clients.set(ws, userId)
        this.#notificationService.addSocket(userId, ws)
        ws.send(JSON.stringify({ type: "connected", userId }))
        ws.on("close", () => {
            this.#clients.delete(ws)
            this.#notificationService.removeSocket(userId, ws)
        })
    }
    static #notificationCreated(userId, message) {
        const sockets = this.#notificationService.getSocketIds(userId)
        for (const ws of sockets) {
            try {
                ws.send(JSON.stringify({ type: "notification", message }))
            } catch (err) {
                ws.terminate()
            }
        }
    }
}