//TODO: Implement notification service

const { sendEmail } = require('./email.service');
const User = require('../models/User');

const sendNotification = async (userId, message) => {
    const user = await User.findById(userId);
    if (!user || !user.email) return;

    await sendEmail(user.email, 'Pet Feeding Reminder', message);
};

const sendFeedingReminder = (userId, petName) => {
    return sendNotification(userId, `Time to feed ${petName}`);
};

const sendMissedFeedingWarning = (userId, petName) => {
    return sendNotification(userId, `⚠️ You missed feeding ${petName}`);
};

const sendLowFoodLevelAlert = (userId) => {
    return sendNotification(userId, `⚠️ Food level is critically low`);
};

module.exports = {
    sendNotification,
    sendFeedingReminder,
    sendMissedFeedingWarning,
    sendLowFoodLevelAlert,
};
