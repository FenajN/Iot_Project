const { sendEmail } = require("./email.service");
const User = require("../models/User");
const { EventEmitter } = require("events");

class NotificationService {
    static #userSocketsMap = new Map();
    static events = new EventEmitter();

    static async sendNotification(userId, message) {
        this.events.emit("notification.created", userId, message);
        const user = await User.findById(userId);
        if (!user || !user.email) return;
        await sendEmail(user.email, "Pet Feeding Reminder", message);
    }

    static addSocket(userId, ws) {
        if (!this.#userSocketsMap.has(userId)) {
            this.#userSocketsMap.set(userId, new Set());
        }
        this.#userSocketsMap.get(userId).add(ws);
    }

    static removeSocket(userId, ws) {
        const sockets = this.#userSocketsMap.get(userId);
        if (sockets) {
            sockets.delete(ws);
            if (sockets.size === 0) {
                this.#userSocketsMap.delete(userId);
            }
        }
    }

    static getSocketIds(userId) {
        return this.#userSocketsMap.get(userId) || new Set();
    }

    static sendFeedingReminder(userId, petName) {
        return NotificationService.sendNotification(userId, `Time to feed ${petName}`);
    }

    static sendMissedFeedingWarning(userId, petName) {
        return NotificationService.sendNotification(userId, `Feeding for ${petName} was missed!`);
    }

    static sendLowFoodLevelAlert(userId, petName) {
        return NotificationService.sendNotification(userId, `Food for ${petName} is critically low!!`);
    }
}

module.exports = NotificationService;
