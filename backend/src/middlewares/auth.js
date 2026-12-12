// Autenticación y permisos.
// requireAuth: exige un token JWT válido ("Authorization: Bearer <token>") y deja
//              el id del usuario logueado en req.auth.userId.
// requireOwner: deja pasar solo si el recurso cargado pertenece al usuario logueado.

const jwt = require("jsonwebtoken");
const { User } = require("../models");

const requireAuth = async (req, res, next) => {
  const header = req.get("Authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Necesitás iniciar sesión." });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res
      .status(401)
      .json({ message: "Sesión inválida o vencida. Iniciá sesión de nuevo." });
  }

  try {
    // El usuario del token tiene que seguir existiendo (la cuenta pudo borrarse)
    const exists = await User.exists({ _id: payload.sub });
    if (!exists) {
      return res
        .status(401)
        .json({
          message: "Sesión inválida o vencida. Iniciá sesión de nuevo.",
        });
    }

    req.auth = { userId: String(payload.sub) };
    return next();
  } catch (error) {
    return next(error);
  }
};

// getOwnerId recibe req y devuelve el id del dueño del recurso ya cargado
// (por ejemplo: (req) => req.post.userId)
const requireOwner = (getOwnerId) => (req, res, next) => {
  if (String(getOwnerId(req)) !== req.auth.userId) {
    return res
      .status(403)
      .json({ message: "No tenés permiso para modificar este recurso." });
  }
  return next();
};

module.exports = { requireAuth, requireOwner };
