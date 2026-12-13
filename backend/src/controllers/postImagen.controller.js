// Controlador para manejar las imágenes de los posts.

const { uploadImage, removeImageFile } = require('../services/imageStorage.service')

// GET /posts/:postId/images
const getImagesByPost = async (req, res, next) => {
    try {
        return res.status(200).json(req.post.images);
    } catch (error) {
        return next(error);
    }
};

// POST /posts/:postId/images
// Sube la imagen a Cloudinary y guarda su URL y su publicId en el post.
const addImage = async (req, res, next) => {

    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Debe adjuntar una imagen válida.' });
        }

        const { url, publicId } = await uploadImage(req.file.buffer);

        req.post.images.push({ url, publicId })
        try {
            await req.post.save();
        } catch (error) {
            // Si no se pudo guardar en la base, se borra la imagen recién subida
            try {
                await removeImageFile({ url, publicId });
            } catch (cleanupError) {
                console.error('No se pudo eliminar la imagen subida:', cleanupError);
            }

            return next(error);
        }
        const newImage = req.post.images[req.post.images.length -1]
        return res.status(201).json(newImage);

    } catch (error) {
        return next(error);
    }
};

// DELETE /posts/:postId/images/:id
// Primero se saca la imagen de la base y después se borra el archivo.
const deleteImage = async (req, res, next) => {
    try {
        const { id: imageId } = req.params;
        const image = req.post.images.id(imageId);
        if (!image) {
            return res.status(404).json({ message: 'Imagen no encontrada.' });
        }

        const stored = { url: image.url, publicId: image.publicId };
        image.deleteOne();
        await req.post.save();

        try {
            await removeImageFile(stored);
        } catch (fileError) {
            console.error('No se pudo borrar el archivo de imagen:', fileError);
        }

        return res.status(204).send();

    } catch (error) {
        return next(error);
    }
};

module.exports = { getImagesByPost, addImage, deleteImage };