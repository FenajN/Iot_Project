const Reminder = require('../models/Reminder');
const ReminderLog = require('../models/ReminderLog');
const Pet = require('../models/Pet');
const { sendFeedingReminder } = require('./notification.service');
const EventEmitter = require("events")
const { addEventToCalendar, deleteCalendarEvent,updateEventInCalendar } = require('./googleCalendar.service');
const User = require('../models/User');




const reminderEvents = new EventEmitter()

const createReminder = async (userId, data) => {
    const pet = await Pet.findById(data.pet);
    if (!pet || pet.owner.toString() !== userId) {
        throw new Error('You cannot create reminders for a pet you do not own');
    }

    const reminder = await Reminder.create({ ...data, user: userId });

    if (data.syncWithGoogle) {
        const user = await User.findById(userId);
        const eventId = await addEventToCalendar(user, reminder, pet?.name || 'your pet');
        if (eventId) {
            reminder.googleCalendarEventId = eventId;
            await reminder.save();
        }
    }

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
    }
    if (fromDate) {
        const parsed = new Date(fromDate);
        if (!isNaN(parsed)) {
            const isoString = parsed.toISOString().slice(0, 16);
            query.time = { $gte: isoString };
        }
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

async function deleteReminder(userId, reminderId) {
    const reminder = await Reminder.findOne({ _id: reminderId, user: userId });
    if (!reminder) {
        throw new Error('Reminder not found or does not belong to user');
    }

    // Удаляем из календаря
    if (reminder.googleCalendarEventId) {
        const user = await User.findById(userId);
        await deleteCalendarEvent(user, reminder.googleCalendarEventId);
    }

    await reminder.deleteOne();
    reminderEvents.emit("reminder.deleted", reminder);
    return reminder;
}

async function updateReminder(userId, reminderId, updateData) {
    const reminder = await Reminder.findOne({ _id: reminderId, user: userId }).populate('pet');
    if (!reminder) {
        throw new Error('Reminder not found or does not belong to user');
    }

    const prevSync = reminder.syncWithGoogle;
    const prevEventId = reminder.googleCalendarEventId;
    const pet = await Pet.findById(updateData.pet || reminder.pet._id);
    const user = await User.findById(userId);

    Object.assign(reminder, updateData);
    await reminder.save();

    if (updateData.syncWithGoogle) {
        if (prevEventId) {
            await updateEventInCalendar(user, prevEventId, reminder, pet.name);
        } else {
            const eventId = await addEventToCalendar(user, reminder, pet.name);
            if (eventId) {
                reminder.googleCalendarEventId = eventId;
                await reminder.save();
            }
        }
    } else if (!updateData.syncWithGoogle && prevEventId) {
        await deleteCalendarEvent(user, prevEventId);
        reminder.googleCalendarEventId = undefined;
        await reminder.save();
    }

    return reminder;
}


module.exports = {
    events: reminderEvents,
    createReminder,
    logReminderStatus,
    deleteReminder,
    getReminders,
    updateReminder,

};