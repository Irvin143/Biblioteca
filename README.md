# Biblioteca Alejandría

Sistema de biblioteca escolar: catálogo alimentado por Open Library, ejemplares y préstamos a alumnos.

**Stack:** Node.js, Express, Sequelize, Knex, PostgreSQL, JWT · React, Vite, TypeScript, Tailwind CSS

## Despliegue

| | URL | 
|---|---|
| Frontend (Vercel) | https://bibliotecafront-seven.vercel.app |
| URL base del API (Render) | https://biblioteca-api-964i.onrender.com/api |

La API usa el plan gratuito de Render: tras un rato sin uso, la primera petición puede tardar cerca de un minuto. Las migraciones y los seeders se ejecutan en cada despliegue.

## Credenciales de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Bibliotecario | laura@escuela.edu | Biblio123! |
| Bibliotecario | carlos@escuela.edu | Biblio123! |
| Alumno | ana@escuela.edu | Alumno123! |
| Alumno | luis@escuela.edu | Alumno123! |
| Alumno | maria@escuela.edu | Alumno123! |
| Alumno | diego@escuela.edu | Alumno123! |

## Funcionalidades

**Bibliotecario:** préstamos y devoluciones, exportación a CSV, catálogo y ejemplares, alta de libros desde Open Library (por título, autor o ISBN), alumnos, categorías y un dashboard con totales y gráficas.

**Alumno:** consulta del catálogo y de sus préstamos, con aviso de préstamos vencidos y multa. No puede modificar datos.

Además: búsqueda sin acentos, filtros, paginación y validación en frontend y backend.

## Instalación local

Requisitos: Node 22 (o 20.19+) y PostgreSQL.

Crea la base de datos en tu PostgreSQL local:

```sql
CREATE USER biblioteca WITH PASSWORD 'biblioteca';
CREATE DATABASE biblioteca OWNER biblioteca;
```

El usuario y la contraseña van dentro de `DATABASE_URL`. El `.env.example` ya trae los de estos comandos; si usas otro usuario, cámbialos ahí:

```
DATABASE_URL=postgres://USUARIO:CONTRASEÑA@localhost:5432/biblioteca
```

Si usas una base en la nube (como Neon), no necesitas crearla: pon su URL en `DATABASE_URL` y usa `DATABASE_SSL=true`.

Backend (http://localhost:4000):

```bash
cd backend
cp .env.example .env   # en Windows: copy .env.example .env
# escribe en .env un JWT_SECRET de 32 caracteres o más
npm install
npm run migrate
npm run seed
npm run dev
```

Frontend (http://localhost:5173), en otra terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Variables de entorno

Backend (`backend/.env.example`):

| Variable | Para qué sirve |
|---|---|
| `PORT` | Puerto de la API |
| `DATABASE_URL` | Conexión a PostgreSQL |
| `DATABASE_URL_UNPOOLED` | Conexión directa para migraciones (Neon) |
| `DATABASE_SSL` | `true` en bases administradas |
| `DATABASE_URL_TEST` | Base exclusiva para pruebas |
| `JWT_SECRET` | Firma de los tokens (mínimo 32 caracteres) |
| `JWT_EXPIRES_IN` | Duración del token |
| `FRONTEND_URL` | Origen permitido por CORS |
| `OPENLIBRARY_BASE_URL` | URL de Open Library |
| `OPENLIBRARY_USER_AGENT` | Identificación de la aplicación ante Open Library |
| `OPENLIBRARY_TIMEOUT_MS` | Tiempo máximo de espera |
| `APP_TIMEZONE` | Zona horaria para calcular vencimientos |
| `MULTA_POR_DIA` | Multa por día de retraso, en pesos |

Frontend (`frontend/.env.example`): `VITE_API_URL`, la URL del API terminada en `/api`.

## Pruebas

```bash
cd backend
npm test
```

Requiere `DATABASE_URL_TEST`. Las pruebas escriben y borran datos, así que debe ser una base distinta a la de la aplicación. Open Library se simula (mock).

## Integración con Open Library

Todas las llamadas salen del backend (`openlibrary.service.js`); el navegador nunca consulta Open Library. Los resultados se devuelven con un formato propio desde `GET /api/openlibrary/buscar?q=`, y las portadas desde `/api/portadas/:coverId`. Si un libro no tiene portada se muestra una genérica.

- **Identificación:** header `User-Agent`.
- **Límite:** al menos 350 ms entre peticiones (menos de 3 por segundo).
- **Tiempo de espera:** 5 segundos por defecto.
- **Reintentos:** con retroceso exponencial ante errores de red, 429 y 5xx.
- **Fallos:** si hay un resultado guardado se devuelve aunque esté vencido; si no, se muestra un mensaje claro. El catálogo local y los préstamos siguen funcionando.

### Estrategia de caché

Se guarda en la base de datos, por lo que sobrevive a los reinicios del servidor.

- **Búsquedas:** 24 horas. Repetir una búsqueda en ese tiempo no llama a Open Library.
- **Portadas:** sin caducidad; además el navegador las conserva 7 días.

## Decisiones técnicas

- **Token de 8 horas:** cubre una jornada escolar y limita el tiempo de uso de un token robado.
- **Logout:** cada usuario tiene `token_version`; al cerrar sesión aumenta y los tokens anteriores dejan de valer en todos sus dispositivos.
- **Login por rol:** un endpoint por rol (`/api/auth/login/bibliotecario` y `/api/auth/login/alumno`) y una sola pantalla con selector.
- **Intentos de acceso:** 10 fallidos cada 15 minutos.
- **Integridad de préstamos:** transacción con bloqueo de fila y un índice único que impide dos préstamos abiertos del mismo ejemplar.
- **"Vencido" no se guarda:** la columna `estado` solo almacena `activo` o `devuelto`. Vencido se calcula con la fecha límite, así nunca queda desactualizado.
- **Multas:** días naturales de retraso por `MULTA_POR_DIA`, calculados al consultar. No se registran pagos; si cambia la tarifa, cambia también el monto mostrado de préstamos anteriores.
- **Categorías:** una por libro. Al borrarla, sus libros quedan sin categoría.
- **Cambios al modelo sugerido:** `usuarios.token_version`, `libros.categoria_id` y las tablas `categorias`, `cache_busquedas` y `portadas`.
- **Búsqueda sin acentos:** extensión `unaccent` de PostgreSQL.
- **Filtros y paginación:** catálogo y préstamos se filtran y paginan en el servidor. Alumnos y categorías son listas pequeñas que llegan completas y se filtran en el navegador.
- **Exportación:** CSV compatible con Excel, con protección contra inyección de fórmulas.