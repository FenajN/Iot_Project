module.exports = class ClientDeviceMapper {
    #broker
    constructor(broker) {
      if (!broker || !broker.clients) {
        throw new Error("ClientDeviceMapper: Invalid broker provided")
      }
      this.#broker = broker
    }
    getClientId(deviceId) {
      if (!deviceId) {
        console.warn("ClientDeviceMapper: deviceId is required")
        return null
      }
      for (const [clientId, client] of this.#broker.clients.entries()) {
        const devices = client?.socket?.devices
        if (Array.isArray(devices) && devices.includes(deviceId)) {
          return clientId
        }
      }
      console.warn("ClientDeviceMapper: No client found for deviceId", deviceId)
      return null
    }
  }