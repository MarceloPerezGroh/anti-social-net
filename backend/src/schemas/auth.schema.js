// Schema de validación para el login

const Joi = require("joi");

const loginBody = Joi.object({
  nickName: Joi.string().trim().min(1).max(100).required().messages({
    "any.required": "El usuario es obligatorio",
    "string.base": "El usuario debe ser texto",
    "string.empty": "El usuario no puede estar vacío",
  }),
  password: Joi.string().min(1).max(200).required().messages({
    "any.required": "La contraseña es obligatoria",
    "string.base": "La contraseña debe ser texto",
    "string.empty": "La contraseña no puede estar vacía",
  }),
})
  .unknown(false)
  .required()
  .prefs({
    messages: {
      "any.required": "El cuerpo de la solicitud es obligatorio",
      "object.base": "El cuerpo de la solicitud debe ser un objeto",
      "object.unknown": "El campo {#label} no está permitido",
    },
    errors: { wrap: { label: false } },
  });

module.exports = { loginBody };
