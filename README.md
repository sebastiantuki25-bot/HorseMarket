# HorseMarket 🐎

Marketplace personal y sencillo para publicar y vender caballos. Incluye frontend React + Vite, API Node.js + Express, PostgreSQL y Prisma ORM.

## Requisitos
- Node.js 20 o superior
- PostgreSQL local (para desarrollo) o una base PostgreSQL en la nube
- npm

## Estructura
- `frontend/`: React + Vite
- `backend/`: Express + Prisma + PostgreSQL

## 1. Configurar backend
Abre una terminal:

```bash
cd backend
npm install
```

Copia `.env.example` como `.env` y configura `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

En Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

En Git Bash:
```bash
cp .env.example .env
```

Ejemplo de PostgreSQL local:
```env
DATABASE_URL="postgresql://postgres:TU_CLAVE@localhost:5432/horsemarket?schema=public"
```
Crea primero una base de datos llamada `horsemarket` en PostgreSQL.

Después ejecuta:
```bash
npx prisma migrate dev --name init
npm run seed
npm run dev
```

La API quedará en `http://localhost:4000` y la documentación básica de salud en `http://localhost:4000/api/health`.

## 2. Configurar frontend
En otra terminal:
```bash
cd frontend
npm install
```

Copia `frontend/.env.example` a `frontend/.env`:
```env
VITE_API_URL=http://localhost:4000/api
```

Inicia:
```bash
npm run dev
```
Abre la dirección que muestre Vite, normalmente `http://localhost:5173`.

## Acceso administrador
Los datos se configuran en `backend/.env`:
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

El usuario administrador se crea/actualiza al ejecutar `npm run seed`. No subas el archivo `.env` a GitHub.

## Funciones
- Catálogo público de caballos.
- Búsqueda por nombre, raza o ubicación.
- Filtros por sexo y estado.
- Vista de detalle.
- Contacto del vendedor por WhatsApp.
- Inicio de sesión de administrador.
- CRUD protegido: crear, editar, marcar vendido y eliminar caballos.
- Imágenes mediante URL (no se guardan archivos en el servidor).

## Subir a GitHub
Desde la carpeta raíz `HorseMarket`:
```bash
git init
git add .
git commit -m "Primer commit de HorseMarket"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/HorseMarket.git
git push -u origin main
```

## Publicar gratis (opción sencilla)
Una configuración práctica para un proyecto personal es:
1. PostgreSQL: Neon (crear una base y copiar su cadena de conexión).
2. Backend: Render, como Web Service desde el repositorio, raíz `backend`.
   - Build command: `npm install && npx prisma generate`
   - Start command: `npm run start:prod`
   - Variables: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `FRONTEND_URL`.
3. Frontend: Render Static Site o Vercel, raíz `frontend`.
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Variable: `VITE_API_URL=https://TU-API.onrender.com/api`
4. En el backend configura `FRONTEND_URL` con la URL pública del frontend.

**Importante:** los planes gratuitos tienen límites y pueden cambiar. Render puede dormir el backend después de inactividad, por lo que la primera visita puede tardar; su PostgreSQL gratuito tiene fecha de expiración, así que para conservar datos revisa las condiciones del proveedor. No uses una base temporal para datos importantes. Las fotos se enlazan por URL externa.

## Producción
Antes de publicar:
- Cambia `JWT_SECRET` por una cadena larga y aleatoria.
- Usa contraseñas fuertes.
- No publiques `.env`.
- Configura `FRONTEND_URL` correctamente.
- Ejecuta migraciones de producción con `npx prisma migrate deploy` (incluido en `start:prod`).
