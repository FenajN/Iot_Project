const EmailService = require("../services/email.service")
const NotificationModel = require("../models/Notification")
const WebSocketServerSingleton = require("../utils/WebSocketServerSingleton")
const EventEmitter = require("events")

class NotificationService extends EventEmitter {
    static #notificationModel = NotificationModel
    static #emailService = EmailService
    static #webSocketServer = WebSocketServerSingleton.getInstance()
    static events = new EventEmitter()
    static {
        //this.events.on("ws/client/connected", (ws, req) => {})
        //this.events.on("ws/client/disconnected", (ws) => {})
    }
    static async createNotification(createNotificationDto, { emailOptions = {}, uiOptions = {} } = {}) {
        const notification = await this.#notificationModel.create(createNotificationDto)
        this.events.emit("notification/created", notification, { emailOptions, uiOptions })
        if (uiOptions && uiOptions.message) {
            try {
                this.sendWsMessage(notification.user.toString(), uiOptions.message)
            } catch (err) {
                 this.events.emit("ws/create-notification/send/failure", err, createNotificationDto, uiOptions)
            }
        }
        if (emailOptions && emailOptions.email && emailOptions.emailMessage) {
            try {
                await this.sendEmail(emailOptions.email, emailOptions.message)
            } catch (err) {
                this.events.emit("email/create-notification/send/failure", err, createNotificationDto, emailOptions)
            }
        }
        return notification
    }
    static async sendEmail(email, message) {
        return await this.#emailService.sendEmail(email, "Pet Feeding Reminder", message)
    }
    static sendWsMessage(userId, message) {
        const wsClients = this.#webSocketServer.getNamespaceClients("/notifications")
        const wsClient = wsClients.find(client => client.userId === userId)
        wsClient.send(JSON.stringify({
            type: "notification",
            message: message
        }))
    }
    static async sendFeedingReminder(email, userId, petId, petName) {
        let emailMessage = `http://${process.env.HTTP_HOST}:${process.env.HTTP_PORT}`
        emailMessage = `${emailMessage}/pets?petId=${petId}`
        emailMessage = `Time to feed ${petName}. View details: ${emailMessage}`
        const uiMessage = `Time to feed ${petName}`
        const createNotificationDto = {
            user: userId,
            pet: petId,
            message: uiMessage
        }
        return await this.createNotification(createNotificationDto, { 
            emailOptions: { email: email, message: emailMessage },
            uiOptions: { message: uiMessage}
        })
    }
    static async sendMissedFeedingWarning(email, userId, petName, petId) {
        let emailMessage = `http://${process.env.HTTP_HOST}:${process.env.HTTP_PORT}`
        emailMessage = `${emailMessage}/pets?petId=${petId}`
        emailMessage = `Feeding for ${petName} was missed! View details: ${emailMessage}`
        const uiMessage = `Feeding for ${petName} was missed!`
        const createNotificationDto = {
            user: userId,
            pet: petId,
            message: uiMessage
        }
        return await this.createNotification(createNotificationDto, { 
            emailOptions: { email: email, message: emailMessage },
            uiOptions: { message: uiMessage}
        })
    }
    static async sendLowFoodLevelAlert(email, userId, petName, petId) {
        let emailMessage = `http://${process.env.HTTP_HOST}:${process.env.HTTP_PORT}`
        emailMessage = `${emailMessage}/pets?petId=${petId}`
        emailMessage = `Food for ${petName} is critically low! View details: ${emailMessage}`
        const uiMessage = `Food for ${petName} is critically low!`
        const createNotificationDto = {
            user: userId,
            pet: petId,
            message: uiMessage
        }
        return await this.createNotification(createNotificationDto, { 
            emailOptions: { email: email, message: emailMessage },
            uiOptions: { message: uiMessage}
        })
    }
}

module.exports = NotificationService