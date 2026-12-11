// Middleware para cargar una instancia de un modelo basado en un parámetro de la ruta.
// Por defecto busca por _id y deja el documento en req (por ejemplo req.post).
// Si no existe responde 404; si el id tiene formato inválido, Mongoose lanza un CastError
// y el errorHandler lo convierte en un 400.

const { modelLabels } = require('../constants/modelLabels')

const loadByParam = (model, param, field = '_id') => {
    return async (req, res, next) => {
        const value = req.params[param]
        if (!value) {
            return res.status(400).json({
                message: `El parámetro ${param} es requerido`
            })
        }

        try {
            const isId = field === '_id' || field === 'id'
            const instance = isId
                ? await model.findById(value)
                : await model.findOne({ [field]: value })

            if (!instance) {
                const modelLabel = modelLabels[model.modelName] ?? model.modelName
                return res.status(404).json({
                    message: `${modelLabel} con ${field} = ${value} no encontrado`
                })
            }

            req[model.modelName.toLowerCase()] = instance
            return next()
        } catch (error) {
            return next(error)
        }
    }
}

module.exports = { loadByParam }