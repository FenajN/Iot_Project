const express = require('express');
const router = express.Router();
const controller = require('../controllers/reminderLogs.controller');
const auth = require('../middlewares/auth');

router.use(auth());

router.get('/', controller.getAllLogs);
router.get('/:id', controller.getLogById);
router.delete('/:id', controller.deleteLog);

module.exports = router;
