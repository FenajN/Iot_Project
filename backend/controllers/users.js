const User = require('../models/User');
const { success, fail } = require('../utils/response');

const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return fail(res, 404, 'User not found');
        return success(res, user, 'User info loaded');
    } catch (err) {
        return fail(res, 500, 'Server error');
    }
};

module.exports = {
    getCurrentUser,
};
