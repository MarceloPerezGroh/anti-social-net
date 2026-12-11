// Configuración de la conexión a la base de datos MongoDB usando Mongoose.
// Asegurar de tener la variable de entorno DATABASE_URL configurada con la URL de conexión a tu base de datos MongoDB.

const mongoose = require('mongoose');

const connectToDatabase = async () => {
    const uri = process.env.DATABASE_URL;

    if (!uri) {
        throw new Error("Falta configurar la variable DATABASE_URL");
    }

    await mongoose.connect(uri);
    console.log("Conexión establecida con MongoDB");
}

async function disconnectDatabase() {
    await mongoose.disconnect();
}

module.exports = {
    connectToDatabase,
    disconnectDatabase
};