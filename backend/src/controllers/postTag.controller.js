// Controlador para manejar la relación entre posts y tags. Permite obtener los tags de un post, agregar un tag a un post y eliminar un tag de un post.

const { Post } = require('../models');

// GET /posts/:postId/tags
const getTagsByPost = async (req, res, next) => {
    try {
        await req.post.populate('tags');
        return res.status(200).json(req.post.tags);
    } catch (error) {
        return next(error);
    }
};

// POST /posts/:postId/tags/:tagId
// La condición `tags: { $ne: tagId }` junto con $addToSet hace todo en una sola operación atómica:
// si el post ya tenía el tag, no coincide ningún documento y modifiedCount queda en 0 (409).
const addTagToPost = async (req, res, next) => {
    try {
        const result = await Post.updateOne(
            { _id: req.post._id, tags: { $ne: req.tag._id } },
            { $addToSet: { tags: req.tag._id } }
        );
        if (result.modifiedCount === 0) {
            return res.status(409).json({ message: 'El post ya tiene ese tag.' });
        }
        const post = await Post.findById(req.post._id).populate('tags');
        return res.status(201).json(post.tags);
    } catch (error) {
        return next(error);
    }
};

// DELETE /posts/:postId/tags/:tagId
// Misma idea: si el post no tenía el tag, modifiedCount queda en 0 (404).
const removeTagFromPost = async (req, res, next) => {
    try {
        const result = await Post.updateOne(
            { _id: req.post._id, tags: req.tag._id },
            { $pull: { tags: req.tag._id } }
        );
        if (result.modifiedCount === 0) {
            return res.status(404).json({ message: 'El post no tiene ese tag.' });
        }
        return res.status(204).send();
    } catch (error) {
        return next(error);
    }
};

module.exports = { getTagsByPost, addTagToPost, removeTagFromPost };