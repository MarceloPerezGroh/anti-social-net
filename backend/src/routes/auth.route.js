// Rutas de autenticación.

const { Router } = require("express");
const { login } = require("../controllers/auth.controller");
const { validateSchema } = require("../middlewares/validateSchema");
const { loginBody } = require("../schemas/auth.schema");

const router = Router();

router.post("/login", validateSchema(loginBody), login);

module.exports = router;
