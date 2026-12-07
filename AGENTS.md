# clone-tabnews-ia

Clone do [TabNews](https://tabnews.com.br) construído com auxílio de IA.

## Stack

- Next.js (App Router)
- React
- JavaScript (sem TypeScript)

## Estrutura

- `app/` — código da aplicação, seguindo o App Router do Next.js.
- `tests/` — testes de integração com o Vitest.
- `README.md` — descrição curta do projeto.

## Comandos

- `npm run dev` — inicia o servidor de desenvolvimento.
- `npm run build` — build de produção.
- `npm run start` — inicia o servidor de produção.
- `npm test` — faz o build, sobe o servidor de produção, roda os testes do
  Vitest e desliga o servidor no fim.
- `npm run lint` — roda o ESLint em todo o projeto.
- `npm run format` — formata os arquivos com o Prettier.
- `npm run format:check` — verifica se os arquivos estão formatados.
