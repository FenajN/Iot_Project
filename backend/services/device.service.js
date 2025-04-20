const EventsEmitter = require("events")

module.exports = class DeviceService {
    static events = new EventsEmitter()
    static startBuzzer(deviceId) {
        this.events.emit("startBuzzer", deviceId)
    }
}