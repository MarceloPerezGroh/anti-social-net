// Controladores de comentarios. Manejan la lógica de negocio para las rutas relacionadas con los comentarios.

const { Comment } = require('../models');

// GET /posts/:postId/comments
// Solo devuelve los comentarios visibles: el filtro por fecha se hace en la consulta.
const getCommentsByPost = async (req, res, next) => {
    try {
        const comments = await Comment.find({
            postId: req.post._id,
            createdAt: { $gte: Comment.visibleSince() },
        }).sort({ createdAt: 1 });
        return res.status(200).json(comments);
    } catch (error) {
        return next(error);
    }
};

// GET /comments/:id
const getCommentById = (req, res) => {
    return res.status(200).json(req.comment);
};

// POST /posts/:postId/comments
const createComment = async (req, res, next) => {
    try {
        const comment = await Comment.create({
            text: req.body.text,
            userId: req.user._id,
            postId: req.post._id,
        });
        return res.status(201).json(comment);
    } catch (error) {
        return next(error);
    }
};

// PUT /comments/:id
const updateComment = async (req, res, next) => {
    try {
        req.comment.text = req.body.text;
        await req.comment.save();
        return res.status(200).json(req.comment);
    } catch (error) {
        return next(error);
    }
};

// DELETE /comments/:id
const deleteComment = async (req, res, next) => {
    try {
        await req.comment.deleteOne();
        return res.status(204).send();
    } catch (error) {
        return next(error);
    }
};

module.exports = { getCommentsByPost, getCommentById, createComment, updateComment, deleteComment };