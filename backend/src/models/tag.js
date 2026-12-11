// Modelo de Tags.

const mongoose = require("mongoose");
const { jsonOptions } = require("./schemaOptions");

// Tipos de tag: "category" son las categorías fijas (se cargan con el seed)
// y "custom" son las etiquetas que crean los usuarios.
const TAG_TYPES = ["category", "custom"];

// Schema para el modelo de Tag.
const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    type: {
      type: String,
      enum: TAG_TYPES,
      default: "custom",
    },
  },
  { timestamps: true, toJSON: jsonOptions }
);

module.exports = mongoose.model("Tag", tagSchema);
