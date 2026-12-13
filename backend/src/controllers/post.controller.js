// Controladores de publicaciones. Manejan la lógica de negocio para las rutas relacionadas con las publicaciones.

const Post = require("../models/post");
const Comment = require("../models/comment");
const Tag = require("../models/tag");
const { removeImageFile } = require("../services/imageStorage.service");

// GET /posts
const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find();
    return res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
};

// GET /posts/:id
// Devuelve el post con su categoría, sus tags y solo los comentarios visibles (creados después de la fecha límite).
const getPostById = async (req, res, next) => {
  try {
    await req.post.populate(["tags", "category"]);
    const comments = await Comment.find({
      postId: req.post._id,
      createdAt: { $gte: Comment.visibleSince() },
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      ...req.post.toJSON(),
      comments,
    });
  } catch (error) {
    next(error);
  }
};

// POST /posts
// El autor es el usuario del token. La categoría tiene que existir y ser de tipo "category".
const createPost = async (req, res, next) => {
  try {
    const { description, category } = req.body;

    const categoryTag = await Tag.findOne({ _id: category, type: "category" });
    if (!categoryTag) {
      return res
        .status(400)
        .json({ message: "La categoría indicada no existe." });
    }

    const post = await Post.create({
      description,
      userId: req.auth.userId,
      category: categoryTag._id,
    });

    return res.status(201).json(post);
  } catch (error) {
    next(error);
  }
};

// PUT /posts/:id
const updatePost = async (req, res, next) => {
  try {
    req.post.description = req.body.description;
    await req.post.save();
    return res.status(200).json(req.post);
  } catch (error) {
    next(error);
  }
};

// POST /posts/:id/like
// Funciona como interruptor: si el usuario del token ya dio me gusta lo saca, y si no, lo agrega.
// $addToSet y $pull son atómicos: dos pedidos a la vez nunca dejan un like duplicado.
const toggleLike = async (req, res, next) => {
  try {
    const userId = req.auth.userId;
    const alreadyLiked = req.post.likes.some((id) => id.equals(userId));

    const update = alreadyLiked
      ? { $pull: { likes: userId } }
      : { $addToSet: { likes: userId } };

    const post = await Post.findByIdAndUpdate(req.post._id, update, {
      new: true,
    });

    return res.status(200).json({
      liked: !alreadyLiked,
      likesCount: post.likes.length,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /posts/:id
// Borrado en cascada, en este orden:
// 1) comentarios del post, 2) el post (con sus imágenes embebidas), 3) los archivos de las imágenes.
// Los archivos van al final: si algo falla, queda un archivo huérfano (inofensivo)
// y nunca un post apuntando a imágenes que ya no existen.
const deletePost = async (req, res, next) => {
  try {
    const images = req.post.images.map((image) => ({
      url: image.url,
      publicId: image.publicId,
    }));

    await Comment.deleteMany({ postId: req.post._id });
    await req.post.deleteOne();

    const results = await Promise.allSettled(
      images.map((image) => removeImageFile(image))
    );
    results.forEach((result) => {
      if (result.status === "rejected") {
        console.error("No se pudo borrar un archivo de imagen:", result.reason);
      }
    });

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  toggleLike,
  deletePost,
};
