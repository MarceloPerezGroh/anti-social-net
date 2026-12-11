// Modelo de usuario.

const mongoose = require('mongoose');
const { jsonOptions } = require('./schemaOptions');

// Schema para el modelo de User.
const userSchema = new mongoose.Schema({
  nickName: {
    type: String,
    required: [true, 'El nickname es obligatorio'],
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatorio']
  }
}, {
  timestamps: true,
  versionKey: false,
  toJSON: {
    ...jsonOptions,
    transform(_doc, ret) {
      delete ret._id;
      delete ret.password;
    },
  },
});

const User = mongoose.model('User', userSchema);

module.exports = User;