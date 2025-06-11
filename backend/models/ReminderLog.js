const mongoose = require("mongoose")

const ReminderLogSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", required: true },
    reminder: { type: mongoose.Schema.Types.ObjectId, ref: "Reminder", required: true },
    status: { type: String, enum: ["completed", "notified", "missed"], required: true },
    executedAt: { type: Date, default: Date.now },
}, { timestamps: true })

module.exports = mongoose.model("ReminderLog", ReminderLogSchema)