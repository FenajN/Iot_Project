const mongoose = require("mongoose")

const DeviceSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    pet: { type: mongoose.Schema.Types.ObjectId, ref: "Pet", default: null },
    serialNumber: { type: String, required: true, unique: true },
    isActive: { type: Boolean, default: true },
    schedule: [
        {
            reminderId: { type: mongoose.Schema.Types.ObjectId, ref: "Reminder", required: true },
            executeAt: { type: Date, required: true },
            durationMin: { type: Number, required: true }
        }
    ],
    gatewayId: { type: String },
    lastSynced: { type: Date, default: Date.now } // inop
}, { timestamps: true });

module.exports = mongoose.model("Device", DeviceSchema)