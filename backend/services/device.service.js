const EventsEmitter = require("events")
const DeviceModel = require("../models/Device")
const PetModel = require("../models/Pet")
const ReminderModel = require("../models/Reminder")
const ReminderService = require("./reminder.service")
const ReminderLogService = require("./reminderlog.service")
const TimeUtils = require("../utils/TimeUtils")
const PetService = require("./pet.service")
const ReminderLogModel = require("../models/ReminderLog")

module.exports = class DeviceService {
  static events = new EventsEmitter()
  static #deviceModel = DeviceModel
  static #reminderModel = ReminderModel
  static #reminderLogModel = ReminderLogModel
  static #petModel = PetModel
  static #reminderService = ReminderService
  static #reminderLogService = ReminderLogService
  static #petService = PetService
  static {
    this.#petService.events.on("pet.created", this.#onPetChanged.bind(this))
    this.#petService.events.on("pet.updated", this.#onPetChanged.bind(this))
    this.#reminderService.events.on("reminder.created", this.#onReminderChanged.bind(this))
    this.#reminderService.events.on("reminder.updated", this.#onReminderChanged.bind(this))
    this.#reminderService.events.on("reminder.deleted", this.#onReminderChanged.bind(this))
    this.#reminderLogService.events.on("reminder-log.created", this.#onReminderLogCreated.bind(this))
    this.#reminderLogService.events.on("reminder-log.updated", this.#onReminderLogCreated.bind(this))
  }
  static async createDevice(createDeviceDto) {
    return await this.#deviceModel.create(createDeviceDto)
  }
  static async registerDeviceToGateway(serialNumber, gatewayId) {
    const device = await this.#deviceModel.findOne({ serialNumber: serialNumber })
    if (!device) throw new Error("Device not found")
    if (!device.gatewayId) throw new Error("Device has no gateway")
    if (device.gatewayId && device.gatewayId !== gatewayId) throw new Error("Device is registered to a different gateway")
    const deviceId = device._id.toString()
    let schedule = []
    try {
      schedule = await this.createSchedule(deviceId)
    } catch (err) {
      console.log(err)
    }
    await this.#deviceModel.findByIdAndUpdate(deviceId, {
      gatewayId: gatewayId,
      schedule: schedule
    })
    this.events.emit("gateway/device/register", device)
    if (schedule) {
      this.events.emit("device/schedule/new", device)
    }
  }
  static async unregisterDeviceFromGateway(serialNumber) {
    const device = await this.#deviceModel.findOne({ serialNumber: serialNumber })
    if (!device) { throw new Error("Device not found") }
    const updatedDevice = await this.#deviceModel.findByIdAndUpdate(device._id, { gatewayId: null}, { new: true })
    if (device.gatewayId) {
      this.events.emit("gateway/device/unregister", device)
    }
    return updatedDevice
  }
  static async updateDevice(deviceId, updateDeviceDto) {
    const device = await this.#deviceModel.findByIdAndUpdate(deviceId, updateDeviceDto, { new: true })
    if (updateDeviceDto.schedule && updateDeviceDto.schedule.length > 0 && device.gatewayId) {
      this.events.emit("device/schedule/new", device)
    }
    return device
  }
  static async createSchedule(deviceId) {
    const device = await this.#deviceModel.findById(deviceId)
    if (!device) throw new Error("Device not found")
    if (!device.owner) throw new Error("Device has no owner assigned")
    const pet = await this.#petModel.findOne({ device: deviceId })
    if (!pet) throw new Error("Device has no pet assigned")
    const now = new Date()
    const nowUTC = new Date(now.toISOString())
    const allReminders = await this.#reminderModel.find({
      user: device.owner,
      pet: pet._id.toString(),
      isActive: true,
    })
    const allEntries = []
    const maxLookaheadDays = 30 // works well for this app
    for (let dayOffset = 0; dayOffset < maxLookaheadDays; dayOffset++) {
      const date = new Date(now)
      date.setDate(date.getDate() + dayOffset)
      const dayOfWeek = date.getDay()
      for (const reminder of allReminders) {
        const matchesDay =
          reminder.repeat === "daily" ||
          (reminder.repeat === "weekly" && reminder.customDays.includes(dayOfWeek)) ||
          (reminder.repeat === "custom" && reminder.customDays.includes(dayOfWeek))
        if (!matchesDay) continue
        const startUTC = TimeUtils.fromLocalHHMMToUTCDate(reminder.time, date)
        const endUTC = new Date(startUTC.getTime() + reminder.durationMin * 60000)
        const isActive = nowUTC >= startUTC && nowUTC <= endUTC
        const isUpcoming = nowUTC < startUTC
        if (!isActive && !isUpcoming) continue

        let existingLog = null
        if (isActive) {
          const minsAgo = new Date(startUTC.getTime() - reminder.durationMin * 60000)
          existingLog = await this.#reminderLogModel.findOne({
            reminder: reminder._id,
            executedAt: { $gte: minsAgo, $lte: endUTC }
          })
        }
        console.log(existingLog)
        if (existingLog && existingLog.status !== "notified") continue
        allEntries.push({
          reminderId: reminder._id,
          executeAt: startUTC,
          durationMin: reminder.durationMin,
        })
      }
    }
    allEntries.sort((a, b) => a.executeAt - b.executeAt)
    return allEntries.slice(0, 5)
  }
  static areSchedulesSame(schedule1, schedule2) {
    return JSON.stringify(schedule1) === JSON.stringify(schedule2)
  }
  static async #refreshSchedule(userId, petId) {
    const device = await this.#deviceModel.findOne({ owner: userId })
    const pet = await this.#petModel.findById(petId)
    if (!device) throw new Error("Device not found")
    if (!pet) throw new Error("Pet not found")
    const currentSchedule = device.schedule
    const schedule = await this.createSchedule(device._id.toString())
    const schedulesAreSame = this.areSchedulesSame(currentSchedule, schedule)
    if (!schedulesAreSame) {
      await this.updateDevice(device._id.toString(), { schedule })
    }
  }
  static async #onReminderChanged(reminder) {
    try {
      await this.#refreshSchedule(reminder.user.toString(), reminder.pet.toString())
    } catch (err) {
      console.log(err)
    }
  }
  static async #onReminderLogCreated(reminderLog) {
    const reminder = await this.#reminderModel.findById(reminderLog.reminderId)
    if (reminder) {
      try {
        await this.#refreshSchedule(reminder.user.toString(), reminder.pet.toString())
      } catch (err) {
        console.log(err)
      }
    }
  }
  static async #onPetChanged(pet) {
    if (pet.device && pet.owner) {
      try {
        await this.#refreshSchedule(pet.owner.toString(), pet._id.toString())
      } catch (err) {
        console.log(err)
      }
    }
  }
  static async publishReminderLog(publishReminderLogDto) {
    const device = await this.#deviceModel.findOne({ serialNumber: publishReminderLogDto.serialNumber })
    const pet = await this.#petModel.findOne({ device: device._id })
    const reminder = await this.#reminderModel.findById(publishReminderLogDto.reminderId)
    if (!device) throw new Error("Device not found")
    if (!pet) throw new Error("No pet found associated to this device")
    if (!reminder) throw new Error("Reminder not found")
    if (!device.owner) throw new Error("Device has no owner")
    if (reminder.user.toString() !== device.owner.toString()) throw new Error("Reminder is not intended for this user")
    if (reminder.pet.toString() !== pet._id.toString()) throw new Error("Reminder is not intended for this pet")
    return await this.#reminderLogService.createReminderLogByExecutedReminder(reminder, {
        user: device.owner.toString(),
        pet: pet._id.toString(),
        reminderId: reminder._id.toString(),
        executedAt: publishReminderLogDto.executedAt
    })
  }
}