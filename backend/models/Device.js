const mongoose = require("mongoose")

const DeviceSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    serialNumber: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    schedule: [
        {
            reminderId: { type: mongoose.Schema.Types.ObjectId, ref: "Reminder", required: true },
            executeAt: { type: Date, required: true },
            durationMin: { type: Number, required: true }
        }
    ],
    gatewayId: { type: String, default: "1" }, // patch for demo
    lastSynced: { type: Date, default: Date.now } // inop
}, { timestamps: true });

module.exports = mongoose.model("Device", DeviceSchema)