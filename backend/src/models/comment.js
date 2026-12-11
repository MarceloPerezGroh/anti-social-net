// Modelo de comentarios.

const mongoose = require('mongoose');
const { jsonOptions } = require('./schemaOptions');

const DEFAULT_MAX_AGE_MONTHS = 6;

// Devuelve la fecha límite para que un comentario sea visible. Los comentarios más antiguos que esta fecha no se muestran en la API.
// Los meses salen de COMMENTS_MAX_AGE_MONTHS; si falta o no es un número positivo, se usa el valor por defecto.
function visibleSince() {
  const raw = process.env.COMMENTS_MAX_AGE_MONTHS;
  const months = raw === undefined || raw.trim() === '' ? NaN : Number(raw);
  const maxAgeMonths = Number.isFinite(months) && months > 0 ? months : DEFAULT_MAX_AGE_MONTHS;

  const limit = new Date();
  limit.setMonth(limit.getMonth() - maxAgeMonths);
  return limit;
}

// Schema de comentarios.
const commentSchema = new mongoose.Schema(
    {
      text: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 2000,
      },
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true,
      },
    },
    { timestamps: true, toJSON: jsonOptions }
);

// Índice para listar los comentarios de un post filtrando y ordenando por fecha.
commentSchema.index({ postId: 1, createdAt: 1 });

// "visible" no se guarda en la base: se calcula a partir de la fecha de creación.
commentSchema.virtual('visible').get(function () {
  return this.createdAt >= visibleSince();
});

commentSchema.statics.visibleSince = visibleSince;

module.exports = mongoose.model('Comment', commentSchema);