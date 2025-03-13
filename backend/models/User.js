const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false },
    role: { type: String, default: 'User' },
    googleId: { type: String },
    lastLoggedOutAt: {type: Date, default: null},
});

module.exports = mongoose.model("User", userSchema);