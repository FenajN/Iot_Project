const WebSocketServer = require("./WebSocketServer")

module.exports = class WebSocketServerSingleton {
    static #instance = new WebSocketServer()
    static getInstance() {
        return this.#instance
    }
}