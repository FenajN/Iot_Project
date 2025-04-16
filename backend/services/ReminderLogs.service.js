const ReminderLogModel = require("../models/ReminderLog")

module.exports = class ReminderLogsServices {
    static async createReminderLog(reminderId, status) {
        // Atomicity / Race Condition
        const existing = await ReminderLog.findOne({ reminder: reminderId })
        if (existing) {
            console.log(`Log already exists for reminder ${reminderId}`)
            return
        }
        return await ReminderLog.create({
            reminder: reminderId,
            status,
            executedAt: new Date()
        })
    }
}