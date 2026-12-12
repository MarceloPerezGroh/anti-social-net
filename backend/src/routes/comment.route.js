// Rutas para manejar los comentarios de los posts. Se definen las rutas para obtener, crear, actualizar y eliminar comentarios.

const { Router } = require("express");
const router = Router();
const controller = require("../controllers/comment.controller");
const { Comment, Post } = require("../models");
const { validateSchema } = require("../middlewares/validateSchema");
const { loadByParam } = require("../middlewares/loadByParam");
const { requireAuth, requireOwner } = require("../middlewares/auth");
const { idParams, postIdParams } = require("../schemas/params.schema");
const {
  createCommentBody,
  updateCommentBody,
} = require("../schemas/comment.schema");

const ownsComment = requireOwner((req) => req.comment.userId);

router.get(
  "/posts/:postId/comments",
  validateSchema(postIdParams, "params"),
  loadByParam(Post, "postId"),
  controller.getCommentsByPost
);
router.post(
  "/posts/:postId/comments",
  requireAuth,
  validateSchema(postIdParams, "params"),
  validateSchema(createCommentBody),
  loadByParam(Post, "postId"),
  controller.createComment
);
router.get(
  "/comments/:id",
  validateSchema(idParams, "params"),
  loadByParam(Comment, "id"),
  controller.getCommentById
);
router.put(
  "/comments/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  validateSchema(updateCommentBody),
  loadByParam(Comment, "id"),
  ownsComment,
  controller.updateComment
);
router.delete(
  "/comments/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  loadByParam(Comment, "id"),
  ownsComment,
  controller.deleteComment
);

module.exports = router;
