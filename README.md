# SamoriaProd

Produção: os sites de clientes que pagaram e aprovaram, publicados no domínio de cada um pelo Cloudflare.
Rascunhos, demos e aprovação ficam no **SamoriaHomolog** (GitHub Pages).

## Como funciona

- `sites/<pasta>/`: um site por pasta, copiado do SamoriaHomolog.
- `dominios.json`: lista domínio → pasta. É o único lugar onde se cadastra um domínio.
  - Valor com o nome da pasta: serve aquele site.
  - Valor com `https://...`: redireciona (usado para `loja.com.br` → `https://www.loja.com.br`).
- `src/`: **um único Worker** para todos os clientes. Ele olha o domínio acessado e entrega a pasta certa. Um cliente nunca enxerga a pasta de outro.
- `scripts/gerar-wrangler.mjs`: gera o `wrangler.json` (com os domínios) a partir do `dominios.json`.
- `.github/workflows/deploy.yml`: a cada push na `main`, roda os testes e publica no Cloudflare. O Cloudflare cria o DNS e o certificado de cada domínio sozinho.

Nada é configurado por cliente no painel do Cloudflare, exceto adicionar a zona do domínio uma vez (passo 1 abaixo).

## Sites publicados

| Site | Pasta | Domínio |
|---|---|---|
| Samoria Digital Solutions (site da própria empresa) | `sites/samoria/` | https://samoria.com.br (o `www` redireciona) |

O site da Samoria é editado direto aqui (não passa pelo SamoriaHomolog). Contatos, Instagram, Google Analytics e o destino do formulário ficam em `sites/samoria/config.js`. Logos em todas as versões: `sites/samoria/assets/img/logo/`.

## Publicar um cliente novo

1. **Domínio** (uma vez por cliente, ~5 min):
   - registrar o `.com.br` no Registro.br, no nome do cliente;
   - no Cloudflare: *Add a domain* → plano Free → copiar os 2 nameservers;
   - no Registro.br: trocar os servidores DNS do domínio por esses 2 e esperar ficar *Active* no Cloudflare.
2. **Promover o site** (no computador, com os dois repositórios lado a lado):
   ```
   scripts/promover.sh ../SamoriaHomolog <pasta> www.dominio.com.br --indexar
   ```
   Copia a pasta, troca os links do GitHub Pages pelo domínio real, tira o `noindex` (use `--indexar` só no lançamento) e cadastra `www.dominio.com.br` e `dominio.com.br` no `dominios.json`.
3. **Publicar**: `git add -A && git commit -m "Publica <pasta>" && git push`. Acompanhe em *Actions*.
4. **Depois**: enviar o `sitemap.xml` no Google Search Console e colocar o link no Perfil da Empresa no Google.

Para atualizar um site já publicado: corrigir no SamoriaHomolog e rodar o passo 2 de novo (ele substitui a pasta).
Para tirar um site do ar: remover as linhas dele do `dominios.json`, apagar `sites/<pasta>` e dar push.

## Configuração única (já feita uma vez, não por cliente)

No GitHub: *Settings → Secrets and variables → Actions → New repository secret*:
- `CLOUDFLARE_ACCOUNT_ID`: no painel do Cloudflare, *Workers & Pages* → Account ID (coluna da direita).
- `CLOUDFLARE_API_TOKEN`: *My Profile → API Tokens → Create Token* → modelo **Edit Cloudflare Workers** → em *Zone Resources* escolha **All zones** → criar e copiar.

Sem esses segredos, o workflow roda os testes e só avisa que falta configurar.

## Testes

```
node --test test/roteador.test.mjs
```

## Limites do plano gratuito do Cloudflare

- 100.000 requisições por dia, somando todos os sites (cada visita carrega uns 15 arquivos: dá para cerca de 6 mil visitas por dia). Acima disso, o plano pago custa US$ 5/mês.
- 20.000 arquivos por versão do Worker e 25 MiB por arquivo.
- O `404.html` de cada site funciona aqui (o site fica na raiz do domínio).
