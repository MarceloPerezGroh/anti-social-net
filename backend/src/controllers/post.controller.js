// Controladores de publicaciones. Manejan la lógica de negocio para las rutas relacionadas con las publicaciones.

const Post = require("../models/post");
const Comment = require("../models/comment");
const Tag = require("../models/tag");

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
// La categoría tiene que existir y ser de tipo "category" (no una etiqueta propia).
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
      userId: req.user._id,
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

// DELETE /posts/:id
// Borrado en cascada: primero se borran los comentarios del post y después el post.
const deletePost = async (req, res, next) => {
  try {
    await Comment.deleteMany({ postId: req.post._id });
    await req.post.deleteOne();
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { getPosts, getPostById, createPost, updatePost, deletePost };
