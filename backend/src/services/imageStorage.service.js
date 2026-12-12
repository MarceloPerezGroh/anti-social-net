// Maneja dónde viven físicamente las imágenes.
// HOY: carpeta uploads/ del servidor.
// Al desplegar con Cloudinary, SOLO hay que cambiar esta función
// (llamar a cloudinary.uploader.destroy con el public_id de la imagen).

const fs = require("fs");
const path = require("path");
const { uploadsDir } = require("../config/uploads");

const removeImageFile = async (url) => {
  const filename = url?.split("/uploads/")[1];
  // Si la URL no apunta a uploads/ no hay nada que borrar acá
  if (!filename) return;

  // path.basename evita salirse de la carpeta uploads
  const filePath = path.join(uploadsDir, path.basename(filename));
  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

module.exports = { removeImageFile };
