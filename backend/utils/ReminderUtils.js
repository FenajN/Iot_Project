const TimeUtils = require("./TimeUtils")

module.exports = class ReminderUtils {
    static isReminderActiveNow(reminder) {
        if (!reminder.isActive) return false
        const now = new Date()
        const localTime = TimeUtils.fromHHMMToLocalDate(reminder.time)
        const currentDay = now.getDay()
        if ((reminder.repeat === "custom" || reminder.reminder === "weekly") && !reminder.customDays.includes(currentDay)) return false
        const upperBound = new Date(localTime.getTime() + 30 * 60 * 1000)
        if (now < localTime || now > upperBound) return false
        return true
    }
}