// Rutas para manejar las imágenes de los posts. Se definen las rutas para obtener, agregar y eliminar imágenes asociadas a un post.

const { Router } = require('express');
const router = Router();
const controller = require('../controllers/postImagen.controller');
const { Post } = require('../models');
const { validateSchema } = require('../middlewares/validateSchema');
const { loadByParam } = require('../middlewares/loadByParam');
const upload = require('../middlewares/multer')
const { postIdParams, postImageParams } = require('../schemas/params.schema');

router.get('/:postId/images', validateSchema(postIdParams, 'params'), loadByParam(Post, 'postId'), controller.getImagesByPost);
router.post('/:postId/images', validateSchema(postIdParams, 'params'), loadByParam(Post, 'postId'), upload.single('image'), controller.addImage);
router.delete('/:postId/images/:id', validateSchema(postImageParams, 'params'), loadByParam(Post, 'postId'), controller.deleteImage);

module.exports = router;