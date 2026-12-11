// Rutas para manejar la relación entre posts y tags. Se definen las rutas para obtener los tags de un post, agregar un tag a un post y eliminar un tag de un post.

const { Router } = require('express');
const router = Router();
const controller = require('../controllers/postTag.controller');
const { Post, Tag } = require('../models');
const { validateSchema } = require('../middlewares/validateSchema');
const { loadByParam } = require('../middlewares/loadByParam');
const { postIdParams, postTagParams } = require('../schemas/params.schema');

router.get('/:postId/tags', validateSchema(postIdParams, 'params'), loadByParam(Post, 'postId'), controller.getTagsByPost);
router.post('/:postId/tags/:tagId', validateSchema(postTagParams, 'params'), loadByParam(Post, 'postId'), loadByParam(Tag, 'tagId'), controller.addTagToPost);
router.delete('/:postId/tags/:tagId', validateSchema(postTagParams, 'params'), loadByParam(Post, 'postId'), loadByParam(Tag, 'tagId'), controller.removeTagFromPost);

module.exports = router;