import { NextResponse } from "next/server";
import { database } from "../../../../infra/database.js";

// A resposta muda a cada requisição (data/hora e conexões abertas), então a
// rota nunca pode ser pré-renderizada nem cacheada.
export const dynamic = "force-dynamic";

async function getDatabaseStatus() {
  const [versionResult, maxConnectionsResult, openedConnectionsResult] =
    await Promise.all([
      database.query("SHOW server_version;"),
      database.query("SHOW max_connections;"),
      database.query(`
        SELECT count(*)::int AS opened_connections
        FROM pg_stat_activity
        WHERE datname = current_database();
      `),
    ]);

  return {
    version: versionResult.rows[0].server_version,
    max_connections: Number(maxConnectionsResult.rows[0].max_connections),
    opened_connections: openedConnectionsResult.rows[0].opened_connections,
  };
}

export async function GET() {
  try {
    return NextResponse.json({
      updated_at: new Date().toISOString(),
      database: await getDatabaseStatus(),
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Não foi possível consultar o banco de dados." },
      { status: 500 },
    );
  }
}
