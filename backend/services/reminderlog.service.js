const Reminder = require("../models/Reminder")
const ReminderLog = require("../models/ReminderLog")
const mongoose = require("mongoose")

module.exports = class ReminderLogService {
    static async createLog(userId, reminderId, status) {
        if (!reminderId || typeof reminderId !== "string" || !mongoose.Types.ObjectId.isValid(reminderId)) {
            throw new Error(`Invalid reminder ID: "${reminderId}"`)
        }
        const reminder = await Reminder.findById(reminderId)
        if (!reminder) {
            throw new Error(`Reminder with ID "${reminderId}" does not exist`)
        }
        if (reminder.user.toString() !== userId.toString()) {
            throw new Error(`Reminder with ID "${reminderId}" does not belong to the current user`)
        }
        const existing = await ReminderLog.findOne({ reminder: reminderId })
        if (existing) {
            throw new Error(`Log already exists for reminder "${reminderId}"`)
        }
        return await ReminderLog.create({
            reminder: reminderId,
            status,
            executedAt: new Date()
        })
    }
}