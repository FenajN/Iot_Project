const WebSocket = require("ws")
const NotificationsWsGateway = require("./gateways/NotificationsWsGateway")

module.exports = class WsGatewaysInit {
    static init(httpServer) {
        const routes = {
            "/notifications": NotificationsWsGateway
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
                GatewayClass.init(wss)
            }
            wss.handleUpgrade(req, socket, head, (ws) => {
                wss.emit("connection", ws, req)
            })
        })
    }
}