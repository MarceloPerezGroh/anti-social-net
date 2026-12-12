// Middleware de autenticación: exige un token JWT válido en el header
// "Authorization: Bearer <token>". Deja el id del usuario logueado en req.auth.userId.

const jwt = require("jsonwebtoken");

const requireAuth = (req, res, next) => {
  const header = req.get("Authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Necesitás iniciar sesión." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    req.auth = { userId: payload.sub };
    return next();
  } catch {
    return res
      .status(401)
      .json({ message: "Sesión inválida o vencida. Iniciá sesión de nuevo." });
  }
};

module.exports = { requireAuth };
