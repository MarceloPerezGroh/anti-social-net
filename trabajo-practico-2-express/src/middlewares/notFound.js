// Middleware para manejar rutas no encontradas

const notFound = (_req, res) => {
    res.status(404).json({
        message: 'Ruta no encontrada'
    })
}

module.exports = { notFound }