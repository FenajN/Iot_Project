//TODO
const Reminder = require('../models/Reminder');
const ReminderLog = require('../models/ReminderLog');
const Pet = require('../models/Pet');
const { sendFeedingReminder } = require('./notification');

const createReminder = async (userId, data) => {
    const reminder = await Reminder.create({ ...data, user: userId });

    const pet = await Pet.findById(data.pet);
    const petName = pet?.name || 'your pet';

    sendFeedingReminder(userId, petName);

    return reminder;
};

const logReminderStatus = async (reminderId, status) => {
    return await ReminderLog.create({
        reminder: reminderId,
        status,
        executedAt: new Date(),
    });
};

module.exports = {
    createReminder,
    logReminderStatus,
};
