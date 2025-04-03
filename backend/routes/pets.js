const express = require('express');
const router = express.Router();
const petController = require('../controllers/pets');
const authMiddleware = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const schemas = require('../middlewares/schemas');

router.post('/', authMiddleware(), validate(schemas.createPetSchema), petController.createPet);
router.get('/', authMiddleware(), petController.getPets);
router.put('/:id', authMiddleware(), validate(schemas.updatePetSchema), petController.updatePet);
router.delete('/:id', authMiddleware(), petController.deletePet);
router.get('/:id', authMiddleware(), petController.getPetById);
module.exports = router;
