const ReminderModel = require("../models/Reminder")
const ReminderLogModel = require("../models/ReminderLog")
const mongoose = require("mongoose")
const EventEmitter = require("events")
const TimeUtils = require("../utils/TimeUtils")
const ReminderUtils = require("../utils/ReminderUtils")

module.exports = class ReminderLogService {
    static #reminderModel = ReminderModel
    static #reminderLogModel = ReminderLogModel
    static events = new EventEmitter()
    static async createReminderLog(reminderLog) {
        return await this.#reminderLogModel.create(reminderLog)
    }
    static async createReminderLogByExecutedReminder(reminder, executedReminderLogDto) {
        // TODO : GATEWAY CAN SEND DUPLICATE
        if (!reminder.isActive) throw new Error("Reminder is not active")
        const executedAtUTCDate = executedReminderLogDto.executedAt
        const day = executedAtUTCDate.getUTCDay()
        const hhmm = reminder.time
        const durationMin = reminder.durationMin
        const isAllowed =
            reminder.repeat === "daily" ||
            (["weekly", "custom"].includes(reminder.repeat) &&
                Array.isArray(reminder.customDays) &&
                reminder.customDays.includes(day))
        let latestReminderExecuteAtUTCDate = null
        if (isAllowed) {
            const scheduledDate = TimeUtils.fromLocalHHMMToUTCDate(hhmm, executedAtUTCDate)
            if (scheduledDate <= executedAtUTCDate) {
                latestReminderExecuteAtUTCDate = scheduledDate
            }
        }
        if (!latestReminderExecuteAtUTCDate) {
            return await this.#reminderLogModel.create({
                user: executedReminderLogDto.user,
                pet: executedReminderLogDto.pet,
                reminder: executedReminderLogDto.reminderId,
                status: "missed",
                executedAt: executedReminderLogDto.executedAt
            })
        }

        /*
        const existingLog = await this.#reminderLogModel.findOne({
            reminder: executedReminderLogDto.reminderId,
            executedAt: { $gte: latestReminderExecuteAtUTCDate, $lte: new Date() }
        })
        if (existingLog) throw new Error("RThis reminder already has a log for this specific executedAt UTC Date")
        */


        const endAtUTCDate = new Date(latestReminderExecuteAtUTCDate.getTime() + durationMin * 60 * 1000)
        const status =
        executedAtUTCDate.getTime() <= endAtUTCDate.getTime()
            ? "completed"
            : "missed"
        return await this.#reminderLogModel.create({
            user: executedReminderLogDto.user,
            pet: executedReminderLogDto.pet,
            reminder: executedReminderLogDto.reminderId,
            status,
            executedAt: executedReminderLogDto.executedAt
        })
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

        return await this.#reminderLogModel.create({
            reminder: reminder._id,
            user: reminder.user,
            pet: reminder.pet,
            status,
            executedAt: new Date()
        });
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
        return await log.save()
    }

}





        /*
        const existingLog = await this.#reminderLogModel.findOne({
            reminder: executedReminderLogDto.reminderId,
            executedAt: { $gte: latestReminderExecuteAtUTCDate, $lte: new Date() }
        })
        if (existingLog) throw new Error("RThis reminder already has a log for this specific executedAt UTC Date")
        */
        /*
        const endAtUTCDate = new Date(latestReminderExecuteAtUTCDate.getTime() + durationMin * 60 * 1000)
        const status =
        executedAtUTCDate.getTime() <= endAtUTCDate.getTime()
            ? "completed"
            : "missed"
        return await this.#reminderLogModel.create({
            user: executedReminderLogDto.user,
            pet: executedReminderLogDto.pet,
            reminder: executedReminderLogDto.reminderId,
            status,
            executedAt: executedReminderLogDto.executedAt
        })
        */