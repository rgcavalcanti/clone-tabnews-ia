import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

// O servidor de produção e os testes rodam fora do `next dev`, que carregaria
// o .env.development sozinho. O loadEnvConfig escolhe o arquivo pelo NODE_ENV
// (e com NODE_ENV=test leria .env.test), então forçamos o modo desenvolvimento
// apenas durante o carregamento.
const nodeEnv = process.env.NODE_ENV;

process.env.NODE_ENV = "development";
nextEnv.loadEnvConfig(projectRoot, true);
process.env.NODE_ENV = nodeEnv;
