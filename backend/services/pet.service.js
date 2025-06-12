const EventEmitter = require("events")

module.exports = class PetService {
    static events = new EventEmitter()
}