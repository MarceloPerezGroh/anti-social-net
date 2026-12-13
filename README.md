# Anti-Social Net

Red social full stack con registro e inicio de sesión reales, publicaciones con categorías y etiquetas propias, comentarios e imágenes en la nube. Está desplegada en producción.

**Demo:** https://anti-social-net-five.vercel.app
**API:** https://anti-social-net.onrender.com (documentación en `/api-docs`)

> El backend está en el plan gratuito de Render: si estuvo inactivo, el primer pedido puede tardar cerca de un minuto mientras el servidor se despierta.

## Capturas

| Inicio                               | Detalle de una publicación                      |
| ------------------------------------ | ----------------------------------------------- |
| ![Inicio](docs/screenshots/home.png) | ![Publicación](docs/screenshots/postimagen.png) |

| Crear publicación                                     | Inicio de sesión                     |
| ----------------------------------------------------- | ------------------------------------ |
| ![Crear publicación](docs/screenshots/createpost.png) | ![Login](docs/screenshots/login.png) |

## Cómo nació el proyecto

Este proyecto integra dos trabajos académicos de la Tecnicatura en Programación (UNAHUR), cada uno desarrollado en equipo:

| Trabajo      | Materia                               | Equipo                                        | Qué aportó                                                                                                                  |
| ------------ | ------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Backend**  | Estrategias de Persistencia           | Equipo de 5 personas (4 compañeros y yo)      | API REST en capas con Express, MongoDB y Mongoose, validación con Joi, caché opcional con Redis y documentación con Swagger |
| **Frontend** | Construcción de Interfaces de Usuario | Otro equipo de 5 personas (4 compañeros y yo) | Interfaz en React y TypeScript: pantallas, componentes y diseño                                                             |

El trabajo de Interfaces de Usuario traía su propio backend, pero era más simple y menos estructurado: ids numéricos, contraseñas sin hash e imágenes guardadas en disco. En lugar de dejar los dos proyectos separados, decidí **combinar lo mejor de cada uno**: el frontend y el diseño del segundo, sobre la arquitectura más sólida del primero.

Unirlos no fue solo conectarlos. Implicó adaptar toda la capa de datos del frontend a la nueva API y completar lo que a ambos les faltaba para ser una aplicación real.

### Lo que sumé en este proyecto

- **Integración completa** del frontend con el nuevo backend: servicios, tipos, hooks y componentes adaptados a ids de MongoDB.
- **Autenticación real:** contraseñas con bcrypt, sesión con JWT y cierre automático de sesión al vencer el token.
- **Permisos por dueño** en el backend: el autor sale siempre del token y solo el dueño puede borrar o modificar lo suyo.
- **Rediseño del sistema de etiquetas:** 14 categorías fijas y etiquetas propias creadas por los usuarios.
- **Borrado en cascada** de publicaciones, comentarios e imágenes, con botones de eliminar en la interfaz.
- **Imágenes en Cloudinary** en lugar de disco local, con límites de tamaño y optimización automática.
- **Seguridad:** límite de intentos de login y de registros por IP, CORS restringido por entorno, emails privados en la API pública.
- **Despliegue completo en producción:** frontend en Vercel, backend en Render, base de datos en MongoDB Atlas con entorno de producción separado e imágenes en Cloudinary.

## Qué hace la aplicación

- Registro e inicio de sesión con sesión persistente.
- Publicaciones con una categoría obligatoria, hasta 5 etiquetas propias e imágenes.
- Comentarios en cada publicación.
- Filtros por categoría y perfiles de usuario.
- Comentarios antiguos ocultos pasado un tiempo configurable (no se borran).
- Eliminación de publicaciones, comentarios y cuenta, solo por su dueño.

## Stack

| Capa             | Tecnologías                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| Frontend         | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, axios, react-hook-form + zod, Base UI, sonner |
| Backend          | Node.js, Express 5, Mongoose, Joi, Multer, bcryptjs, jsonwebtoken, express-rate-limit, Swagger UI       |
| Datos e imágenes | MongoDB Atlas, Cloudinary, Redis (opcional, caché de etiquetas)                                         |
| Despliegue       | Vercel, Render, MongoDB Atlas, Cloudinary                                                               |

## Estructura

```
anti-social-net/
├── docs/
│   ├── diseno-backend.md
│   └── screenshots/
├── backend/
│   ├── docs/swagger.yaml
│   └── src/
│       ├── config/        # base de datos, Redis, Cloudinary, uploads
│       ├── controllers/
│       ├── middlewares/   # autenticación, validación, multer, errores
│       ├── models/
│       ├── routes/
│       ├── schemas/       # validación con Joi
│       ├── services/      # imágenes y caché
│       └── seed/          # categorías iniciales
└── frontend/
    └── src/
        ├── components/
        ├── context/       # sesión (AuthContext)
        ├── hooks/
        ├── pages/
        ├── services/      # cliente de la API
        └── types/
```

## Correrlo en local

Requisitos: Node.js 20.19 o superior, una base en MongoDB Atlas y una cuenta gratuita de Cloudinary.

### Backend

```bash
cd backend
npm install
```

Creá `backend/.env`:

```env
DATABASE_URL=mongodb+srv://USUARIO:CONTRASEÑA@TU-CLUSTER.mongodb.net/anti-social?retryWrites=true&w=majority
JWT_SECRET=una_clave_larga_y_aleatoria
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
# Opcionales
COMMENTS_MAX_AGE_MONTHS=6
CORS_ORIGINS=http://localhost:5173
# REDIS_URL=redis://localhost:6379
```

El `JWT_SECRET` se puede generar con `openssl rand -hex 48`. Después, cargá las 14 categorías y levantá el servidor:

```bash
node src/seed/categories.js
npm run dev
```

La API queda en http://localhost:3000 y su documentación en http://localhost:3000/api-docs.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

La app queda en http://localhost:5173. Para apuntar a otra API, definí `VITE_API_URL` en `frontend/.env`.

## Despliegue

| Servicio              | Configuración                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Render** (backend)  | Root Directory `backend`, build `npm install`, start `npm start`. Variables: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_*`, `CORS_ORIGINS` (URL del frontend). |
| **Vercel** (frontend) | Root Directory `frontend`, framework Vite. Variable: `VITE_API_URL` (URL del backend). `vercel.json` redirige todas las rutas a `index.html`.                                   |
| **MongoDB Atlas**     | Base de producción separada de la de desarrollo, con un usuario propio que solo accede a ella.                                                                                  |

El backend expone `GET /health` para chequeos de estado.

## Documentación técnica

El diseño de la base de datos (qué se embebe y qué se referencia, integridad referencial, borrados en cascada), la autenticación y la seguridad están explicados en [docs/diseno-backend.md](docs/diseno-backend.md).

## Autor

**Marcelo Perez Groh** · [GitHub](https://github.com/MarceloPerezGroh) · [Portfolio](https://marceloperezgroh.vercel.app)
