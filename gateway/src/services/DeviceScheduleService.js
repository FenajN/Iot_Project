const { EventEmitter } = require("events")

module.exports = class deviceScheduleService extends EventEmitter {
    #schedules = new Map()
    #timers = new Map()
    setDeviceSchedule(serialNumber, schedule) {
        this.#clearExistingTimers(serialNumber)
        this.#schedules.set(serialNumber, schedule)
        const now = Date.now()
        const timers = []
        for (const reminder of schedule) {
            const start = new Date(reminder.executeAt).getTime()
            const durationMs = reminder.durationMin * 60_000
            const end = start + durationMs
            if (now >= start && now <= end) {
                this.emit("reminder.exec", serialNumber, reminder)
                continue
            }
            const delay = start - now
            if (delay > 0) {
                const timeout = setTimeout(() => {
                    this.emit("reminder.exec", serialNumber, reminder)
                }, delay)
                timers.push(timeout)
            }
        }
        this.#timers.set(serialNumber, timers)
    }
    getDeviceSchedule(serialNumber) {
        return this.#schedules.get(serialNumber)
    }
    removeDeviceSchedule(serialNumber) {
        this.#clearExistingTimers(serialNumber)
        this.#schedules.delete(serialNumber)
    }
    #clearExistingTimers(serialNumber) {
        const timers = this.#timers.get(serialNumber)
        if (timers) {
            for (const t of timers) {
                clearTimeout(t)
            }
            this.#timers.delete(serialNumber)
        }
    }
}