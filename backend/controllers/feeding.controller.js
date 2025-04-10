const Reminder = require('../models/Reminder');
const ReminderLog = require('../models/ReminderLog');
const Pet = require('../models/Pet');
const { success, fail } = require('../utils/response');
const logger = require('../utils/logger');

exports.confirmFeeding = async (req, res) => {
    try {
        const { petId } = req.body;
        const userId = req.user.id;

        if (!petId) {
            return fail(res, 400, 'Missing petId');
        }

        const pet = await Pet.findById(petId);
        if (!pet || pet.owner.toString() !== userId) {
            return fail(res, 403, 'You do not have permission to feed this pet');
        }

        const now = new Date();
        const start = new Date(now.setHours(0, 0, 0, 0));
        const end = new Date(now.setHours(23, 59, 59, 999));

        const reminder = await Reminder.findOne({
            user: userId,
            pet: petId,
            lastExecutedAt: { $gte: start, $lte: end },
        });

        if (!reminder) {
            return fail(res, 404, 'No active reminder found for today');
        }

        const THIRTY_MIN = 30 * 60 * 1000;
        if (now - new Date(reminder.lastExecutedAt) > THIRTY_MIN) {
            return fail(res, 403, 'Too late to confirm feeding — time expired');
        }

        const alreadyConfirmed = await ReminderLog.findOne({
            reminder: reminder._id,
            status: 'completed',
            executedAt: { $gte: start, $lte: end },
        });

        if (alreadyConfirmed) {
            return success(res, null, 'Feeding already confirmed today');
        }

        await ReminderLog.create({
            reminder: reminder._id,
            status: 'completed',
            executedAt: now,
        });

        logger.log(`Feeding confirmed for pet ${petId} by user ${userId}`);
        return success(res, null, 'Feeding confirmed');
    } catch (err) {
        logger.error('Feeding confirm error:', err);
        return fail(res, 500, 'Server error');
    }
};
