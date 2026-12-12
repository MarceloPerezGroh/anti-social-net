// Controlador para manejar las imágenes de los posts.

const fs = require("fs");
const { removeImageFile } = require("../services/imageStorage.service");

// GET /posts/:postId/images
const getImagesByPost = async (req, res, next) => {
  try {
    return res.status(200).json(req.post.images);
  } catch (error) {
    return next(error);
  }
};

// POST /posts/:postId/images
const addImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Debe adjuntar una imagen válida." });
    }
    const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    req.post.images.push({ url });
    try {
      await req.post.save();
    } catch (error) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (cleanupError) {
        if (cleanupError.code !== "ENOENT") {
          console.error(
            "No se pudo eliminar el archivo cargado:",
            cleanupError
          );
        }
      }

      return next(error);
    }
    const newImage = req.post.images[req.post.images.length - 1];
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
      return res.status(404).json({ message: "Imagen no encontrada." });
    }

    const url = image.url;
    image.deleteOne();
    await req.post.save();

    try {
      await removeImageFile(url);
    } catch (fileError) {
      console.error("No se pudo borrar el archivo de imagen:", fileError);
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = { getImagesByPost, addImage, deleteImage };
