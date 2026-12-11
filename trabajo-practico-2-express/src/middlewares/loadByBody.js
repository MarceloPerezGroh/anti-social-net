// Busca un documento por su _id en el body de la request y lo agrega a la request para que pueda ser usado en el siguiente middleware o controlador.

const { modelLabels } = require('../constants/modelLabels')

const loadByBody = (model, bodyField) => {
    return async (req, res, next) => {
        const value = req.body?.[bodyField]
        if (value === undefined || value === null) {
            return res.status(400).json({
                message: `El campo ${bodyField} es obligatorio`
            })
        }

        try {
            const instance = await model.findById(value)
            if (!instance) {
                const modelLabel = modelLabels[model.modelName] ?? model.modelName
                return res.status(404).json({
                    message: `${modelLabel} con _id = ${value} no encontrado`
                })
            }

            req[model.modelName.toLowerCase()] = instance
            return next()
        } catch (error) {
            return next(error)
        }
    }
}

module.exports = { loadByBody }