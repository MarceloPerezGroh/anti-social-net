// Schema de validación para los usuarios

const Joi = require('joi')

// Mensajes de validación personalizados para los usuarios
const userValidationMessages = {
    'any.required': 'El campo {#label} es obligatorio',
    'object.base': '{#label} debe ser un objeto',
    'object.unknown': 'El campo {#label} no está permitido',
    'string.base': '{#label} debe ser texto',
    'string.empty': '{#label} no puede estar vacío',
    'string.min': '{#label} debe tener al menos {#limit} caracteres',
    'string.max': '{#label} no puede tener más de {#limit} caracteres',
    'string.pattern.base': '{#label} tiene un formato inválido',
    'string.email': '{#label} debe ser un correo electrónico válido',
    'string.trim': '{#label} no debe tener espacios al inicio ni al final'
}


// Definición de los esquemas de validación para crear y actualizar usuarios
const createUserBody = Joi.object({
    nickName: Joi.string()
        .trim()
        .strict()
        .min(3)
        .max(30)
        .pattern(/^[\p{L}\p{N}_.-]+$/u)
        .required(),
    email: Joi.string()
        .trim()
        .strict()
        .email()
        .max(254)
        .required(),
    password: Joi.string()
        .strict()
        .min(8)
        .max(128)
        .required()
}).unknown(false)
    .required()
    .prefs({ 
        messages: userValidationMessages,
        errors: { wrap: { label: false } }
    })

// Definición del esquema de validación para actualizar usuarios
const updateUserBody = Joi.object({
    nickName: Joi.string()
        .trim()
        .strict()
        .min(3)
        .max(30)
        .pattern(/^[\p{L}\p{N}_.-]+$/u)
        .required(),
    email: Joi.string()
        .trim()
        .strict()
        .email()
        .max(254),
    password: Joi.string()
        .strict()
        .min(8)
        .max(128)
}).min(1)
    .unknown(false)
    .required()
    .prefs({ 
        messages: userValidationMessages,
        errors: { wrap: { label: false } }
    })
    

module.exports = { createUserBody, updateUserBody }
