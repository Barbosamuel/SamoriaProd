// Roteia cada domínio para a pasta do site correspondente em ./sites.
// Um único Worker atende todos os clientes: a lista domínio → pasta fica em dominios.json.

const TEXTO = { "content-type": "text/plain; charset=utf-8" };

export function criarRoteador(dominios) {
  return async function fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();

    const pasta = dominios[host];
    if (!pasta) {
      return new Response("Site não encontrado.", { status: 404, headers: TEXTO });
    }

    // Valor com https:// é redirecionamento (ex.: loja.com.br → https://www.loja.com.br)
    if (pasta.startsWith("https://")) {
      const destino = new URL(pasta);
      destino.pathname = url.pathname;
      destino.search = url.search;
      return Response.redirect(destino.toString(), 301);
    }

    // A URL já vem normalizada (sem "..") e sempre começa com "/".
    let caminho = url.pathname;
    if (caminho.endsWith("/")) caminho += "index.html";

    const alvo = new URL(url);
    alvo.pathname = `/${pasta}${caminho}`;
    const resposta = await env.ASSETS.fetch(new Request(alvo, request));
    if (resposta.status !== 404) return resposta;

    // Página sem extensão (ex.: /sobre) → tenta /sobre.html e /sobre/index.html
    if (!/\.[a-z0-9]+$/i.test(caminho)) {
      for (const tentativa of [`${caminho}.html`, `${caminho}/index.html`]) {
        const extra = new URL(url);
        extra.pathname = `/${pasta}${tentativa}`;
        const r = await env.ASSETS.fetch(new Request(extra, request));
        if (r.status !== 404) return r;
      }
    }

    // 404 do próprio site, se existir
    const pagina404 = new URL(url);
    pagina404.pathname = `/${pasta}/404.html`;
    const r404 = await env.ASSETS.fetch(new Request(pagina404, request));
    if (r404.ok) {
      return new Response(r404.body, { status: 404, headers: r404.headers });
    }
    return new Response("Página não encontrada.", { status: 404, headers: TEXTO });
  };
}
