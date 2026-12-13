# Diseño del backend

API REST en capas (rutas, controladores, modelos, esquemas de validación, middlewares y servicios) sobre Express y MongoDB. La base nació como trabajo práctico de _Estrategias de Persistencia_ (UNAHUR), desarrollado en equipo, y en este proyecto se la extendió con autenticación, permisos, imágenes en la nube y despliegue en producción.

La documentación interactiva de los endpoints está en `/api-docs` (Swagger). Los endpoints protegidos esperan el header `Authorization: Bearer <token>`.

## Modelo de datos

La base tiene cuatro colecciones. Las imágenes no tienen colección propia: viven dentro de cada publicación.

| Colección  | Campos                                                                           | Relaciones                                                                                                        |
| ---------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `users`    | `nickName` (único), `email` (único), `password` (hash bcrypt, nunca se devuelve) | n/a                                                                                                               |
| `posts`    | `description`, `images` (embebidas: `url`, `publicId`)                           | `userId` → `users`; `category` → `tags` (tipo `category`); `tags` → lista de referencias a `tags` (tipo `custom`) |
| `comments` | `text`                                                                           | `postId` → `posts`; `userId` → `users`                                                                            |
| `tags`     | `name` (único), `type` (`category` o `custom`)                                   | n/a                                                                                                               |

Todas las colecciones guardan además `createdAt` y `updatedAt`.

### Decisiones de modelado: embebido o referenciado

**Imágenes de un post: embebidas.**
Las imágenes son parte del post: no existen sin él, son pocas y siempre se leen junto con la publicación. Al embeberlas, el post completo se obtiene con una sola consulta y, al borrarlo, sus imágenes se van con él. Cada imagen tiene su propio `id` para poder quitarla de forma individual y guarda el `publicId` que Cloudinary necesita para eliminar el archivo.

**Comentarios: referenciados, en su propia colección.**
Un post puede acumular una cantidad ilimitada de comentarios. Embebidos, el documento del post crecería sin límite (MongoDB admite hasta 16 MB por documento) y cada lectura traería también los que ya no se muestran. En una colección aparte se filtran por fecha directamente en la consulta y se editan o borran sin tocar el post. La colección tiene un índice por `postId` y `createdAt` para que ese filtro sea rápido.

**Etiquetas: referenciadas, con dos tipos.**
Cada post guarda los `_id` de sus etiquetas en vez de una tabla intermedia. Las etiquetas viven en su propia colección porque se comparten entre muchos posts: el nombre está escrito en un solo lugar. El campo `type` distingue las **14 categorías fijas** (cargadas con un seed, una sola por post y obligatoria) de las **etiquetas propias** que crean los usuarios al publicar.

**Autor de un post o de un comentario: referenciado.**
Se guarda el `userId`. El usuario es una entidad independiente con datos que pueden cambiar; copiarlos dentro de cada post obligaría a actualizarlos en todos lados.

### Integridad referencial

MongoDB no controla que las referencias apunten a algo que existe, así que lo hace la aplicación:

- El autor de un post o comentario sale siempre del token. El middleware de autenticación verifica que el usuario siga existiendo y, al comentar, se verifica que el post exista (`404` si no).
- Al crear un post, la categoría debe existir y ser de tipo `category`.
- Un `id` con formato inválido se rechaza con `400` antes de consultar la base.
- `nickName`, `email` y el nombre de la etiqueta tienen índice único. Un valor repetido responde `409`.

### Qué pasa al borrar

| Se borra      | Efecto                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Un post       | Se borran sus comentarios y sus imágenes (en Cloudinary, sin que un fallo ahí frene el borrado). Las etiquetas no se borran. |
| Un usuario    | Se borran sus posts, los comentarios de esos posts y los comentarios que hizo en posts de otros.                             |
| Una imagen    | Se quita del post y se elimina el archivo.                                                                                   |
| Un comentario | Solo se borra ese comentario.                                                                                                |
| Una etiqueta  | La API no permite borrar ni renombrar etiquetas: son compartidas y no tienen dueño.                                          |

Los borrados en cascada se hacen en varios pasos y sin transacciones. El orden está elegido para que, si un paso falla a mitad de camino, nunca queden documentos apuntando a algo que ya no existe: primero se borra lo que depende y al final el documento principal.

### Comentarios visibles

Los comentarios con más de `COMMENTS_MAX_AGE_MONTHS` meses de antigüedad no se muestran al consultar un post ni al listar sus comentarios. Si un comentario es visible no se guarda en la base: se calcula a partir de su fecha de creación. Un comentario viejo no se borra, y se puede consultar por su id, donde figura con `visible: false`.

## Autenticación y permisos

- **Registro y login:** las contraseñas se guardan con bcrypt. `POST /auth/login` devuelve un token JWT (HS256) firmado con `JWT_SECRET`, con vencimiento configurable.
- **`requireAuth`:** valida el token y comprueba que el usuario siga existiendo.
- **`requireOwner`:** devuelve `403` si el recurso pertenece a otro usuario.

| Acción                                               | Quién puede        |
| ---------------------------------------------------- | ------------------ |
| Ver publicaciones, comentarios, etiquetas y usuarios | Cualquiera         |
| Crear publicación, comentario o etiqueta             | Usuario con sesión |
| Borrar una publicación, subir o quitar sus imágenes  | Su autor           |
| Borrar un comentario                                 | Su autor           |
| Modificar o borrar una cuenta                        | La propia cuenta   |

Los emails no se devuelven en las consultas públicas de usuarios.

## Imágenes

Se reciben como archivo (`multipart/form-data`) en memoria, con límite de 5 MB y solo tipos de imagen. Se suben a Cloudinary en la carpeta `anti-social`, limitadas a 1600 px y con optimización automática de formato y calidad. Si el guardado en la base falla después de subir el archivo, la imagen se elimina para no dejar archivos huérfanos.

## Caché con Redis

El listado de etiquetas (`GET /tags`) se guarda en Redis durante una hora, porque se consulta seguido y casi no cambia. Al crear una etiqueta, la caché se invalida. Redis es opcional: si no está configurado, la API funciona igual contra MongoDB.

## Seguridad

- Límite de intentos: 10 logins fallidos cada 15 minutos y 20 registros por hora, por IP.
- CORS restringido a los orígenes definidos en `CORS_ORIGINS`.
- `trust proxy` configurado para obtener la IP real detrás del proxy de Render.
- Validación de todos los cuerpos y parámetros con Joi.
- El servidor no arranca si falta `JWT_SECRET`.

## Créditos

El backend base fue desarrollado en equipo para la materia _Estrategias de Persistencia_ (UNAHUR) por:

- Perez Groh, Marcelo
- Borstner, Elea
- Costantini Marquez, Tiziano
- Ibañez, Franco
- Iribarren, Guido
