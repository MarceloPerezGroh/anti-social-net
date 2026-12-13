// Middleware para manejar la subida de archivos con multer.
// El archivo se guarda en memoria (req.file.buffer) y el controlador lo sube a Cloudinary.

const multer = require('multer')

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB, igual que el límite del formulario

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => { // se fija que el archivo sea imagen
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const error = new Error('Solo se permiten archivos de imagen.');
      error.status = 400;
      cb(error, false);
    }
  }
});

module.exports = upload;