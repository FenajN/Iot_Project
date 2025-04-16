module.exports = class WsGateway {
    constructor(wss, handlerMap = {}) {
        this.wss = wss
        this.handlerMap = handlerMap
        wss.on("connection", (ws, req) => this.handleConnection(ws))
    }
    async handleConnection(ws) {
        ws.on("message", async (message) => {
            let data
            try {
                data = JSON.parse(message)
            } catch {
                return ws.send(JSON.stringify({ type: "error", message: "Invalid JSON" }))
            }
            const handler = this.handlerMap[data.type]
            if (handler) {
                try {
                    await handler(ws, data)
                } catch (err) {
                    ws.send(JSON.stringify({ type: "error", message: err.message }))
                }
            } else {
                ws.send(JSON.stringify({ type: "error", message: `Unknown type: ${data.type}` }))
            }
        })
    }
}