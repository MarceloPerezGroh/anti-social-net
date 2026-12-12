// Schema de validación para los posts

const Joi = require("joi");

// Mensajes de validación personalizados para los posts
const postValidationMessages = {
  "any.required": "El cuerpo de la solicitud es obligatorio",
  "object.base": "El cuerpo de la solicitud debe ser un objeto",
  "object.unknown": "El campo {#label} no está permitido",
};

// Definición de los campos del post
const description = Joi.string()
  .trim()
  .strict()
  .min(1)
  .max(255)
  .required()
  .messages({
    "any.required": "La descripción es obligatoria",
    "string.base": "La descripción debe ser texto",
    "string.empty": "La descripción no puede estar vacía",
    "string.min": "La descripción debe tener al menos {#limit} carácter",
    "string.max": "La descripción no puede tener más de {#limit} caracteres",
    "string.trim":
      "La descripción no debe tener espacios al inicio ni al final",
  });

// Definición del campo category como un ObjectId válido (id de un tag de tipo "category")
const category = Joi.string()
  .trim()
  .strict()
  .pattern(/^[0-9a-fA-F]{24}$/)
  .required()
  .messages({
    "any.required": "La categoría es obligatoria",
    "string.base": "La categoría debe ser texto",
    "string.empty": "La categoría no puede estar vacía",
    "string.pattern.base": "La categoría no es un ObjectId válido",
    "string.trim": "La categoría no debe tener espacios al inicio ni al final",
  });

// El autor del post sale del token, no del cuerpo de la solicitud
const createPostBody = Joi.object({
  description,
  category,
})
  .unknown(false)
  .required()
  .prefs({
    messages: postValidationMessages,
    errors: { wrap: { label: false } },
  });

// Definición del esquema de validación para actualizar posts
const updatePostBody = Joi.object({
  description,
})
  .unknown(false)
  .required()
  .prefs({
    messages: postValidationMessages,
    errors: { wrap: { label: false } },
  });

module.exports = { createPostBody, updatePostBody };
