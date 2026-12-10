import { Client } from "pg";
import { describe, expect, it } from "vitest";
import { BASE_URL } from "./base-url.js";

const CLOCK_TOLERANCE_MS = 5_000;

async function queryDatabase(sql) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();

  try {
    return await client.query(sql);
  } finally {
    await client.end();
  }
}

describe("GET /api/v1/status", () => {
  it("retorna a data/hora atual e o status real do banco de dados", async () => {
    const before = Date.now();
    const response = await fetch(`${BASE_URL}/api/v1/status`);
    const after = Date.now();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");

    const updatedAt = Date.parse(body.updated_at);
    expect(updatedAt).toBeGreaterThanOrEqual(before - CLOCK_TOLERANCE_MS);
    expect(updatedAt).toBeLessThanOrEqual(after + CLOCK_TOLERANCE_MS);

    const { rows } = await queryDatabase(`
      SHOW max_connections;
    `);
    const versionResult = await queryDatabase("SHOW server_version;");

    expect(body.database.version).toBe(versionResult.rows[0].server_version);
    expect(body.database.max_connections).toBe(Number(rows[0].max_connections));
    expect(Number.isInteger(body.database.opened_connections)).toBe(true);
    expect(body.database.opened_connections).toBeGreaterThanOrEqual(1);
  });

  it("não expõe informações sensíveis do banco", async () => {
    const response = await fetch(`${BASE_URL}/api/v1/status`);
    const body = await response.json();

    expect(Object.keys(body).sort()).toEqual(["database", "updated_at"]);
    expect(Object.keys(body.database).sort()).toEqual([
      "max_connections",
      "opened_connections",
      "version",
    ]);
  });
});
