const ReminderModel = require("../models/Reminder")
const ReminderLogModel = require("../models/ReminderLog")
const mongoose = require("mongoose")
const EventEmitter = require("events")
const ReminderUtils = require("../utils/ReminderUtils")

module.exports = class ReminderLogService {
    static #reminderModel = ReminderModel
    static #reminderLogModel = ReminderLogModel
    static events = new EventEmitter()
    static async createReminderLog(reminderLog) {
        return await this.#reminderLogModel.create(reminderLog)
    }
    static async createReminderLogByExecutedReminder(reminder, executedReminderLogDto) {
        const executedAtUTCDate = executedReminderLogDto.executedAt
        const isReminderActiveNow = ReminderUtils.isReminderActiveNow(reminder)
        if (!isReminderActiveNow) throw new Error("Reminder is not active now")
        const minsAgo = new Date(new Date(executedAtUTCDate).getTime() - reminder.durationMin * 60 * 1000);
        const existingLog = await this.#reminderLogModel.findOne({
            reminder: reminder._id,
            executedAt: { $gte: minsAgo, $lte: executedAtUTCDate }
        })
        if (existingLog && existingLog.status !== "notified") throw new Error("Reminder log already exists for this reminder")
        let reminderLog = null
        if (!existingLog) {
            try {
                reminderLog = await this.#reminderLogModel.create({
                    user: reminder.user,
                    reminder: reminder._id,
                    pet: reminder.pet,
                    status: "completed",
                    executedAt: executedAtUTCDate
                })
                this.events.emit("reminder-log.updated", reminderLog)
            } catch (err) {
                console.log(err)
            }
        }
        if (!reminderLog) {
            try {
                const updateResult = await this.#reminderLogModel.updateOne(
                { _id: existingLog._id },
                {
                    $set: {
                        status: "completed",
                        executedAt: executedAtUTCDate
                    }
                }
             )
            if (updateResult.acknowledged) {
                reminderLog = await this.#reminderLogModel.findById(existingLog._id)
                this.events.emit("reminder-log.updated", reminderLog)
            }
            } catch (err) {
                consle.log(err)
            }
        }
        return reminderLog
     }
    static async createLogV1(userId, reminderId, status) {
        if (!reminderId || typeof reminderId !== "string" || !mongoose.Types.ObjectId.isValid(reminderId)) {
            throw new Error(`Invalid reminder ID: "${reminderId}"`);
        }
        if (status !== "notified") {
            throw new Error(`Only logs with status 'notified' can be created`);
        }
        const reminder = await this.#reminderModel.findById(reminderId)
        if (!reminder) {
            throw new Error(`Reminder with ID "${reminderId}" does not exist`);
        }
        if (reminder.user.toString() !== userId.toString()) {
            throw new Error(`Reminder with ID "${reminderId}" does not belong to the current user`);
        }
        const todayString = new Date().toISOString().slice(0, 10)
        const existing = await this.#reminderLogModel.findOne({
            reminder: reminderId,
            status: "notified",
            $expr: {
                $eq: [
                    { $dateToString: { format: "%Y-%m-%d", date: "$executedAt" } },
                    { $literal: todayString }
                ]
            }
        });
        if (existing) {
            console.log("Notified log already exists for today:", existing._id);
            return existing;
        }

        const reminderLog = await this.#reminderLogModel.create({
            reminder: reminder._id,
            user: reminder.user,
            pet: reminder.pet,
            status,
            executedAt: new Date()
        });
        this.events.emit("reminder-log.created", reminderLog)
        return reminderLog
    }

    static async updateLogStatus(userId, reminderId, newStatus) {
        if (!["missed", "completed"].includes(newStatus)) {
            throw new Error(`Invalid status: ${newStatus}`)
        }
        const todayString = new Date().toISOString().slice(0, 10)
        const log = await this.#reminderLogModel.findOne({
            reminder: reminderId,
            status: "notified",
            $expr: {
                $eq: [
                    { $dateToString: { format: "%Y-%m-%d", date: "$executedAt" } },
                    { $literal: todayString }
                ]
            }
        })
        if (!log) {
            return null
        }
        log.status = newStatus
        log.executedAt = new Date()
        const savedLog = await log.save()
        this.events.emit("reminder-log.updated", savedLog)
        return savedLog
    }
}