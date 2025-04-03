const express = require('express');
const router = express.Router();
const userController = require('../controllers/users');
const authMiddleware = require('../middlewares/auth');

router.get('/me', authMiddleware(), userController.getCurrentUser);
router.put('/me', authMiddleware(), userController.updateUser);

module.exports = router;
