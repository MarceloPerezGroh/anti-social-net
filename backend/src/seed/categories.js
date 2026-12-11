// Carga las categorías fijas en la base. Se puede correr las veces que haga falta:
// si la categoría ya existe, no la duplica.
// Uso (desde trabajo-practico-2-express/): node src/seed/categories.js

require("dotenv").config({ path: __dirname + "/../../.env" });

const { connectToDatabase, disconnectDatabase } = require("../config/database");
const { Tag } = require("../models");

const CATEGORIES = [
  "Deportes",
  "Música",
  "Tecnología",
  "Noticias",
  "Entretenimiento",
  "Gaming",
  "Cine y TV",
  "Humor",
  "Comida",
  "Viajes",
  "Moda",
  "Arte",
  "Educación",
  "Salud",
];

async function seed() {
  await connectToDatabase();

  for (const name of CATEGORIES) {
    await Tag.updateOne(
      { name },
      { $set: { type: "category" } },
      { upsert: true }
    );
    console.log(`Categoría lista: ${name}`);
  }

  await disconnectDatabase();
  console.log("Seed de categorías terminado.");
}

seed().catch((error) => {
  console.error("Error al cargar las categorías:", error);
  process.exit(1);
});
