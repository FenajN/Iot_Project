const RemindersService = require("../../../services/reminder.service")
const ClientDeviceMapper  = require("../helpers/ClientDeviceMapper")

module.exports = class RemindersMqttGateway {
  #broker
  #clientDeviceMapper 
  constructor(broker) {
    this.#broker = broker
    this.#clientDeviceMapper = new ClientDeviceMapper(broker)
    RemindersService.events.on("reminder.created", this.#reminderCreated.bind(this))
    RemindersService.events.on("reminder.deleted", this.#reminderDeleted.bind(this))
  }
  #reminderCreated(reminder) {
    
  }
  #reminderDeleted(reminder) {

  }
}