module.exports = class TimeUtils {
    static fromUTCDateToLocalDate(utcDate) {
        const localDate = new Date(utcDate.getTime() + (new Date().getTimezoneOffset() * -60000))
        return localDate
    }
    static fromHHMMToLocalDate(hhmm) {
        const [hours, minutes] = hhmm.split(':').map(Number)
        const now = new Date()
        now.setHours(hours, minutes, 0, 0)
        return now
    }
    static fromLocalHHMMToUTCDate(hhmm, baseDate = new Date()) {
        const [hours, minutes] = hhmm.split(":").map(Number)
        const localDate = new Date(baseDate)
        localDate.setHours(hours, minutes, 0, 0)
        return new Date(localDate.getTime())
    }
    static fromUTCDateToLocalHHMM(utcDate) {
        const localDate = new Date(utcDate.getTime())
        const hours = localDate.getHours().toString().padStart(2, "0")
        const minutes = localDate.getMinutes().toString().padStart(2, "0")
        return `${hours}:${minutes}`
    }
}