// Cargar variables de entorno desde el archivo .env
require("dotenv").config({ path: __dirname + "/../.env" });

// Sin secreto no se pueden firmar tokens: mejor no arrancar
if (!process.env.JWT_SECRET) {
  console.error("Falta la variable JWT_SECRET en el archivo .env");
  process.exit(1);
}

// Importar dependencias y módulos necesarios
const express = require("express");
const cors = require("cors");
const { connectToDatabase, disconnectDatabase } = require("./config/database");
const { connectToRedis, disconnectRedis } = require("./config/redis");

const swaggerUi = require("swagger-ui-express");
const yaml = require("js-yaml");
const fs = require("fs");
const path = require("path");
const swaggerDocument = yaml.load(
  fs.readFileSync(path.join(__dirname, "../docs/swagger.yaml"), "utf8")
);

// Importar rutas y middlewares
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/post.route");
const commentRoutes = require("./routes/comment.route");
const tagRoutes = require("./routes/tag.route");
const postImagenRoutes = require("./routes/postImagen.route");
const postTagRoutes = require("./routes/postTag.route");
const authRoutes = require("./routes/auth.route");

// Importar middlewares de manejo de errores y rutas no encontradas
const { errorHandler } = require("./middlewares/errorHandler");
const { notFound } = require("./middlewares/notFound");
const { uploadsDir } = require("./config/uploads");

// Crear una instancia de la aplicación Express
const app = express();

// Detrás del proxy de Render: así Express ve la IP y el protocolo reales del cliente
app.set("trust proxy", 1);

// Middleware para parsear el cuerpo de las solicitudes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Orígenes permitidos por CORS. En producción se define CORS_ORIGINS con la URL
// del frontend (varias separadas por coma). Sin variable, solo se permite el entorno local.
const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));

// Chequeo de salud (para Render o para un servicio que lo mantenga despierto)
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Configuración de Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get("/", (_req, res) => {
  res.redirect("/api-docs");
});

// Rutas de la API
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/posts", postRoutes);
app.use("/", commentRoutes);
app.use("/tags", tagRoutes);
app.use("/posts", postImagenRoutes);
app.use("/posts", postTagRoutes);

// Carpeta de uploads: solo sirve las imágenes viejas, de antes de Cloudinary
fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir));

// Middleware para manejar errores y rutas no encontradas
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 3000;
let httpServer;

// Función para iniciar el servidor y conectarse a la base de datos
async function startServer() {
  try {
    await connectToDatabase();
    connectToRedis();

    httpServer = app.listen(port, () => {
      console.log(`Servidor corriendo en el puerto ${port}`);
    });
  } catch (error) {
    console.error("No se pudo iniciar la aplicación:", error);
    process.exit(1);
  }
}

// Función para cerrar el servidor y desconectarse de la base de datos
async function shutdown(signal) {
  console.log(`Recibida ${signal}; cerrando la aplicación`);

  let shutdownFailed = false;

  try {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }
  } catch (error) {
    console.error("Error al cerrar el servidor HTTP:", error);
    shutdownFailed = true;
  }

  try {
    await disconnectRedis();
  } catch (error) {
    console.error("Error al cerrar Redis:", error);
    shutdownFailed = true;
  }

  try {
    await disconnectDatabase();
    console.log("Conexión con MongoDB cerrada");
  } catch (error) {
    console.error("Error al cerrar MongoDB:", error);
    shutdownFailed = true;
  }

  if (shutdownFailed) {
    process.exitCode = 1;
  }
}

// Manejo de señales de terminación
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

startServer();
