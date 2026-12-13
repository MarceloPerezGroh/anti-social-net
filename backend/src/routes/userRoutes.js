// Rutas para manejar los usuarios. Se definen las rutas para obtener, crear, actualizar y eliminar usuarios.

const { Router } = require("express");
const rateLimit = require("express-rate-limit");
const {
  obtenerUsuarios,
  crearUsuario,
  obtenerUsuarioPorId,
  actualizarUsuario,
  eliminarUsuario,
} = require("../controllers/userController");
const { validateSchema } = require("../middlewares/validateSchema");
const { loadByParam } = require("../middlewares/loadByParam");
const { requireAuth, requireOwner } = require("../middlewares/auth");
const { User } = require("../models");
const { createUserBody, updateUserBody } = require("../schemas/user.schema");
const { idParams } = require("../schemas/params.schema");

const router = Router();

// Cada usuario solo puede modificar o borrar su propia cuenta
const isSelf = requireOwner((req) => req.user._id);

// Máximo 20 registros por IP por hora
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    message:
      "Demasiados registros desde esta conexión. Probá de nuevo más tarde.",
  },
});

router.get("/", obtenerUsuarios);
router.post("/", registerLimiter, validateSchema(createUserBody), crearUsuario);
router.get(
  "/:id",
  validateSchema(idParams, "params"),
  loadByParam(User, "id", "id"),
  obtenerUsuarioPorId
);
router.put(
  "/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  validateSchema(updateUserBody),
  loadByParam(User, "id", "id"),
  isSelf,
  actualizarUsuario
);
router.delete(
  "/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  loadByParam(User, "id", "id"),
  isSelf,
  eliminarUsuario
);

module.exports = router;
