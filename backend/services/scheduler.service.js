//TODO: Implement the scheduler service that will run every minute and check for reminders that need to be sent out.
const Reminder = require('../models/Reminder');
const Pet = require('../models/Pet');
const ReminderLog = require('../models/ReminderLog');
const { sendFeedingReminder } = require('./notification.service');

const isSameDay = (date1, date2) =>
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();

const runScheduledReminders = async () => {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5);
    const currentDay = now.getDay();

    try {
        const reminders = await Reminder.find({
            isActive: true,
            time: currentTime,
            $or: [
                { repeat: 'daily' },
                { repeat: 'weekly', customDays: currentDay },
                { repeat: 'custom', customDays: currentDay },
            ],
        });

        for (const reminder of reminders) {
            const latestLog = await ReminderLog.findOne({ reminder: reminder._id }).sort({ executedAt: -1 });

            if (latestLog && isSameDay(latestLog.executedAt, now)) {
                continue;
            }

            const pet = await Pet.findById(reminder.pet);
            const petName = pet?.name || 'your pet';

            await sendFeedingReminder(reminder.user, petName);

            await ReminderLog.create({
                reminder: reminder._id,
                status: 'notified',
                executedAt: now,
            });

            await Reminder.findByIdAndUpdate(reminder._id, {
                lastExecutedAt: now,
            });
        }

        await markMissedReminders();
    } catch (error) {
        console.error('Scheduler error:', error);
    }
};

const markMissedReminders = async () => {
    const now = new Date();
    const THIRTY_MIN = 30 * 60 * 1000;
    const start = new Date(now.setHours(0, 0, 0, 0));
    const end = new Date(now.setHours(23, 59, 59, 999));

    const expiredReminders = await Reminder.find({
        lastExecutedAt: { $gte: start, $lte: end },
    });

    for (const reminder of expiredReminders) {
        if (now - new Date(reminder.lastExecutedAt) < THIRTY_MIN) {
            continue;
        }

        const alreadyCompleted = await ReminderLog.findOne({
            reminder: reminder._id,
            status: 'completed',
            executedAt: { $gte: start, $lte: end },
        });

        const alreadyMissed = await ReminderLog.findOne({
            reminder: reminder._id,
            status: 'missed',
            executedAt: { $gte: start, $lte: end },
        });

        if (!alreadyCompleted && !alreadyMissed) {
            await ReminderLog.create({
                reminder: reminder._id,
                status: 'missed',
                executedAt: now,
            });
        }
    }
};

module.exports = { runScheduledReminders };

