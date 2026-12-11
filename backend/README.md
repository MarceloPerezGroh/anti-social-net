# UnaHur Anti-Social Net - Backend API
Backend de la red social <b> "UnaHur Anti-Social Net"</b>, desarrollado para la materia Estrategias de Persistencia.

Es la segunda etapa del proyecto: la misma API del TP1, con la persistencia migrada de una base relacional (Sequelize) a MongoDB (Mongoose).

## Requisitos previos
```
- Git 
- Node.js (v20.19.0 o superior; requerido por Mongoose 9)
- Npm
- Docker
```

## Instalación y configuración

### Clonar el repositorio

```bash
    git clone https://gitea.unahur.edu.ar/Estrategia-de-persistencia-C2-2026/trabajo-practico-2-express.git 
    cd trabajo-practico-2-express
```

### Instalar dependencias
```bash
    npm install
```

### Configurar variables de entorno
Crear el archivo local `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

En la consola de Windows (cmd) el comando equivalente es `copy .env.example .env`.

| Variable | Para qué sirve | Valor por defecto |
|---|---|---|
| `PORT` | Puerto en el que escucha la API. | `3000` |
| `COMMENTS_MAX_AGE_MONTHS` | Antigüedad máxima, en meses, para que un comentario se muestre. | `6` |
| `DATABASE_URL` | Cadena de conexión a MongoDB. | `mongodb://localhost:27017/unahur` |
| `DB_PORT` | Puerto de la PC en el que Docker publica MongoDB. | `27017` |
| `UPLOADS_DIR` | Carpeta donde se guardan las imágenes subidas. | `uploads` |
| `REDIS_URL` | Conexión a Redis para la caché. Si se deja vacía, la API funciona igual, sin caché. | `redis://127.0.0.1:6379` |
| `REDIS_PORT` | Puerto de la PC en el que Docker publica Redis. | `6379` |
| `REDIS_INSIGHT_PORT` | Puerto de la PC en el que Docker publica Redis Insight. | `5540` |

Para MongoDB local, mantener `DATABASE_URL` y `DB_PORT` en el mismo puerto (por defecto, `27017`). Si se cambia el puerto publicado por Docker, actualizar también el puerto de `DATABASE_URL`.

Para usar otra instancia de MongoDB (por ejemplo MongoDB Atlas), alcanza con reemplazar `DATABASE_URL` por la cadena de conexión de ese servicio. No hace falta modificar el código.

### Levantar la base de datos con Docker

```bash
    docker compose up -d
```

Este comando levanta tres contenedores: MongoDB, Redis y Redis Insight (una interfaz web para ver el contenido de Redis, disponible en [http://localhost:5540](http://localhost:5540)).

### Levantar el server en modo desarrollo

```bash
    npm run dev
```

## Modelo de datos

La base tiene cuatro colecciones. Las imágenes no tienen colección propia: viven dentro de cada publicación.

| Colección | Campos | Relaciones |
|---|---|---|
| `users` | `nickName` (único), `email` (único), `password` | — |
| `posts` | `description`, `images` (embebidas: `url`), `tags` | `userId` referencia a `users`; `tags` es una lista de referencias a `tags` |
| `comments` | `text` | `postId` referencia a `posts`; `userId` referencia a `users` |
| `tags` | `name` (único) | — |

Todas las colecciones guardan además `createdAt` y `updatedAt`.

### Decisiones de modelado: embebido o referenciado

**Imágenes de un post (`Post_Images`): embebidas.**
Las imágenes son parte del post: no existen sin él, son pocas y siempre se leen junto con la publicación. Al embeberlas, el post completo se obtiene con una sola consulta, y al borrar el post sus imágenes se van con él sin ningún paso adicional. Por eso la entidad `Post_Images` del dominio no es una colección aparte, sino el arreglo `images` dentro de cada documento de `posts`. Cada imagen tiene su propio `id` para poder quitarla de forma individual.

**Comentarios: referenciados, en su propia colección.**
Un post puede acumular una cantidad ilimitada de comentarios. Si estuvieran embebidos, el documento del post crecería sin límite (MongoDB admite hasta 16 MB por documento) y cada lectura del post traería todos los comentarios, incluso los que ya no se muestran. En una colección aparte se pueden filtrar por fecha directamente en la consulta, y cada comentario se edita o se borra sin tocar el post. Para que ese filtrado sea rápido, la colección tiene un índice por `postId` y `createdAt`.

**Post y Tag (muchos a muchos): lista de referencias dentro del post.**
En el modelo relacional esta relación necesitaba una tabla intermedia. Acá cada post guarda en `tags` los `_id` de sus etiquetas. Las etiquetas quedan en su propia colección porque se comparten entre muchos posts: así el nombre está escrito en un solo lugar y renombrar una etiqueta es modificar un único documento. La lista se guarda del lado del post porque un post tiene pocas etiquetas, mientras que una etiqueta puede estar en miles de posts.

**Autor de un post o de un comentario: referenciado.**
Posts y comentarios guardan el `userId` de su autor. El usuario es una entidad independiente, con datos que pueden cambiar; si se copiaran dentro de cada post habría que actualizarlos en todos lados.

### Integridad referencial

MongoDB no controla que las referencias apunten a algo que existe, así que lo hace la aplicación:

- Antes de crear un post o un comentario, un middleware verifica que el usuario exista, y en el caso del comentario también el post. Si no existen, la API responde `404`.
- Para asociar una etiqueta a un post se verifica que existan los dos. Agregar una etiqueta que el post ya tiene responde `409`, y quitar una que no tiene responde `404`.
- Un `id` con formato inválido se rechaza con `400` antes de consultar la base.
- `nickName`, `email` y el nombre de la etiqueta tienen índice único. Un valor repetido responde `409`.

### Qué pasa al borrar

| Se borra | Efecto |
|---|---|
| Un post | Se borran sus comentarios. Sus imágenes se van con él porque están embebidas. Las etiquetas no se borran: siguen disponibles para otros posts. |
| Un usuario | Se borran sus posts, los comentarios de esos posts y los comentarios que el usuario hizo en posts de otros. |
| Una etiqueta | Se quita de todos los posts que la tenían. Los posts no se borran. |
| Una imagen | Se quita del post y se borra el archivo de la carpeta de uploads. |
| Un comentario | Solo se borra ese comentario. |

Los borrados en cascada se hacen en varios pasos y sin transacciones. El orden está elegido para que, si un paso falla a mitad de camino, nunca queden documentos apuntando a algo que ya no existe: primero se borra o se desvincula lo que depende, y al final el documento principal.

### Comentarios visibles

Los comentarios con más de `COMMENTS_MAX_AGE_MONTHS` meses de antigüedad no se muestran al consultar un post (`GET /posts/:id`) ni al listar sus comentarios (`GET /posts/:postId/comments`). Si un comentario es visible o no, no se guarda en la base: se calcula a partir de su fecha de creación. El filtro se aplica en la consulta, y cada comentario expone además un campo calculado `visible`.

Un comentario viejo no se borra: se puede seguir consultando por su id (`GET /comments/:id`), donde figura con `visible: false`.

Para comprobarlo se puede modificar a mano la fecha `createdAt` de un comentario (por ejemplo con MongoDB Compass) y volver a consultar el post.

## Cambios respecto del TP1

La API mantiene las mismas rutas, los mismos cuerpos y el mismo formato de respuestas que en el TP1, con estas diferencias:

- **Formato de los ids.** Antes eran números enteros (`1`, `2`, ...). Ahora son los identificadores de MongoDB: textos de 24 caracteres hexadecimales, por ejemplo `6650f1c2a3b4c5d6e7f80912`. Las respuestas siguen usando el campo `id`.
- **Imágenes como archivo.** `POST /posts/:postId/images` ya no recibe un JSON con la `url`: recibe el archivo de la imagen (`multipart/form-data`, campo `image`). El servidor lo guarda en la carpeta de uploads y devuelve la `url` desde la que se puede ver.
- **Endpoints agregados.** `PUT /users/:id` y `GET /comments/:id`, que faltaban en el TP1.
- **Detalle de un post.** `GET /posts/:id` ahora devuelve el post junto con sus imágenes, sus etiquetas y sus comentarios visibles.

## Bonus implementados

### Subida de imágenes al servidor
Las imágenes de un post se suben como archivo y se guardan en la carpeta indicada en `UPLOADS_DIR`. El servidor las publica en `/uploads/<nombre-del-archivo>`. Solo se aceptan archivos de imagen; cualquier otro tipo responde `400`.

### Caché con Redis
El listado de etiquetas (`GET /tags`) se guarda en Redis. Las etiquetas son parte de la información de los posts que se consulta seguido y casi no cambia, así que la mayoría de las lecturas se resuelven sin ir a MongoDB.

- La primera consulta lee de MongoDB y guarda el resultado en Redis durante una hora.
- Las siguientes consultas responden directamente desde Redis.
- Al crear, modificar o borrar una etiqueta, la caché se borra, de modo que nunca se devuelve una lista desactualizada.
- Redis es opcional: si no está disponible, la API sigue funcionando contra MongoDB.

Para ver la caché en funcionamiento, abrir Redis Insight en [http://localhost:5540](http://localhost:5540) y observar la clave `tags` después de consultar `GET /tags`.

## Ejecución de las pruebas
La colección de Postman se encuentra en la carpeta `tests`. Cubre todos los endpoints de la API, con sus casos de éxito y de error.

### Pasos para importar y correr la colección en Postman:

1. Levantar la base de datos y el servidor.
2. Abrir Postman y hacer click en el botón Import.
3. Seleccionar el archivo `collection.json` de la carpeta `tests`.
4. Hacer click derecho sobre la colección, elegir **Run collection** y luego **Run**.

La colección se corre completa y en orden, de arriba hacia abajo: cada carpeta usa los ids que guardaron las anteriores. Los datos de prueba se crean con nombres únicos y se borran al terminar.

La dirección del servidor está en la variable `baseUrl` de la colección, con el valor `http://localhost:3000`. Si el servidor corre en otro puerto, cambiarla desde la pestaña Variables de la colección.

## Documentación
Una vez levantado el servidor, la documentación interactiva de la API estará disponible ingresando en:

[http://localhost:3000/api-docs](http://localhost:3000/api-docs)


## Construido con 
* [Express](https://expressjs.com/) - Framework web para Node.js.
* [npm](https://www.npmjs.com/) - Manejador de dependencias.
* [MongoDB](https://www.mongodb.com/es) - Base de datos NoSQL.
* [Mongoose](https://mongoosejs.com/) - Biblioteca ODM para modelado de datos con MongoDB.
* [Redis](https://redis.io/) - Caché en memoria.
* [Docker](https://www.docker.com/) - Para la organización en contenedores.
* [Swagger](https://swagger.io/) - Para la documentación interactiva de la API.
* [Joi](https://joi.dev/api/18.x.x) - Middleware para la validación de datos.
* [Multer](https://github.com/expressjs/multer) - Middleware para la subida de archivos.
* [Postman](https://www.postman.com/) - Para las pruebas y desarrollo de endpoints.

## Autores

* Borstner, Elea
* Costantini Marquez, Tiziano
* Ibañez, Franco 
* Iribarren, Guido
* Perez Groh, Marcelo
