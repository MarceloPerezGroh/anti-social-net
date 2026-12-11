// Manejador de errores para la aplicación Express. Intercepta errores y devuelve respuestas HTTP apropiadas con mensajes de error claros.

const mongoose = require('mongoose');
const multer = require('multer');

function errorHandler(err, _req, res, next) {

    // Si los encabezados ya se han enviado, delega el manejo del error al siguiente middleware
    if (res.headersSent) {
        return next(err);
    }

    // Manejo de errores de análisis de JSON mal formado
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            message: 'El cuerpo de la solicitud está mal formado',
        });
    }

    // Manejo de errores de Multer (subida de archivos)
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: `Error al subir el archivo: ${err.message}`,
        });
    }

    // Manejo de errores propios marcados con status 400 (por ejemplo, un archivo que no es imagen)
    if (err.status === 400) {
        return res.status(400).json({ message: err.message });
    }

    // Manejo de errores de Mongoose: un id con formato inválido (CastError) -> 400
    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({
            message: `El valor "${err.value}" no es válido para el campo ${err.path}`,
        });
    }

    // Manejo de errores de validación de Mongoose
    if (err instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({
            message: 'Datos inválidos',
            details: Object.values(err.errors).map((e) => ({
                message: e.message,
                field: e.path,
            })),
        });
    }

    // Manejo de errores de clave duplicada (código 11000 de MongoDB: se violó un índice único) -> 409
    if (err.code === 11000) {
        const fields = Object.keys(err.keyValue ?? {});
        return res.status(409).json({
            message: 'Ya existe un registro con ese valor',
            ...(fields.length > 0 && { fields }),
        });
    }

    console.error(err);
    return res.status(500).json({
        message: 'Error interno del servidor',
    });
}

module.exports = { errorHandler };