// Maneja dónde viven las imágenes:
// - Las nuevas se guardan en Cloudinary (tienen publicId).
// - Las viejas, de antes de Cloudinary, están en la carpeta uploads/ del servidor.

const fs = require('fs');
const path = require('path');
const { cloudinary } = require('../config/cloudinary');
const { uploadsDir } = require('../config/uploads');

const CLOUDINARY_FOLDER = 'anti-social';

// Sube un archivo (Buffer) a Cloudinary. Devuelve { url, publicId }.
const uploadImage = (buffer) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: CLOUDINARY_FOLDER,
                resource_type: 'image',
                // Evita guardar imágenes gigantes: se limita a 1600 px de lado
                transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
            },
            (error, result) => {
                if (error) return reject(error);
                resolve({
                    // f_auto,q_auto: Cloudinary entrega el formato y la calidad más livianos para cada navegador
                    url: result.secure_url.replace('/upload/', '/upload/f_auto,q_auto/'),
                    publicId: result.public_id,
                });
            }
        );
        stream.end(buffer);
    });

// Borra una imagen a partir de { url, publicId }.
const removeImageFile = async ({ url, publicId }) => {
    // Imagen en Cloudinary
    if (publicId) {
        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: 'image',
            invalidate: true,
        });
        if (result.result !== 'ok' && result.result !== 'not found') {
            throw new Error(`Cloudinary no pudo borrar la imagen (${result.result}).`);
        }
        return;
    }

    // Imagen vieja guardada en uploads/
    const filename = url?.split('/uploads/')[1];
    if (!filename) return;

    // path.basename evita salirse de la carpeta uploads
    const filePath = path.join(uploadsDir, path.basename(filename));
    try {
        await fs.promises.unlink(filePath);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
};

module.exports = { uploadImage, removeImageFile };