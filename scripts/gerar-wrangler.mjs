// Gera wrangler.json a partir de dominios.json (fonte única dos domínios).
// Uso: node scripts/gerar-wrangler.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const dominios = JSON.parse(readFileSync("dominios.json", "utf8"));

for (const [host, pasta] of Object.entries(dominios)) {
  if (!/^[a-z0-9.-]+$/.test(host)) throw new Error(`Domínio inválido: ${host}`);
  if (pasta.startsWith("https://")) continue; // redirecionamento
  if (!/^[a-z0-9-]+$/.test(pasta)) throw new Error(`Nome de pasta inválido: ${pasta}`);
  if (!existsSync(`sites/${pasta}/index.html`)) throw new Error(`Falta sites/${pasta}/index.html (domínio ${host})`);
}

const config = {
  $schema: "./node_modules/wrangler/config-schema.json",
  name: "samoria-prod",
  main: "src/index.js",
  compatibility_date: "2026-11-01",
  workers_dev: false,
  assets: {
    directory: "./sites",
    binding: "ASSETS",
    run_worker_first: true,
    html_handling: "none",
    not_found_handling: "none",
  },
  routes: Object.keys(dominios).map((pattern) => ({ pattern, custom_domain: true })),
};

writeFileSync("wrangler.json", JSON.stringify(config, null, 2) + "\n");
console.log(`wrangler.json gerado com ${config.routes.length} domínio(s).`);
