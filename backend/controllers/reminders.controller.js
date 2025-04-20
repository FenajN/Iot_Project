const { success, created, fail } = require('../utils/response');
const reminderService = require('../services/reminder.service');
const Reminder = require('../models/Reminder');

const createReminder = async (req, res) => {
    try {
        const reminder = await reminderService.createReminder(req.user.id, req.body);
        return created(res, reminder, 'Reminder created');
    } catch (err) {
        console.error('Reminder creation failed:', err.message);
        return fail(res, 400, err.message);
    }

};

const getReminders = async (req, res) => {
    try {
        const reminders = await Reminder.find({ user: req.user.id });
        return success(res, reminders);
    } catch (err) {
        return fail(res, 500, 'Failed to load reminders');
    }
};

async function deleteReminder(userId, reminderId) {
}

const getReminderById = async (req, res) => {
    return await reminderService.deleteReminder()
};

module.exports = {
    createReminder,
    getReminders,
    deleteReminder,
    getReminderById
};