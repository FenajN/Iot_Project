const WsGatewayMapper = require("./WsGatewaysMapper")

module.exports = class WsGatewaysInit {
    static init(httpServer) {
        const wsGatewaysMap = new Map()
        for (const [key, WsGateway] of Object.entries(WsGatewayMapper)) {
            wsGatewaysMap.set(key, new WsGateway())
        }
        httpServer.on("upgrade", (req, socket, head) => {
            const pathname = new URL(req.url, `http://${req.headers.host}`).pathname
            const wsGateway = wsGatewaysMap.get(pathname)
            if (!wsGateway) {
                socket.destroy()
                return
            }
            wsGateway.wss.handleUpgrade(req, socket, head, (ws) => {
                wsGateway.wss.emit("connection", ws, req)
            })
        })
    }
}