# clone-tabnews-ia

Clone do [TabNews](https://tabnews.com.br) construído com auxílio de IA.

## Stack

- Next.js (App Router)
- React
- JavaScript (sem TypeScript)

## Estrutura

- `app/` — código da aplicação, seguindo o App Router do Next.js.
- `infra/` — acesso a serviços externos, como o banco de dados.
- `tests/` — testes de integração e E2E com o Vitest.
- `README.md` — descrição curta do projeto.

## Convenções

- Toda rota de API precisa de um teste E2E em `tests/`, que acessa o servidor
  e o banco de verdade (nada de mocks): o teste sobe o build de produção e
  consulta o PostgreSQL local para comparar com a resposta da rota.
- Rotas de API ficam em `app/api/v1/[recurso]/route.js` e respondem JSON.

## Comandos

- `npm run dev` — inicia o servidor de desenvolvimento.
- `npm run build` — build de produção.
- `npm run start` — inicia o servidor de produção.
- `npm test` — faz o build, sobe o servidor de produção, roda os testes do
  Vitest e desliga o servidor no fim.
- `npm run lint` — roda o ESLint em todo o projeto.
- `npm run format` — formata os arquivos com o Prettier.
- `npm run format:check` — verifica se os arquivos estão formatados.
- `npm run services:up` — sobe o PostgreSQL local em Docker e espera ficar saudável.
- `npm run services:stop` — para o container do PostgreSQL mantendo os dados.
- `npm run services:down` — remove o container e a rede do PostgreSQL.

## Banco de dados

- PostgreSQL 19.0 em Docker, definido em `docker-compose.yml`.
- Credenciais de desenvolvimento ficam em `.env.development`, versionado no
  Git por conter apenas valores de teste locais.
- Os scripts `services:*` já carregam `.env.development` com `--env-file`.
- Os dados persistem no volume Docker `postgres-data`.
