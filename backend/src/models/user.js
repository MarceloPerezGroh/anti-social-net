// Modelo de usuario.

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { jsonOptions } = require("./schemaOptions");

// Schema para el modelo de User.
const userSchema = new mongoose.Schema(
  {
    nickName: {
      type: String,
      required: [true, "El nickname es obligatorio"],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "La contraseña es obligatorio"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      ...jsonOptions,
      transform(_doc, ret) {
        delete ret._id;
        delete ret.password;
      },
    },
  }
);

// La contraseña se guarda SIEMPRE hasheada: al crear un usuario
// o cuando se cambia la contraseña desde un save().
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

const User = mongoose.model("User", userSchema);

module.exports = User;
