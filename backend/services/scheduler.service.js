//TODO: Implement the scheduler service that will run every minute and check for reminders that need to be sent out.
const Reminder = require('../models/Reminder');
const Pet = require('../models/Pet');
const { sendFeedingReminder } = require('./notification.service');
const ReminderLog = require('../models/ReminderLog');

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

            const latestLog = await ReminderLog.findOne({
                reminder: reminder._id,
            }).sort({ executedAt: -1 });

            if (latestLog && isSameDay(latestLog.executedAt, now)) {
                continue;
            }

            const pet = await Pet.findById(reminder.pet);
            const petName = pet?.name || 'your pet';

            sendFeedingReminder(reminder.user, petName);

            await ReminderLog.create({
                reminder: reminder._id,
                status: 'notified',
                executedAt: now,
            });
            reminder.lastExecutedAt = now;
            await reminder.save();
        }

        if (reminders.length > 0) {
            console.log(` Checked ${reminders.length} reminders at ${currentTime}`);
        }

    } catch (error) {
        console.error('Scheduler error:', error);
    }
};

module.exports = { runScheduledReminders };

