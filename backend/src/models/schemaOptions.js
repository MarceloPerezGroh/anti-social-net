// Opciones de esquema para la serialización JSON.
// Se comparten entre los modelos para mantener el contrato del TP1:
// se devuelve "id" (no "_id") y no se expone "__v".

const jsonOptions = {
    virtuals: true,
    versionKey: false,
    transform(_doc, ret) {
        delete ret._id;
    },
};

module.exports = { jsonOptions };