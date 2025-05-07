const Reminder = require('../models/Reminder');
const ReminderLog = require('../models/ReminderLog');
const Pet = require('../models/Pet');
const { sendFeedingReminder } = require('./notification.service');
const EventEmitter = require("events")

const reminderEvents = new EventEmitter()

const createReminder = async (userId, data) => {
    const pet = await Pet.findById(data.pet);
    if (!pet || pet.owner.toString() !== userId) {
        throw new Error('You cannot create reminders for a pet you do not own');
    }
    const reminder = await Reminder.create({ ...data, user: userId });
    const petName = pet?.name || 'your pet';
    await sendFeedingReminder(userId, petName);
    reminderEvents.emit("reminder.created", reminder)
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
    }
    if (fromDate) {
        const isoString = fromDate.toISOString().slice(0, 16)
        query.time = { $gte: isoString }
    }
    const [reminders, totalItems] = await Promise.all([
        Reminder.find(query)
            .populate("pet")
            .skip(skip)
            .limit(limit),
        Reminder.countDocuments(query)
    ])
    return {
        reminders,
        page,
        limit,
        totalPages: Math.ceil(totalItems / limit),
        totalItems
    }
}

async function updateReminder(userId, dto) {
    const id = dto.params.id
    const updateData = dto.body
    const reminder = await Reminder.findOne({ _id: id, user: userId })
    if (!reminder) {
        throw new Error("Reminder not found or does not belong to user")
    }
    if (updateData.pet) {
        const pet = await Pet.findById(updateData.pet)
        if (!pet || pet.owner.toString() !== userId) {
            throw new Error('You cannot assign this reminder to a pet you do not own')
        }
    }
    Object.assign(reminder, updateData)
    await reminder.save()
    reminderEvents.emit("reminder.updated", reminder)
    return reminder
}

async function deleteReminder(userId, reminderId) {
    const reminder = await Reminder.findOne({ _id: reminderId, user: userId })
    if (!reminder) {
        throw new Error('Reminder not found or does not belong to user')
    }
    await reminder.deleteOne()
    reminderEvents.emit("reminder.deleted", reminder)
    return reminder
}

module.exports = {
    events: reminderEvents,
    createReminder,
    updateReminder,
    logReminderStatus,
    deleteReminder,
    getReminders
};