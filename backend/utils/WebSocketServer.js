const WebSocket = require("ws")
const { URL } = require("url")

module.exports = class WebSocketServer {
    #namespaceMap = new Map()
    #wss = new WebSocket.Server({ noServer: true })
    registerGateway(namespace, WsGateway) {
        this.#namespaceMap.set(namespace, {
            gateway: new WsGateway(namespace, this),
            clients: []
        })
    }
    emitToNamespace(namespace, message) {
        const clients = this.#namespaceMap.get(namespace)?.clients || []
        clients.forEach((ws) => {
            ws.send(JSON.stringify(message))
        })
    }
    getNamespaceClients(namespace) {
        return this.#namespaceMap.get(namespace)?.clients || []
    }
    listen(httpServer) {
        this.#wss.on("connection", (ws, req) => {
            const reqUrl = new URL(req.url, `http://${req.headers.host}`)
            const namespace = reqUrl.pathname
            const gateway = this.#namespaceMap.get(namespace).gateway
            this.#namespaceMap.get(namespace).clients.push(ws)
            ws.on("message", (buffer) => {
                try {
                    const json = JSON.parse(buffer)
                    const { type, message } = json
                    gateway.emit("message", type, message, ws)
                } catch (err) {
                    ws.send(JSON.stringify({ type: "error", message: "Invalid message format, expected stringified JSON" }))
                }
            })
            ws.on("close", () => {
                gateway.emit("disconnect", ws)
            })
        })
        httpServer.on("upgrade", (req, socket, head) => {
            const reqUrl = new URL(req.url, `http://${req.headers.host}`)
            const namespace = reqUrl.pathname
            const entry = this.#namespaceMap.get(namespace)
            if (!entry) {
                socket.destroy()
                return
            }
            const gateway = entry.gateway
            this.#wss.handleUpgrade(req, socket, head, (ws) => {
                this.#wss.emit("connection", ws, req)
                gateway.emit("connection", ws, req)
            })
        })
    }
}