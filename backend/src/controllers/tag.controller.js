// Controlador de las etiquetas (tags) de los posts. Maneja las operaciones CRUD para las etiquetas.

const { Tag, Post } = require("../models");
const { setJsonCache, deleteCacheKey } = require("../services/cache.service");
const { TAGS_CACHE_KEY } = require("../constants/cache");

// GET /tags
const getTags = async (_req, res, next) => {
  try {
    const tags = await Tag.find();
    const responseTags = tags.map((tag) => tag.toJSON());
    const cacheConfig = res.locals.responseCache;

    if (cacheConfig) {
      await setJsonCache(cacheConfig.key, responseTags, cacheConfig.ttlSeconds);
    }

    return res.status(200).json(responseTags);
  } catch (error) {
    return next(error);
  }
};

// GET /tags/:id
const getTagById = (req, res) => {
  return res.status(200).json(req.tag);
};

// POST /tags
// Siempre crea una etiqueta propia ("custom"): las categorías solo salen del seed.
const createTag = async (req, res, next) => {
  try {
    const tag = await Tag.create({ name: req.body.name, type: "custom" });
    await deleteCacheKey(TAGS_CACHE_KEY);
    return res.status(201).json(tag);
  } catch (error) {
    return next(error);
  }
};

// PUT /tags/:id
const updateTag = async (req, res, next) => {
  try {
    if (req.tag.type === "category") {
      return res
        .status(403)
        .json({ message: "Las categorías no se pueden modificar." });
    }
    req.tag.name = req.body.name;
    await req.tag.save();
    await deleteCacheKey(TAGS_CACHE_KEY);
    return res.status(200).json(req.tag);
  } catch (error) {
    return next(error);
  }
};

// DELETE /tags/:id
// Borrado en cascada: primero se saca el tag de los posts y después se borra el tag.
// Sin transacciones, ese orden deja como peor caso "un tag sin posts",
// nunca "posts apuntando a un tag que ya no existe".
const deleteTag = async (req, res, next) => {
  try {
    if (req.tag.type === "category") {
      return res
        .status(403)
        .json({ message: "Las categorías no se pueden eliminar." });
    }
    await Post.updateMany(
      { tags: req.tag._id },
      { $pull: { tags: req.tag._id } }
    );
    await req.tag.deleteOne();
    await deleteCacheKey(TAGS_CACHE_KEY);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = { getTags, getTagById, createTag, updateTag, deleteTag };
