// Controlador de usuarios. Maneja las operaciones CRUD para los usuarios.

const { User, Post, Comment } = require("../models");

// Versión pública de un usuario: sin email (el email es privado)
const sinEmail = (usuario) => {
  const { email, ...publico } = usuario.toJSON();
  return publico;
};

// GET /users
const obtenerUsuarios = async (req, res, next) => {
  try {
    const usuarios = await User.find();
    return res.status(200).json(usuarios.map(sinEmail));
  } catch (error) {
    next(error);
  }
};

// GET /users/:id
const obtenerUsuarioPorId = (req, res) => {
  return res.status(200).json(sinEmail(req.user));
};

// POST /users
const crearUsuario = async (req, res, next) => {
  try {
    const { nickName, email, password } = req.body;

    const nuevoUsuario = await User.create({ nickName, email, password });
    return res.status(201).json({
      mensaje: "Usuario creado exitosamente.",
      usuario: nuevoUsuario,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /users/:id
const actualizarUsuario = async (req, res, next) => {
  try {
    req.user.nickName = req.body.nickName || req.user.nickName;
    req.user.email = req.body.email || req.user.email;

    if (req.body.password) {
      req.user.password = req.body.password;
    }

    await req.user.save();

    return res.status(200).json({
      mensaje: "Usuario actualizado exitosamente.",
      usuario: req.user,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /users/:id
// Borrado en cascada: se borran los posts del usuario, los comentarios de esos posts
// y los comentarios que el usuario hizo en posts de otros. Al final se borra el usuario.
const eliminarUsuario = async (req, res, next) => {
  try {
    const posts = await Post.find({ userId: req.user._id }).select("_id");
    const postIds = posts.map((post) => post._id);

    await Comment.deleteMany({
      $or: [{ userId: req.user._id }, { postId: { $in: postIds } }],
    });
    await Post.deleteMany({ userId: req.user._id });
    await req.user.deleteOne();
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  obtenerUsuarioPorId,
  eliminarUsuario,
  obtenerUsuarios,
  actualizarUsuario,
  crearUsuario,
};
