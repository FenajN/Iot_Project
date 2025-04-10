const jwt = require("jsonwebtoken")
const User = require("../../../models/User")
const NotificationService = require("../../../services/notification.service")

module.exports = class NotificationWsGateway {
    static #wss
    static #notificationService
    static #clients = new Map()
    static init(wss) {
        this.#wss = wss
        this.#notificationService = NotificationService
        wss.on("connection", this.#connected.bind(this))
        this.#notificationService.events.on("notification.created", this.#notificationCreated.bind(this))
    }
    static async #connected(ws, request) {
        try {
            const url = new URL(request.url, `http://${request.headers.host}`)
            const token = url.searchParams.get("token")
            if (!token) return ws.close()
            const decoded = jwt.verify(token, process.env.JWT_SECRET)
            const user = await User.findById(decoded.id)
            if (!user) return ws.close()
            const userId = user._id.toString()
            this.#clients.set(ws, userId)
            this.#notificationService.addSocket(userId, ws)
            ws.send(JSON.stringify({ type: "connected", userId }))
            ws.on("close", () => this.#closed.bind(ws, userId))
        } catch (err) {
            ws.close()
        }
    }
    static async #closed(ws, userId) {
        his.#clients.delete(ws)
        this.#notificationService.removeSocket(userId, ws)
    }
    static #notificationCreated(userId, message) {
        const sockets = this.#notificationService.getSocketIds(userId)
        for (const ws of sockets) {
            try {
                ws.send(JSON.stringify({ type: "notification", message }))
            } catch (e) {
                ws.terminate()
            }
        }
    }
}