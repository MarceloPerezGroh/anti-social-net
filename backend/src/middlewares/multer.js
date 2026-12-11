// Middleware para manejar la subida de archivos con multer.

const multer = require('multer')
const { uploadsDir } = require('../config/uploads');
const path = require('path')

const storage = multer.diskStorage({  //crea la instancia y configura almacenamiento
    destination : (_req, _file, cb) =>{
        cb(null, uploadsDir)
    },
    filename : (_req, file, cb) =>{
        cb(null, Date.now() + path.extname(file.originalname))
    }
})

const upload = multer({ // se fuja que el archivo sea imagen
  storage: storage,
  fileFilter: (_req, file, cb) => {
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