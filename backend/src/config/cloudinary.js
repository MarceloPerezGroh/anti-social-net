// Configuración de Cloudinary (almacenamiento de imágenes en la nube).
// Lee las credenciales del archivo .env y no deja arrancar el servidor si falta alguna.

const { v2: cloudinary } = require('cloudinary');

const required = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
    console.error(`Faltan variables en el archivo .env: ${missing.join(', ')}`);
    process.exit(1);
}

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
});

module.exports = { cloudinary };