const WsGatewaysInit = require("./ws/WsGatewaysInit")
const MqttGatewayInit = require("./mqtt/MqttGatewaysInit")

module.exports = class GatewaysInit {
    static init(httpServer) {
        this.WsGatewaysInit.init(httpServer)
        this.MqttGatewayInit.init()
    }
    static WsGatewaysInit = WsGatewaysInit
    static MqttGatewayInit = MqttGatewayInit
}