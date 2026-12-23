# Biblioteca Escolar

Node + Express + Sequelize + Knex + PostgreSQL | React + Vite + TypeScript + Tailwind CSS

## Instalación local

Requisitos: Node 22 (o 20.19+), y PostgreSQL 16 o Docker.

```bash
# 1. Base de datos (con Docker)
docker compose up -d

# 2. Backend (http://localhost:4000)
cd backend
cp .env.example .env
npm install
npm run dev

# 3. Frontend, en otra terminal (http://localhost:5173)
cd frontend
cp .env.example .env
npm install
npm run dev
```

Sin Docker, crea la base a mano:

```sql
CREATE USER biblioteca WITH PASSWORD 'biblioteca';
CREATE DATABASE biblioteca OWNER biblioteca;
```

En Windows (PowerShell/CMD) usa `copy .env.example .env` en lugar de `cp`.
