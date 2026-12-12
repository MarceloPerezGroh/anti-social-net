// Rutas para  manejar los posts. Se definen las rutas para obtener, crear, actualizar y eliminar posts.

const { Router } = require("express");
const router = Router();
const controller = require("../controllers/post.controller");
const Post = require("../models/post");
const { validateSchema } = require("../middlewares/validateSchema");
const { loadByParam } = require("../middlewares/loadByParam");
const { requireAuth, requireOwner } = require("../middlewares/auth");
const { idParams } = require("../schemas/params.schema");
const { createPostBody, updatePostBody } = require("../schemas/post.schema");

const ownsPost = requireOwner((req) => req.post.userId);

router.get("/", controller.getPosts);
router.get(
  "/:id",
  validateSchema(idParams, "params"),
  loadByParam(Post, "id", "id"),
  controller.getPostById
);
router.post(
  "/",
  requireAuth,
  validateSchema(createPostBody),
  controller.createPost
);
router.put(
  "/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  validateSchema(updatePostBody),
  loadByParam(Post, "id", "id"),
  ownsPost,
  controller.updatePost
);
router.delete(
  "/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  loadByParam(Post, "id", "id"),
  ownsPost,
  controller.deletePost
);

module.exports = router;
