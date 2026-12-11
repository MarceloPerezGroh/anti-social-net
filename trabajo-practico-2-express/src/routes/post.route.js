// Rutas para  manejar los posts. Se definen las rutas para obtener, crear, actualizar y eliminar posts.

const { Router } = require('express');
const router = Router();
const controller = require('../controllers/post.controller');
const Post = require('../models/post');
const User = require('../models/user');
const { validateSchema } = require('../middlewares/validateSchema');
const { loadByParam } = require('../middlewares/loadByParam');
const { loadByBody } = require('../middlewares/loadByBody');
const { idParams } = require('../schemas/params.schema');
const { createPostBody, updatePostBody } = require('../schemas/post.schema');

router.get('/', controller.getPosts);
router.get('/:id', validateSchema(idParams, 'params'), loadByParam(Post, 'id', 'id'), controller.getPostById);
router.post('/', validateSchema(createPostBody), loadByBody(User, 'userId'), controller.createPost);
router.put('/:id', validateSchema(idParams, 'params'), validateSchema(updatePostBody), loadByParam(Post, 'id', 'id'), controller.updatePost);
router.delete('/:id', validateSchema(idParams, 'params'), loadByParam(Post, 'id', 'id'), controller.deletePost);

module.exports = router;