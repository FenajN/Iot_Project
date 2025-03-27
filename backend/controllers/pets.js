const Pet = require("../models/Pet");
const {success, created, fail} = require("../utils/response");

const createPet = async (req, res) => {
    try{
        const pet = await Pet.create({ ...req.body, owner: req.user.id});
        return created(res, pet, "Pet created successfully");
    } catch (err){
        return fail(res, 500, 'Failed to create pet');
    }
};


const getPets = async (req, res) => {
    try{
        const pets = await Pet.find({owner: req.user.id});
        return success(res, pets);
    } catch (err){
        return fail(res, 500, 'Failed to load pets');
    }
};

module.exports = { createPet, getPets, };