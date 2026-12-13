// Rutas de autenticación.

const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const { login } = require("../controllers/auth.controller");
const { validateSchema } = require("../middlewares/validateSchema");
const { loginBody } = require("../schemas/auth.schema");

const router = Router();

// Máximo 10 intentos fallidos por IP cada 15 minutos (los logins correctos no cuentan)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message: "Demasiados intentos de inicio de sesión. Probá de nuevo en unos minutos.",
  },
});

router.post("/login", loginLimiter, validateSchema(loginBody), login);

module.exports = router;