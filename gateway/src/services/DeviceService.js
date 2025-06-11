const { EventEmitter } = require("events")
const delay = require("../util/delay")

module.exports = class DeviceService extends EventEmitter  {
    #mqttClient
    #serialClient
    #gatewayConfig
    #deviceSchedulerService
    #devices
    #reminderExecQueuesMap = new Map()
    #reminderExecProcessingMap = new Map()
    constructor(serialClient, mqttClient, deviceSchedulerService, gatewayConfig) {
        super()
        this.#gatewayConfig = gatewayConfig
        this.#mqttClient = mqttClient
        this.#serialClient = serialClient
        this.#devices = []
        this.#deviceSchedulerService = deviceSchedulerService
        this.#deviceSchedulerService.on("reminder.exec", this.enqueueReminderExecution.bind(this))
        this.on("radio/listening", this.#onRadioListening.bind(this))
        this.on("button/pressed/ack", this.#onButtonPressedAck.bind(this))
    }
    addDevice(serialNumber) {
        this.#mqttClient.publish(`backend/gateways/${this.#gatewayConfig.gatewayId}/devices/${serialNumber}/register`, null, { qos: 2, retain: true })
    }
    onDeviceAdded(serialNumber) {
        if (!this.#devices.includes(serialNumber)) {
            console.log("onDeviceAdded")
            this.#devices.push(serialNumber)
        }
    }
    onDeviceRemoved(serialNumber) {
        this.#devices = this.#devices.filter(id => id !== serialNumber)
        this.#deviceSchedulerService.removeDeviceSchedule(serialNumber)
        this.#reminderExecQueuesMap.set(serialNumber, null)
        this.#reminderExecProcessingMap.set(serialNumber, null)
    }
    setDeviceSchedule(serialNumber, schedule) {
        if (this.#devices.includes(serialNumber)) {
            console.log("setDeviceSchedule", schedule)
            this.#deviceSchedulerService.setDeviceSchedule(serialNumber, schedule)
        }
    }
    enqueueReminderExecution(serialNumber, reminder) {
        console.log("exec reminder", serialNumber, reminder)
        if (!this.#reminderExecQueuesMap.has(serialNumber)) {
            this.#reminderExecQueuesMap.set(serialNumber, [])
        }
        this.#reminderExecQueuesMap.get(serialNumber).push(reminder)
        this.#executeDeviceReminderQueue(serialNumber)
    }
    async #executeDeviceReminderQueue(serialNumber) {
        console.log("exec reminders queue", serialNumber)
        if (this.#reminderExecProcessingMap.get(serialNumber)) return
        this.#reminderExecProcessingMap.set(serialNumber, true)
        const queue = this.#reminderExecQueuesMap.get(serialNumber)
        while (queue.length > 0) {
            const reminder = queue.shift()
            try {
                let resolved = false
                while (true) {
                    const handler = (id, workId) => {
                        if (id === serialNumber && workId === reminder.reminderId) {
                            this.off("buzzer/buzz/ack", handler)
                            resolved = true
                        }
                    }
                    if (!this.#isReminderActive(reminder)) {
                        console.log("is not active", reminder)
                        resolved = true
                    }
                    if (!this.#devices.includes(serialNumber)) {
                        console.log("is not registered", reminder)
                        resolved = true
                    }
                    if (resolved) break
                    this.on("buzzer/buzz/ack", handler)
                    await this.#waitForRadioListening(serialNumber)
                    for (let i = 0; i < 3; i++) {
                        this.buzzerBuzz(serialNumber, reminder.reminderId)
                        await delay(500)
                        if (resolved) break
                    }
                }
            } catch (err) {
                console.error(err)
            }
        }
        console.log("exec reminders queue finished")
        if (this.#devices.includes(serialNumber)) {
            this.#reminderExecProcessingMap.set(serialNumber, false)
        }
    }
    #isReminderActive(reminder) {
        const now = Date.now()
        const start = new Date(reminder.executeAt).getTime()
        const durationMs = reminder.durationMin * 60_000
        const end = start + durationMs
        return now >= start && now <= end
    }
    #waitForRadioListening(serialNumber) {
        return new Promise(resolve => {
            const handler = (id) => {
                if (id === serialNumber) {
                    this.off("radio/listening", handler)
                    resolve()
                }
            }
            this.on("radio/listening", handler)
        })
    }
    #onRadioListening(serialNumber, radioListeningMs) {
        console.log("onRadioListening")
        if (!this.#devices.includes(serialNumber)) {
            console.log("addDevice")
            this.addDevice(serialNumber)
        }
    }
    buzzerBuzz(serialNumber, reminderId) {
        console.log(`${serialNumber}/1/buzzer/buzz`, reminderId)
        this.#serialClient.publish(`${serialNumber}/1/buzzer/buzz`, reminderId)
    }
    #onButtonPressedAck(serialNumber, reminderId) {
        this.#mqttClient.publish(`backend/gateways/${this.#gatewayConfig.gatewayId}/devices/${serialNumber}/log/pub`, JSON.stringify({
            reminderId: reminderId,
            executedAt: Date.now()
        }), { qos: 2, retain: true })
    }
    buzzerBuzzAckAck(serialNumber, reminderId) {
        this.#serialClient.publish(`${serialNumber}/2/buzzer/buzz/ack/ack`, reminderId)
    }
    buttonPressedAck(serialNumber, reminderId) {
        this.#serialClient.publish(`${serialNumber}/3/button/pressed/ack`, reminderId)
    }
    getWorkId(serialNumber) {
         this.#serialClient.publish(`${serialNumber}/4/work_id/get`, null)
    }
}