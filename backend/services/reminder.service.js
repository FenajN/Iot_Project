const Reminder = require('../models/Reminder');
const ReminderLog = require('../models/ReminderLog');
const Pet = require('../models/Pet');
const { sendFeedingReminder } = require('./notification.service');
const EventEmitter = require("events");

const reminderEvents = new EventEmitter();

const createReminder = async (userId, data) => {
    const pet = await Pet.findById(data.pet);
    if (!pet || pet.owner.toString() !== userId) {
        throw new Error('You cannot create reminders for a pet you do not own');
    }

    const normalizedTime = new Date(data.time).toISOString(); // full ISO format preserved

    const reminder = await Reminder.create({
        ...data,
        user: userId,
        time: normalizedTime
    });

    const petName = pet?.name || 'your pet';
    await sendFeedingReminder(userId, petName);
    reminderEvents.emit("reminder.created", reminder);
    return reminder;
};

const logReminderStatus = async (reminderId, status) => {
    return await ReminderLog.create({
        reminder: reminderId,
        status,
        executedAt: new Date(),
    });
};

async function getReminders(userId, page = 1, limit = 10, fromDate = null) {
    const skip = (page - 1) * limit;
    const query = {
        user: userId,
        isActive: true
    };
    if (fromDate) {
        const isoString = fromDate.toISOString(); // keep full ISO
        query.time = { $gte: isoString };
    }
    const [reminders, totalItems] = await Promise.all([
        Reminder.find(query)
            .populate("pet")
            .skip(skip)
            .limit(limit),
        Reminder.countDocuments(query)
    ]);
    return {
        reminders,
        page,
        limit,
        totalPages: Math.ceil(totalItems / limit),
        totalItems
    };
}

async function updateReminder(userId, dto) {
    const id = dto.params.id;
    const updateData = dto.body;
    const reminder = await Reminder.findOne({ _id: id, user: userId });
    if (!reminder) {
        throw new Error("Reminder not found or does not belong to user");
    }
    if (updateData.pet) {
        const pet = await Pet.findById(updateData.pet);
        if (!pet || pet.owner.toString() !== userId) {
            throw new Error('You cannot assign this reminder to a pet you do not own');
        }
    }
    if (updateData.time) {
        updateData.time = new Date(updateData.time).toISOString(); // full ISO preserved
    }
    Object.assign(reminder, updateData);
    await reminder.save();
    reminderEvents.emit("reminder.updated", reminder);
    return reminder;
}

async function deleteReminder(userId, reminderId) {
    const reminder = await Reminder.findOne({ _id: reminderId, user: userId });
    if (!reminder) {
        throw new Error('Reminder not found or does not belong to user');
    }
    await reminder.deleteOne();
    reminderEvents.emit("reminder.deleted", reminder);
    return reminder;
}

async function isReminderActive(reminderId) {
    const now = new Date();
    const currentDay = now.getDay();
    const reminder = await Reminder.findById(reminderId);
    if (!reminder || !reminder.isActive) return false;

    let start;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?Z)?$/.test(reminder.time)) {
        start = new Date(reminder.time);
    } else if (/^\d{2}:\d{2}$/.test(reminder.time)) {
        const [hours, minutes] = reminder.time.split(':').map(Number);
        start = new Date(now);
        start.setHours(hours, minutes, 0, 0);
    } else {
        return false;
    }

    const end = new Date(start.getTime() + 30 * 60 * 1000);
    if (now < start || now > end) return false;

    if (reminder.repeat === "daily") return true;
    if ((reminder.repeat === "weekly" || reminder.repeat === "custom") &&
        reminder.customDays.includes(currentDay)) return true;

    return false;
}

async function findFirstActiveReminder(deviceId) {
    const now = new Date();
    const currentDay = now.getDay();
    const pet = await Pet.findOne({ serialNumber: deviceId });
    if (!pet) return null;

    const reminders = await Reminder.find({
        pet: pet._id,
        isActive: true
    });

    for (const reminder of reminders) {
        let start;
        if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?Z)?$/.test(reminder.time)) {
            start = new Date(reminder.time);
        } else if (/^\d{2}:\d{2}$/.test(reminder.time)) {
            const [hours, minutes] = reminder.time.split(':').map(Number);
            start = new Date(now);
            start.setHours(hours, minutes, 0, 0);
        } else {
            continue;
        }

        const end = new Date(start.getTime() + 30 * 60 * 1000);
        if (now < start || now > end) {
            continue;
        }

        if (reminder.repeat === "daily") {
            return reminder;
        }

        if ((reminder.repeat === "weekly" || reminder.repeat === "custom") &&
            reminder.customDays.includes(currentDay)) {
            return reminder;
        }
    }

    return null;
}

module.exports = {
    events: reminderEvents,
    isReminderActive,
    findFirstActiveReminder,
    createReminder,
    updateReminder,
    logReminderStatus,
    deleteReminder,
    getReminders
};