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

const deleteReminder = async (req, res) => {
    try {
        const deleted = await Reminder.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id,
        });
        if (!deleted) return fail(res, 404, 'Reminder not found');
        return success(res, deleted, 'Reminder deleted');
    } catch (err) {
        return fail(res, 500, 'Failed to delete reminder');
    }
};

const getReminderById = async (req, res) => {
    try {
        const reminder = await Reminder.findOne({
            _id: req.params.id,
            user: req.user.id,
        });
        if (!reminder) return fail(res, 404, 'Reminder not found');
        return success(res, reminder);
    } catch (err) {
        return fail(res, 500, 'Failed to load reminder');
    }
};

module.exports = {
    createReminder,
    getReminders,
    deleteReminder,
    getReminderById
};
