//TODO: Implement notification service

const sendNotification = (userId, message) => {
    console.log(` [User ${userId}]: ${message}`);
};

const sendFeedingReminder = (userId, petName) => {
    sendNotification(userId, `Time to feed ${petName}`);
};

const sendMissedFeedingWarning = (userId, petName) => {
    sendNotification(userId, ` Feeding for ${petName} was missed!`);
};

const sendLowFoodLevelAlert = (userId) => {
    sendNotification(userId, ` Food level is critically low!`);
};

module.exports = {
    sendNotification,
    sendFeedingReminder,
    sendMissedFeedingWarning,
    sendLowFoodLevelAlert,
};