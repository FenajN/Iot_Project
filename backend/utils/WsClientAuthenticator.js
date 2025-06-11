const jwt = require("jsonwebtoken")
const UserModel = require("../models/User")

module.exports = class WsClientAuthenticator {
    static #userModel = UserModel
    static async authenticateWsClient(jwt_secret, ws, req) {
        const url = new URL(req.url, `http://${req.headers.host}`)
        const token = url.searchParams.get("token")
        if (!token) {
            ws.send(JSON.stringify({ type: "error", message: "Missing or invalid Authorization token" }))
            ws.close()
            return null
        }
        let decoded
        try {
            decoded = jwt.verify(token, jwt_secret)
        } catch (err) {
            ws.send(JSON.stringify({ type: "error", message: "Invalid or expired token" }))
            ws.close()
            return null
        }
        const user = await this.#userModel.findById(decoded.id)
        if (!user) {
            ws.send(JSON.stringify({ type: "error", message: "User not found" }))
            ws.close()
            return null
        }
        ws.userId = decoded.id
        return user
    }
}