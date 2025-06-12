const nodemailer = require("nodemailer")
const config = require("../config/dotenv")

module.exports = class EmailService {
    static #config = config
    static #transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
             user: this.#config.EMAIL_USERNAME,
             pass: this.#config.EMAIL_PASSWORD
        },
        tls: {
            rejectUnauthorized: false
        }
    })
    static async sendEmail(to, subject, text) {
        return await this.#transporter.sendMail({
            from: `Pet Reminder`,
            to,
            subject,
            text
        })
    }
}