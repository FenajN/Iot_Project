const { success, created, fail } = require('../utils/response');
const reminderService = require('../services/reminder.service');
const Reminder = require('../models/Reminder');

const createReminder = async (req, res) => {
    try {
        const reminder = await reminderService.createReminder(req.user.id, req.body);
        const populated = await Reminder.findById(reminder._id).populate("pet");
        return created(res, populated, 'Reminder created');
    } catch (err) {
        console.error('Reminder creation failed:', err.message);
        return fail(res, 400, err.message);
    }

};

const getReminders = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const fromDate = req.query.fromDate?.trim();
        const reminders = await reminderService.getReminders(req.user.id, page, limit, fromDate)
        return success(res, reminders);
    } catch (err) {
        console.log(err)
        return fail(res, 500, 'Failed to load reminders')
    }
}

async function updateReminder(req, res) {
    try {
        const userId = req.user.id
        const id = req.params.id
        const updateReminderResponseDto = await reminderService.updateReminder(userId, {
            params: req.params,
            body: req.body
        })
        return success(res, updateReminderResponseDto);
    } catch (err) {
        const isNotFound = err.message.includes("not found")
        const isUnauthorized = err.message.includes("do not own")
        if (isNotFound) {
            return fail(res, 404, err.message)
        }
        if (isUnauthorized) {
            return fail(res, 403, err.message)
        }
        return fail(res, 500, err.message)
    }
}

async function deleteReminder(req, res) {
    await reminderService.deleteReminder(req.user.id, req.params.id)
    return success(res)
}

const getReminderById = async (req, res) => {
    try {
        const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user.id });
        if (!reminder) {
            return fail(res, 404, 'Reminder not found');
        }
        return success(res, reminder);
    } catch (err) {
        console.error('Failed to fetch reminder:', err.message);
        return fail(res, 500, 'Failed to fetch reminder');
    }
};

const updateReminder = async (req, res) => {
    try {
        const { pet, time, repeat, customDays, isActive, syncWithGoogle } = req.body;

        const updated = await reminderService.updateReminder(req.user.id, req.params.id, req.body);

        if (!updated) {
            return fail(res, 404, "Reminder not found");
        }

        return success(res, updated, "Reminder updated");
    } catch (err) {
        console.error("Reminder update failed:", err.message);
        return fail(res, 500, "Failed to update reminder");
    }
};


module.exports = {
    updateReminder,
    createReminder,
    getReminders,
    deleteReminder,
    getReminderById,
    updateReminder
};