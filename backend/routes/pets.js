const express = require('express');
const router = express.Router();
const petController = require('../controllers/pets');
const authMiddleware = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const schemas = require('../middlewares/schemas');

router.post('/', authMiddleware(), validate(schemas.createPetSchema), petController.createPet);
router.get('/', authMiddleware(), petController.getPets);

module.exports = router;
