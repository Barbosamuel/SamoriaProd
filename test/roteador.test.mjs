import { test } from "node:test";
import assert from "node:assert/strict";
import { criarRoteador } from "../src/roteador.js";

// Simula o binding ASSETS do Cloudflare com um "sistema de arquivos" em memória.
const arquivos = {
  "/loja/index.html": "inicio loja",
  "/loja/sobre.html": "sobre loja",
  "/loja/404.html": "404 loja",
  "/loja/assets/app.css": "css",
  "/outra/index.html": "inicio outra",
};
const env = {
  ASSETS: {
    async fetch(req) {
      const p = new URL(req.url).pathname;
      return p in arquivos ? new Response(arquivos[p], { status: 200 }) : new Response("x", { status: 404 });
    },
  },
};
const rotear = criarRoteador({
  "www.loja.com.br": "loja",
  "loja.com.br": "https://www.loja.com.br",
  "www.outra.com.br": "outra",
});
const get = (u) => rotear(new Request(u), env);

test("serve o index da pasta do domínio", async () => {
  const r = await get("https://www.loja.com.br/");
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "inicio loja");
});

test("serve arquivos e páginas sem extensão", async () => {
  assert.equal(await (await get("https://www.loja.com.br/sobre.html")).text(), "sobre loja");
  assert.equal(await (await get("https://www.loja.com.br/sobre")).text(), "sobre loja");
  assert.equal(await (await get("https://www.loja.com.br/assets/app.css")).text(), "css");
});

test("um domínio não enxerga a pasta de outro cliente", async () => {
  const r = await get("https://www.loja.com.br/outra/index.html");
  assert.equal(r.status, 404);
  assert.equal(await r.text(), "404 loja");
});

test("redireciona o domínio sem www", async () => {
  const r = await get("https://loja.com.br/sobre.html?x=1");
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("location"), "https://www.loja.com.br/sobre.html?x=1");
});

test("domínio desconhecido dá 404", async () => {
  const r = await get("https://desconhecido.com.br/");
  assert.equal(r.status, 404);
});

test("tentativa de subir de pasta não escapa", async () => {
  const r = await get("https://www.outra.com.br/../loja/sobre.html");
  assert.equal(r.status, 404);
});
