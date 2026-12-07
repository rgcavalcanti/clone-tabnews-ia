import { describe, expect, it } from "vitest";
import { BASE_URL } from "./base-url.js";

describe("servidor de produção", () => {
  it("retorna 200 na home e mostra a mensagem de construção", async () => {
    const response = await fetch(BASE_URL);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toContain("Em construção");
  });

  it("retorna 404 para um endereço inexistente", async () => {
    const response = await fetch(`${BASE_URL}/este-endereco-nao-existe`);
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
