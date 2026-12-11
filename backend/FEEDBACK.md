# Feedback del Trabajo Práctico 2

**Equipo:** express — `trabajo-practico-2-express`

## Integrantes

| Usuario / email de Git | Alumno | Commits | Líneas (+/-) | % aporte |
|---|---|---|---|---|
| `Tiziano` / `TIZIANO COSTANTINI MARQUEZ` <costantinitiziano05@gmail.com> | COSTANTINI MARQUEZ, Tiziano | 15 (29,4 %) | 11913 (81,5 %) | **55,5 %** |
| `Franco Nahuel Ibanez` / `FRANCO NAHUEL IBAÑEZ` <fran.nahuel14@gmail.com> | IBAÑEZ, Franco Nahuel | 16 (31,4 %) | 471 (3,2 %) | **17,3 %** |
| `GUIDO` / `GUIDO IRIBARREN` <guidoirib@gmail.com> | IRIBARREN, Guido | 7 (13,7 %) | 1658 (11,3 %) | **12,5 %** |
| `MarcePerezGroh` <marcelo_tijs@outlook.com> / `MARCELO ALEJANDRO PEREZ GROH` <marcelo.perezgroh@estudiantes…> | PEREZ GROH, Marcelo Alejandro | 7 (13,7 %) | 200 (1,4 %) | **7,6 %** |
| `Elea Borstner` <eleabrenda.borstner@estudiantes…> / `ELEA BORSTNER` <eleborstner@gmail.com> | BORSTNER, Elea | 6 (11,8 %) | 369 (2,5 %) | **7,1 %** |

**Cómo se calculó:** el % de aporte pondera 50 % la proporción de commits (incluidos los merges de Pull Requests) y 50 % la proporción de líneas agregadas + eliminadas, en la rama `main`. No se cuentan `package-lock.json`, las imágenes ni el commit inicial de la cátedra. En total son 51 commits.

- ✅ **Los cinco integrantes** tienen commits. Algunos usan emails distintos a los de la lista del curso; los asignamos por nombre.
- ℹ️ Las líneas de Tiziano están muy infladas por archivos grandes: la colección de pruebas (unas 5900 líneas), el Swagger y el commit `Copia del TP1`. **Por cantidad de commits el reparto es bastante parejo** (Franco 16, Tiziano 15, el resto entre 6 y 7).
- 👏 Se nota que se repartieron las tareas por área: conexión a Mongo, uploads y Redis; Post; User; imágenes y README; Comment, Tag, colección y Swagger. ¡Muy bien!

---

## Resumen General

¡Muy buen trabajo, equipo! 🎉 El núcleo de la API funciona muy bien. El modelado documental está bien elegido y el README lo justifica con mucha claridad: imágenes embebidas, comentarios en su propia colección, tags como lista de referencias y una tabla de "qué pasa al borrar". La regla de los X meses se resuelve **filtrando en la consulta** con un índice compuesto, y la integridad referencial se controla con middlewares genéricos.

Las validaciones con Joi y el manejo de errores siguen siendo de lo mejor del curso, y la colección de pruebas es **la más completa que recibimos**: 158 requests con más de 100 casos de error, que corren enteros con Newman sin fallas. Corrigieron además los errores funcionales del TP1 (el borrado de usuarios y los comentarios en el detalle del post).

Los puntos a mejorar están sobre todo en las **imágenes** (hoy solo se pueden subir archivos, no cargar una URL, y al borrar un post los archivos quedan en el disco) y en la **documentación**: falta el diagrama del modelo documental y el Swagger arrastra algunos errores del TP1.

---

## Fortalezas

1. **Modelado documental bien justificado** 🗂️
   `README.md` ("Decisiones de modelado", "Integridad referencial" y "Qué pasa al borrar") explica cada relación: por qué las imágenes van embebidas (`src/models/post.js:15-27`), por qué los comentarios van en su propia colección (crecimiento ilimitado, límite de 16 MB, filtro por fecha) y por qué la lista de tags se guarda del lado del post. Incluso explica el orden de los borrados sin transacciones para no dejar referencias colgando. Es un razonamiento muy maduro.

2. **Regla de los X meses filtrada en la base** 🕒
   `Comment.visibleSince()` (`src/models/comment.js:9-17`) calcula la fecha límite y se usa directamente en la consulta (`src/controllers/post.controller.js:22-25`, `comment.controller.js:9-12`), con un índice `{postId, createdAt}`. El virtual `visible` informa el estado. Así los comentarios vencidos nunca se leen de la base, y `GET /posts/:id` ahora sí los muestra.

3. **Middlewares genéricos** 🧩
   `loadByParam(model, param, field)` y `loadByBody(model, bodyField)` buscan el recurso, responden 404 con un mensaje legible (`constants/modelLabels.js`) y lo dejan en `req`. `validateSchema(schema, source)` valida body y params con el mismo código. Los controladores quedaron cortos.

4. **Joi estricto y errorHandler completo** 🛡️
   Los schemas usan `.strict()`, `.trim()`, `unknown(false)`, patrones de ObjectId y mensajes propios. `src/middlewares/errorHandler.js` traduce JSON mal formado, errores de Multer, `CastError` y `ValidationError` a 400, el `11000` a 409 indicando el campo, y responde un 500 genérico sin stack.

5. **Asignación de tags atómica** 🔒
   `src/controllers/postTag.controller.js:18-49` usa `updateOne({ _id, tags: { $ne: tagId } }, { $addToSet })` y decide 201, 409 o 404 según el resultado. Evita duplicados aunque lleguen dos pedidos a la vez.

6. **Colección de pruebas sobresaliente** 🧪
   `tests/collection.json`: 158 requests, con aserciones sobre 68 casos de 400, 38 de 404 y 6 de 409, ids encadenados, nombres únicos, uploads armados dentro de la propia colección y carpetas de cascada y limpieza. Corrió entera con Newman: 158/158 requests y 358/358 assertions. ¡Es un gran salto respecto del TP1!

7. **Configuración prolija** ⚙️
   La conexión sale de `DATABASE_URL` (y el servidor no arranca si falta), el nombre de la variable de X ahora coincide en README, `.env.example` y código, hay un `docker-compose` con Mongo y Redis, y un apagado ordenado que cierra HTTP, Redis y Mongo (`src/main.js:77-119`).

---

## Observaciones

### Funcionalidad

### Imágenes solo por subida de archivo, sin URL

**Estado**
⚠️

**Severidad**
🟠

**Ubicación**
`src/routes/postImagen.route.js:13`, `src/controllers/postImagen.controller.js:17-45`.

**Descripción**
El enunciado pide que un post pueda tener imágenes y que, para el MVP, alcance con guardar su **URL**. El bonus 1 propone *además* permitir subirlas al servidor. En la implementación, el bonus reemplazó al requisito: `POST /posts/:postId/images` solo acepta un archivo multipart, y un JSON con `url` responde 400 "Debe adjuntar una imagen válida.". El cambio está documentado en el README, lo cual está bien.

Además, se guarda la URL **absoluta** armada con el host del pedido (`http://localhost:3204/uploads/...`, línea 23).

**Impacto**
No se puede asociar una imagen que ya está en otro sitio, que es lo mínimo que pedían los sponsors. Y si cambia el puerto o el dominio del servidor, todas las URLs guardadas quedan rotas.

**Recomendación**
Aceptar las dos formas en el mismo endpoint (o en dos), y guardar una ruta relativa para los archivos locales:

```js
const url = req.file ? `/uploads/${req.file.filename}` : req.body.url;
if (!url) return res.status(400).json({ message: 'Debe enviar una URL o adjuntar una imagen.' });
req.post.images.push({ url });
```

Con un schema Joi para el caso JSON: `url: Joi.string().uri({ scheme: ['http', 'https'] })`.

### Modelado

### Decisiones de modelado documental

**Estado**
✅

**Severidad**
🟡

**Ubicación**
`src/models/post.js`, `src/models/comment.js`, `src/models/user.js`, `src/models/tag.js`, `README.md` ("Modelo de datos").

**Descripción**
- **Imágenes embebidas** con su propio `id` para quitarlas de a una. ✅
- **Comentarios referenciados** en su colección, con índice `{postId, createdAt}`. ✅
- **Post ↔ Tag** como lista de `ObjectId` en el post; al borrar un tag se hace `$pull`. ✅
- **Índices únicos** en `nickName`, `email` y `Tag.name`, verificados en la base. ✅
- **Borrado de documentos consistente:** borrar un usuario elimina sus posts, los comentarios de esos posts y los suyos. Lo verificamos: 0 documentos huérfanos. ✅

**Impacto**
Es el foco del TP2 y está bien resuelto.

**Recomendación**
Un detalle: `posts` no tiene índice en `userId`, que se usa al borrar un usuario. Pueden agregar `postSchema.index({ userId: 1 })`.

### Archivos subidos que quedan huérfanos al borrar

**Estado**
⚠️

**Severidad**
🟠

**Ubicación**
`src/controllers/post.controller.js:62-70`, `src/controllers/userController.js:59-73`. Solo `postImagen.controller.js:56-60` borra el archivo.

**Descripción**
Al quitar una imagen individual, el archivo se borra del disco ✅. Pero al borrar un post (o un usuario con posts), las imágenes desaparecen de la base y **los archivos quedan en `uploads/`**. El README dice que "sus imágenes se van con él porque están embebidas": en la base es así, pero el disco también es parte de la persistencia.

**Impacto**
La carpeta `uploads/` acumula archivos que ya no pertenecen a ningún post, y no hay forma de saber cuáles son. Es la misma idea de integridad referencial que cuidaron en Mongo, pero aplicada a los archivos.

**Recomendación**
Antes de borrar, juntar las URLs locales y borrar los archivos, reutilizando la misma función que ya usan para quitar una imagen:

```js
const files = req.post.images.map((img) => img.url).filter((u) => u.startsWith('/uploads/'));
await Comment.deleteMany({ postId: req.post._id });
await req.post.deleteOne();
await Promise.all(files.map((u) => fs.promises.unlink(path.join(uploadsDir, path.basename(u))).catch(() => {})));
```

En el borrado de usuario, lo mismo con las imágenes de todos sus posts.

### Contraseñas guardadas en texto plano

**Estado**
⚠️

**Severidad**
🟡

**Ubicación**
`src/models/user.js:20-23`, `src/controllers/userController.js:23-25`.

**Descripción**
El enunciado no pide `email` ni `password`, pero el modelo los tiene como obligatorios. La contraseña se guarda tal cual: en la base encontramos `password: 'secreto123'`. Está bien que ya no se devuelva en las respuestas (`toJSON` la elimina), como se había señalado en el TP1.

**Impacto**
Cualquiera con acceso a la base (o a un backup) ve las contraseñas de todos los usuarios, y mucha gente reutiliza la misma en varios sitios. Además, tener campos obligatorios que el dominio no pide cambia el contrato de la API.

**Recomendación**
Si no se usan para nada, lo más simple es **quitar** `password` (y `email`, si no lo necesitan). Si quieren mantenerla, nunca guardarla en claro: guardar un hash, por ejemplo con `bcrypt`:

```js
userSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});
```

### Validaciones

### Detalles de validación y configuración

**Estado**
⚠️

**Severidad**
🟡

**Ubicación**
`src/models/comment.js:10-15`, `src/middlewares/multer.js:12, 19`, `src/schemas/user.schema.js:48-55`.

**Descripción**
- **X inválido cae al default sin aviso:** `COMMENTS_MAX_AGE_MONTHS=abc`, negativo o `0` usan 6 en silencio. En particular, X=0 no se puede configurar.
- **El upload confía en el tipo declarado:** el `fileFilter` mira el `mimetype` que manda el cliente y el nombre usa la extensión original. Un `.txt` enviado como `image/png` se guarda como `.txt` y se sirve en `/uploads`.
- **`PUT /users/:id` exige `nickName`**, aunque solo se quiera cambiar el email (400).

**Impacto**
Son detalles, pero en los tres casos el comportamiento no es el que espera quien usa o configura la API.

**Recomendación**
Validar X al arrancar y detener el servidor si no es un entero mayor o igual a 0. Para el upload, generar la extensión desde una lista blanca de tipos (`{ 'image/png': '.png', 'image/jpeg': '.jpg' }`). En el schema de update, marcar los campos como opcionales y exigir al menos uno con `.min(1)`.

### Documentación

### Falta el diagrama del modelo documental

**Estado**
❌

**Severidad**
🟠

**Ubicación**
Raíz del repositorio y `docs/` (solo contiene `swagger.yaml`).

**Descripción**
El enunciado pide un diagrama del modelo documental que muestre las colecciones, sus campos y qué está embebido y qué referenciado (el equivalente al DER del TP1). No encontramos ninguno en el repositorio: solo la tabla de colecciones de `README.md:70-75`. El DER ya faltaba en el TP1.

**Impacto**
Es un entregable pedido. Además, la justificación escrita del README es muy buena, y un diagrama la haría todavía más clara de un vistazo.

**Recomendación**
Pueden hacerlo directamente en el README con Mermaid, que GitHub muestra como imagen:

```mermaid
erDiagram
  users ||--o{ posts : "userId (ref)"
  users ||--o{ comments : "userId (ref)"
  posts ||--o{ comments : "postId (ref)"
  posts }o--o{ tags : "tags[] (ref)"
  posts {
    ObjectId _id
    string description
    array images "embebidas: url"
    ObjectId userId
    ObjectId[] tags
  }
```

O una imagen hecha con draw.io o MongoDB Compass, indicando qué está embebido y qué referenciado.

### El Swagger arrastra errores del TP1

**Estado**
⚠️

**Severidad**
🟠

**Ubicación**
`docs/swagger.yaml:7, 640`, secciones de users y posts (`:29, 148, 193, 337`, entre otras).

**Descripción**
El Swagger se sirve en `/api-docs` y las secciones de comments, tags y post-tags están muy bien actualizadas 👍. Pero:
- `servers` sigue indentado dentro de `info` (línea 7), así que no se toma como lista de servidores.
- El `post:` de `/posts/{postId}/images` sigue indentado dentro de `get` (línea 640), así que **el alta de imágenes no aparece en la UI**. Además, describe un body JSON `{url}`, que la API ya no acepta.
- Falta `PUT /users/{id}`, que agregaron en esta entrega.
- En users y posts, los ids siguen declarados como `type: integer` con `example: 1`.

Los dos primeros puntos ya se habían señalado en la devolución del TP1.

**Impacto**
La documentación es el contrato de la API. Quien la use no va a encontrar cómo agregar imágenes ni editar usuarios, y va a mandar ids con el formato equivocado.

**Recomendación**
Corregir la indentación (`servers` al nivel de `info`; `post` al nivel de `get`), agregar el `PUT`, y declarar los ids como `type: string` con `pattern: '^[0-9a-fA-F]{24}$'`, como ya hicieron en comments. Pegar el YAML en [editor.swagger.io](https://editor.swagger.io) marca este tipo de errores al instante.

---

## Evolución respecto del TP1

Muy buena evolución en lo funcional 📈:

- ✅ Borrar un usuario con publicaciones ya no da 500: la cascada es completa.
- ✅ `GET /posts/:id` muestra los comentarios visibles.
- ✅ Agregaron `PUT /users/:id` y `GET /comments/:id`.
- ✅ Los errores pasan por el errorHandler y las rutas inexistentes responden 404 en JSON.
- ✅ La colección incluye muchísimos casos de error ejecutables, ¡y es la más completa del curso!
- ✅ El nombre de la variable de X coincide en todos lados, y el password ya no se devuelve en las respuestas.
- ⚠️ El Swagger corrigió la ruta de tags, pero repite `servers` dentro de `info` y la indentación del alta de imágenes.
- ❌ Sigue faltando el diagrama del modelo.

---

## Pruebas realizadas

Levantamos el proyecto siguiendo el README (`npm install`, `.env` desde `.env.example` con `DATABASE_URL`, `npm start`) contra un MongoDB local y un Redis, y probamos con `curl` y Newman.

| Caso | Resultado |
|---|---|
| Crear usuario / `nickName` duplicado / PUT a un nick existente | 201 / 409 / 409 |
| Body incompleto, vacío, campo extra o tipo incorrecto | 400 con mensajes claros |
| GET/PUT/DELETE con id `abc` / `000000000000000000000000` (users, posts, tags, comments) | 400 / 404 |
| Post sin descripción, `""` o `"   "` / usuario inexistente | 400 / 404 |
| Imagen por JSON con `url` | **400** |
| Upload PNG / `.txt` como `text/plain` / post inexistente | 201 / 400 / 404 |
| Quitar imagen / otra vez / de otro post | 204 / 404 / 404 |
| Tag duplicado / asignar / asignar otra vez / tag inexistente | 409 / 201 / 409 / 404 |
| Quitar tag / otra vez | 204 / 404 |
| Comentar con usuario o post inexistente / sin texto | 404 / 400 |
| Comentarios de 2020, 6m+5d, 5m+25d, 2 meses y hoy, con X=6 | `GET /posts/:id` muestra solo los de 5m+25d, 2 meses y hoy ✅ |
| X=1 / X=1000 / sin variable | 1 / 5 / default 6 ✅ |
| X=0 / X=`abc` | default 6, sin aviso |
| JSON mal formado / ruta inexistente | 400 / 404, en JSON |
| Borrar tag asignado / post con comentarios / usuario con posts y comentarios | 204, 0 documentos huérfanos ✅ |
| Archivos de un post o usuario borrado | **quedan en `uploads/`** |
| `/api-docs` | 200 |
| Bonus Redis (`GET /tags`): hit e invalidación | ✅ |
| Colección con Newman | 158/158 requests, 358/358 assertions ✅ |

**Casos con comportamiento a revisar:**

1. Imagen por URL:

```bash
curl -X POST http://localhost:3204/posts/<postId>/images -H 'Content-Type: application/json' \
  -d '{"url":"https://img.com/a.png"}'
# HTTP 400  {"message":"Debe adjuntar una imagen válida."}
```

Esperado: 201 con la imagen agregada al post.

2. Archivos huérfanos al borrar un post:

```bash
curl -F "image=@tiny.png;type=image/png" http://localhost:3204/posts/<postId>/images   # 201 (dos veces)
curl -X DELETE http://localhost:3204/posts/<postId>                                   # 204
ls uploads   # los dos archivos siguen ahí
```

Esperado: que los archivos se borren junto con el post.

3. Contraseña en la base:

```bash
curl -X POST http://localhost:3204/users -H 'Content-Type: application/json' \
  -d '{"nickName":"ana1","email":"ana@mail.com","password":"secreto123"}'
# HTTP 201; en la colección users queda  password: 'secreto123'
```

Esperado: no guardar el campo, o guardar solo su hash.

---

## Conclusión

¡Felicitaciones! 👏 Hicieron muy bien la migración: el modelo documental está pensado y explicado, la integridad referencial está controlada en la aplicación, y corrigieron los errores funcionales que les habíamos marcado en el TP1. La colección de pruebas es un ejemplo de cómo verificar una API, con casos de error para casi todo.

Los próximos pasos son recuperar la carga de imágenes por URL, limpiar los archivos al borrar, sumar el diagrama del modelo y darle una última pasada al Swagger. Son ajustes acotados sobre una base muy sólida. ¡Sigan así! 🚀
