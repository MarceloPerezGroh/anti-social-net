// Middleware para validar los datos de entrada según un esquema definido con Joi

const validateSchema = (schema, source = 'body') => {
    return (req, res, next) => {
        const { error } = schema.validate(req[source], {
            abortEarly: false,
            allowUnknown: false
        })

        if (error) {
            return res.status(400).json({
                message: 'Datos inválidos',
                details: error.details.map(detail => ({
                    message: detail.message,
                    field: detail.path.join('.')
                }))
            })
        }

        next()
    }
}

module.exports = { validateSchema }