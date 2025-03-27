const mongoose = require("mongoose");

const PetSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    species: { type: String, required: true },
    age: { type: Number },
    weight: { type: Number },
    device: { type: mongoose.Schema.Types.ObjectId, ref: "Device" },
}, { timestamps: true });

module.exports = mongoose.model("Pet", PetSchema);
