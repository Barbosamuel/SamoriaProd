#!/usr/bin/env bash
# Promove um site do SamoriaHomolog para produção (SamoriaProd).
#
# Uso:   scripts/promover.sh <caminho-do-SamoriaHomolog> <pasta> <www.dominio.com.br> [--indexar]
# Ex.:   scripts/promover.sh ../SamoriaHomolog tem-de-tudo www.temdetudolagoazul.com.br --indexar
#
# O que faz:
#   1. copia <homolog>/<pasta> para sites/<pasta> (substitui a versão anterior);
#   2. troca o endereço do GitHub Pages pelo domínio real em .html, .xml e .txt;
#   3. com --indexar, remove o <meta name="robots" content="noindex"> (menos do 404.html);
#   4. cadastra o domínio em dominios.json (e o domínio sem www redirecionando para o www).
# Depois: git add -A && git commit && git push  → o GitHub Actions publica no Cloudflare.
set -euo pipefail

homolog="${1:?informe o caminho do repositório SamoriaHomolog}"
pasta="${2:?informe a pasta do site}"
dominio="${3:?informe o domínio, ex.: www.loja.com.br}"
flag="${4:-}"

dominio="${dominio#https://}"; dominio="${dominio#http://}"; dominio="${dominio%/}"
dominio="$(echo "$dominio" | tr 'A-Z' 'a-z')"
[[ "$pasta" =~ ^[a-z0-9-]+$ ]] || { echo "Pasta inválida: use só letras minúsculas, números e hífen." >&2; exit 1; }
[[ "$dominio" =~ ^[a-z0-9.-]+$ ]] || { echo "Domínio inválido: $dominio" >&2; exit 1; }
[ -f "$homolog/$pasta/index.html" ] || { echo "Não achei $homolog/$pasta/index.html" >&2; exit 1; }

cd "$(dirname "$0")/.."

rm -rf "sites/$pasta"
mkdir -p sites
cp -r "$homolog/$pasta" "sites/$pasta"

antigo="https://previa.samoria.com.br/${pasta}"
find "sites/$pasta" -type f \( -name '*.html' -o -name '*.xml' -o -name '*.txt' \) \
  -exec sed -i "s|${antigo}|https://${dominio}|g" {} +

if [ "$flag" = "--indexar" ]; then
  find "sites/$pasta" -type f -name '*.html' ! -name '404.html' \
    -exec sed -i '/<meta name="robots" content="noindex">/d' {} +
  echo "noindex removido (exceto 404.html)."
fi

node - "$dominio" "$pasta" <<'NODE'
const fs = require("fs");
const [dominio, pasta] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync("dominios.json", "utf8"));
d[dominio] = pasta;
if (dominio.startsWith("www.")) d[dominio.slice(4)] = `https://${dominio}`;
const ordenado = Object.fromEntries(Object.entries(d).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync("dominios.json", JSON.stringify(ordenado, null, 2) + "\n");
NODE

node scripts/gerar-wrangler.mjs

restos=$(grep -rl "previa.samoria.com.br\|github.io" "sites/$pasta" || true)
if [ -n "$restos" ]; then
  echo "Atenção: ainda há links para a prévia (previa.samoria.com.br ou github.io) em:"; echo "$restos"
fi
echo "Pronto: sites/$pasta → https://$dominio"
echo "Confira e publique: git add -A && git commit -m \"Publica $pasta em $dominio\" && git push"
