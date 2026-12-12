// Rutas para manejar los tags. Se definen las rutas para obtener, crear, actualizar y eliminar tags.

const { Router } = require("express");
const router = Router();
const controller = require("../controllers/tag.controller");
const { Tag } = require("../models");
const { cacheResponse } = require("../middlewares/cacheResponse");
const { validateSchema } = require("../middlewares/validateSchema");
const { loadByParam } = require("../middlewares/loadByParam");
const { requireAuth } = require("../middlewares/auth");
const { idParams } = require("../schemas/params.schema");
const { tagBody } = require("../schemas/tag.schema");
const {
  TAGS_CACHE_KEY,
  TAGS_CACHE_TTL_SECONDS,
} = require("../constants/cache");

router.get(
  "/",
  cacheResponse({
    key: TAGS_CACHE_KEY,
    ttlSeconds: TAGS_CACHE_TTL_SECONDS,
    isValid: Array.isArray,
  }),
  controller.getTags
);
router.get(
  "/:id",
  validateSchema(idParams, "params"),
  loadByParam(Tag, "id", "id"),
  controller.getTagById
);
router.post("/", requireAuth, validateSchema(tagBody), controller.createTag);
router.put(
  "/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  validateSchema(tagBody),
  loadByParam(Tag, "id", "id"),
  controller.updateTag
);
router.delete(
  "/:id",
  requireAuth,
  validateSchema(idParams, "params"),
  loadByParam(Tag, "id", "id"),
  controller.deleteTag
);

module.exports = router;
