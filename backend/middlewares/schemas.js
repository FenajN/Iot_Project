const Joi = require("joi");

const registerUserSchema = Joi.object({
    username: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
});

const loginUserSchema = Joi.object({
    username: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
});

const logoutSchema = Joi.object({}).messages({
    "object.base": "Logout request should not contain any additional data",
});


module.exports = {
    registerUserSchema,
    loginUserSchema,
    logoutSchema
};