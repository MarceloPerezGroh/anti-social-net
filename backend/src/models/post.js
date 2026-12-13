// Modelo de Post.

const mongoose = require('mongoose');

const jsonOptions = {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
};

// Schema para las imágenes de los posts.
// publicId es el identificador en Cloudinary; las imágenes viejas (guardadas en disco) no lo tienen.
const postImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 500 },
    publicId: { type: String, default: null, trim: true },
  },
  { timestamps: true, toJSON: jsonOptions }
);

// Schema para los posts
const postSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 255 },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Una sola categoría fija. No es "required" acá para no romper los posts viejos;
    // la obligatoriedad se exige al crear (schema Joi + controlador).
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Tag', default: null },
    images: { type: [postImageSchema], default: [] },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }],
    // Usuarios que dieron me gusta. Los posts viejos, sin este campo, se leen como lista vacía.
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true, toJSON: jsonOptions }
);

module.exports = mongoose.model('Post', postSchema);