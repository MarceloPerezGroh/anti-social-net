// Rutas para manejar las imágenes de los posts. Se definen las rutas para obtener, agregar y eliminar imágenes asociadas a un post.

const { Router } = require("express");
const router = Router();
const controller = require("../controllers/postImagen.controller");
const { Post } = require("../models");
const { validateSchema } = require("../middlewares/validateSchema");
const { loadByParam } = require("../middlewares/loadByParam");
const { requireAuth, requireOwner } = require("../middlewares/auth");
const upload = require("../middlewares/multer");
const { postIdParams, postImageParams } = require("../schemas/params.schema");

const ownsPost = requireOwner((req) => req.post.userId);

router.get(
  "/:postId/images",
  validateSchema(postIdParams, "params"),
  loadByParam(Post, "postId"),
  controller.getImagesByPost
);
// Auth y permisos van ANTES de multer: así no se guarda ningún archivo si no corresponde
router.post(
  "/:postId/images",
  requireAuth,
  validateSchema(postIdParams, "params"),
  loadByParam(Post, "postId"),
  ownsPost,
  upload.single("image"),
  controller.addImage
);
router.delete(
  "/:postId/images/:id",
  requireAuth,
  validateSchema(postImageParams, "params"),
  loadByParam(Post, "postId"),
  ownsPost,
  controller.deleteImage
);

module.exports = router;
