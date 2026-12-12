// Rutas para manejar la relación entre posts y tags. Se definen las rutas para obtener los tags de un post, agregar un tag a un post y eliminar un tag de un post.

const { Router } = require("express");
const router = Router();
const controller = require("../controllers/postTag.controller");
const { Post, Tag } = require("../models");
const { validateSchema } = require("../middlewares/validateSchema");
const { loadByParam } = require("../middlewares/loadByParam");
const { requireAuth, requireOwner } = require("../middlewares/auth");
const { postIdParams, postTagParams } = require("../schemas/params.schema");

const ownsPost = requireOwner((req) => req.post.userId);

router.get(
  "/:postId/tags",
  validateSchema(postIdParams, "params"),
  loadByParam(Post, "postId"),
  controller.getTagsByPost
);
router.post(
  "/:postId/tags/:tagId",
  requireAuth,
  validateSchema(postTagParams, "params"),
  loadByParam(Post, "postId"),
  loadByParam(Tag, "tagId"),
  ownsPost,
  controller.addTagToPost
);
router.delete(
  "/:postId/tags/:tagId",
  requireAuth,
  validateSchema(postTagParams, "params"),
  loadByParam(Post, "postId"),
  loadByParam(Tag, "tagId"),
  ownsPost,
  controller.removeTagFromPost
);

module.exports = router;
