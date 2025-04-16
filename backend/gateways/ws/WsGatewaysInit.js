const WebSocket = require("ws")
const NotificationWsGateway = require("./gateways/NotificationsWsGateway")

module.exports = class WsGatewaysInit {
    static init(httpServer) {
        const routes = {
            "/notifications": NotificationWsGateway
        }
        const wssMap = new Map()
        httpServer.on("upgrade", (req, socket, head) => {
            const pathname = new URL(req.url, `http://${req.headers.host}`).pathname
            const GatewayClass = routes[pathname]
            if (!GatewayClass) {
                socket.destroy()
                return
            }
            let wss = wssMap.get(pathname)
            if (!wss) {
                wss = new WebSocket.Server({ noServer: true })
                wssMap.set(pathname, wss)
                new GatewayClass(wss)
            }
            wss.handleUpgrade(req, socket, head, (ws) => {
                wss.emit("connection", ws, req)
            })
        })
    }
}