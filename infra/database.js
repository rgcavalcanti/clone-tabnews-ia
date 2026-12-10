import { Pool } from "pg";

function createPool() {
  return new Pool({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    max: 10,
    connectionTimeoutMillis: 5_000,
  });
}

// Em desenvolvimento o Next recarrega os módulos a cada mudança; guardar o pool
// no objeto global evita criar uma conexão nova a cada hot reload.
const globalWithPool = globalThis;

export const database = globalWithPool.__databasePool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalWithPool.__databasePool = database;
}
