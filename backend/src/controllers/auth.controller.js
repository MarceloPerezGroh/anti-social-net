// Controlador de autenticación: login con nickName + contraseña.

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

const BCRYPT_REGEX = /^\$2[aby]\$\d{2}\$/;

// Hash falso: se compara igual cuando el usuario no existe, para que la
// respuesta tarde parecido y no se pueda averiguar qué usuarios existen.
const DUMMY_HASH = bcrypt.hashSync("contraseña-que-no-existe", 10);

// POST /auth/login
const login = async (req, res, next) => {
  try {
    const nickName = String(req.body.nickName).trim();
    const { password } = req.body;

    const user = await User.findOne({ nickName });

    let valid = false;
    if (!user) {
      await bcrypt.compare(password, DUMMY_HASH);
    } else if (BCRYPT_REGEX.test(user.password)) {
      valid = await bcrypt.compare(password, user.password);
    } else {
      // Usuario creado antes del hasheo: la contraseña está en texto plano.
      // Si coincide, se guarda hasheada para siempre (updateOne evita el hook de save).
      valid = user.password === password;
      if (valid) {
        const hash = await bcrypt.hash(password, 10);
        await User.updateOne({ _id: user._id }, { $set: { password: hash } });
      }
    }

    if (!valid) {
      return res
        .status(401)
        .json({ message: "Usuario o contraseña incorrectos." });
    }

    const token = jwt.sign({}, process.env.JWT_SECRET, {
      subject: user.id,
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      algorithm: "HS256",
    });

    return res.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
};

module.exports = { login };
