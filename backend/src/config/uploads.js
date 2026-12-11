// Configuración del directorio de uploads para la aplicación.
// Asegurar de tener la variable de entorno UPLOADS_DIR configurada con la ruta deseada para almacenar los archivos subidos.

const path = require('path');

const projectRoot = path.resolve(__dirname, '../..');
const configuredDir = process.env.UPLOADS_DIR || 'uploads';

const uploadsDir = path.isAbsolute(configuredDir)
  ? path.normalize(configuredDir)
  : path.resolve(projectRoot, configuredDir);

module.exports = { uploadsDir };