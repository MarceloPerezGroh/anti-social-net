// Schema de validación para los tags

const Joi = require('joi')

// Mensajes de validación personalizados para los tags
const tagValidationMessages = {
    'any.required': 'El nombre es obligatorio',
    'object.base': 'El cuerpo de la solicitud debe ser un objeto',
    'object.unknown': 'El campo {#label} no está permitido',
    'string.base': 'El nombre debe ser texto',
    'string.empty': 'El nombre no puede estar vacío',
    'string.min': 'El nombre debe tener al menos {#limit} caracteres',
    'string.max': 'El nombre no puede tener más de {#limit} caracteres',
    'string.trim': 'El nombre no debe tener espacios al inicio ni al final'
}

// Definición del esquema de validación para los tags
const tagBody = Joi.object({
    name: Joi.string()
        .trim()
        .strict()
        .min(2)
        .max(50)
        .required()
}).unknown(false)
    .required()
    .prefs({
        messages: tagValidationMessages,
        errors: { wrap: { label: false } }
    })

module.exports = { tagBody }
