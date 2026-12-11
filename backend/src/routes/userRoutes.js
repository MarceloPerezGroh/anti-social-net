// Rutas para manejar los usuarios. Se definen las rutas para obtener, crear, actualizar y eliminar usuarios.

const {Router} = require('express')
const {
    obtenerUsuarios,
    crearUsuario,
    obtenerUsuarioPorId,
    actualizarUsuario,
    eliminarUsuario
} = require('../controllers/userController')
const { validateSchema } = require('../middlewares/validateSchema')
const { loadByParam } = require('../middlewares/loadByParam')
const { User } = require('../models')
const { createUserBody, updateUserBody } = require('../schemas/user.schema')
const { idParams } = require('../schemas/params.schema')

const router = Router()

router.get('/', obtenerUsuarios)
router.post('/', validateSchema(createUserBody), crearUsuario)
router.get('/:id', validateSchema(idParams, 'params'), loadByParam(User, 'id', 'id'), obtenerUsuarioPorId)
router.put('/:id', validateSchema(idParams, 'params'), validateSchema(updateUserBody), loadByParam(User, 'id', 'id'), actualizarUsuario)
router.delete('/:id', validateSchema(idParams, 'params'), loadByParam(User, 'id', 'id'), eliminarUsuario)

module.exports = router