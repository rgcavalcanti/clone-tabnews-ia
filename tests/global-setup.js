import "./env.js";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE_URL, PORT } from "./base-url.js";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = join(
  projectRoot,
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

const BUILD_TIMEOUT_MS = 5 * 60 * 1000;
const START_TIMEOUT_MS = 2 * 60 * 1000;
const SHUTDOWN_TIMEOUT_MS = 10 * 1000;
const READINESS_INTERVAL_MS = 250;

let server;
let serverOutput = [];

function build() {
  const result = spawnSync("npm", ["run", "build"], {
    cwd: projectRoot,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: "inherit",
    timeout: BUILD_TIMEOUT_MS,
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`O build falhou (código de saída ${result.status}).`);
  }
}

function startServer() {
  server = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(PORT)],
    {
      cwd: projectRoot,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
      // Roda em um grupo de processos próprio para encerrar o servidor
      // inteiro no teardown.
      detached: true,
    },
  );

  serverOutput = [];
  const collect = (chunk) => {
    serverOutput.push(chunk.toString());
    if (serverOutput.length > 50) {
      serverOutput.shift();
    }
  };

  server.stdout.on("data", collect);
  server.stderr.on("data", collect);
}

async function waitForServer() {
  const deadline = Date.now() + START_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `O servidor encerrou antes de responder (código ${server.exitCode}).\n${serverOutput.join("")}`,
      );
    }

    try {
      const response = await fetch(BASE_URL, {
        signal: AbortSignal.timeout(2000),
      });

      if (response.status < 500) {
        return;
      }
    } catch {
      // O servidor ainda não está aceitando conexões.
    }

    await new Promise((resolve) => setTimeout(resolve, READINESS_INTERVAL_MS));
  }

  throw new Error(
    `O servidor não respondeu em ${BASE_URL} dentro de ${START_TIMEOUT_MS / 1000}s.\n${serverOutput.join("")}`,
  );
}

async function stopServer() {
  if (!server || server.exitCode !== null) {
    return;
  }

  const exited = once(server, "exit");

  const signal = (name) => {
    try {
      // O sinal negativo atinge todo o grupo de processos criado no start.
      process.kill(-server.pid, name);
    } catch {
      server.kill(name);
    }
  };

  signal("SIGTERM");

  const forceKill = setTimeout(() => signal("SIGKILL"), SHUTDOWN_TIMEOUT_MS);
  forceKill.unref();

  await exited;
  clearTimeout(forceKill);
}

export async function setup() {
  build();
  startServer();

  try {
    await waitForServer();
  } catch (error) {
    await stopServer();
    throw error;
  }
}

export async function teardown() {
  await stopServer();
}
