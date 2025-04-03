const User = require('../models/User');
const { success, fail } = require('../utils/response');
const bcrypt = require('bcrypt');

const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return fail(res, 404, 'User not found');
        return success(res, user, 'User info loaded');
    } catch (err) {
        return fail(res, 500, 'Server error');
    }
};

const updateUser = async (req, res) => {
    try {
        const {username, email, password} = req.body;
        const user = await User.findById(req.user.id);

        if (!user) return fail(res, 404, 'User not found');

        if (username) user.username = username;
        if (email) user.email = email;
        if (password) (user).password = await bcrypt.hash(password, 10);

        await user.save();
        return success(res, user, 'User info updated');
    } catch (err) {
        return fail(res, 500, 'Server error');
    }
}


module.exports = {
    getCurrentUser,
    updateUser
};
