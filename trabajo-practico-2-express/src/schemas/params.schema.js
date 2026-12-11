// Schema de validación para los parámetros de las rutas

const Joi = require('joi')

// Definición de un esquema para validar ObjectId de MongoDB
const objectId = Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .messages({
        'string.pattern.base': '{#label} debe ser un id válido (24 caracteres hexadecimales)',
        'string.base': '{#label} debe ser texto',
        'any.required': '{#label} es obligatorio'
    })

// Definición de esquemas para validar parámetros de rutas que contienen ids
const idParams = Joi.object({
    id: objectId.required()
}).unknown(false)
    .required()
    .prefs({
        errors: { wrap: { label: false } }
    })

// Definición de esquemas para validar parámetros de rutas que contienen postId
const postIdParams = Joi.object({
    postId: objectId.required()
}).unknown(false)
    .required()
    .prefs({
        errors: { wrap: { label: false } }
    })

// Definición de esquemas para validar parámetros de rutas que contienen postId e id de imagen
const postImageParams = Joi.object({
    postId: objectId.required(),
    id: objectId.required()
}).unknown(false)
    .required()
    .prefs({
        errors: { wrap: { label: false } }
    })

// Definición de esquemas para validar parámetros de rutas que contienen postId y tagId
const postTagParams = Joi.object({
    postId: objectId.required(),
    tagId: objectId.required()
}).unknown(false)
    .required()
    .prefs({
        errors: { wrap: { label: false } }
    })

module.exports = { idParams, postIdParams, postImageParams, postTagParams, objectId }