// Schema de validación para los comentarios

const Joi = require("joi");

// Mensajes de validación personalizados para los comentarios
const commentValidationMessages = {
  "any.required": "El cuerpo de la solicitud es obligatorio",
  "object.base": "El cuerpo de la solicitud debe ser un objeto",
  "object.unknown": "El campo {#label} no está permitido",
};

// Definición de los campos del comentario
const text = Joi.string().trim().strict().min(1).max(2000).required().messages({
  "any.required": "El contenido del comentario es obligatorio",
  "string.base": "El contenido del comentario debe ser texto",
  "string.empty": "El contenido del comentario no puede estar vacío",
  "string.min":
    "El contenido del comentario debe tener al menos {#limit} carácter",
  "string.max":
    "El contenido del comentario no puede tener más de {#limit} caracteres",
  "string.trim":
    "El contenido del comentario no debe tener espacios al inicio ni al final",
});

// El autor del comentario sale del token, no del cuerpo de la solicitud
const createCommentBody = Joi.object({
  text,
})
  .unknown(false)
  .required()
  .prefs({
    messages: commentValidationMessages,
    errors: { wrap: { label: false } },
  });

// Definición del esquema de validación para actualizar comentarios
const updateCommentBody = Joi.object({
  text,
})
  .unknown(false)
  .required()
  .prefs({
    messages: commentValidationMessages,
    errors: { wrap: { label: false } },
  });

module.exports = { createCommentBody, updateCommentBody };
