# Tem de Tudo Lago Azul — site institucional (v3)

Site estático (HTML + CSS + JS, sem build) da **Tem de Tudo Lago Azul**, agropecuária e ferragista em Três Ranchos-GO. Esta é a **v3 com motion design** (tema "pôr do sol no lago"), vinda do repositório `Barbosamuel/tem-de-tudo`.

## Estrutura
```
index.html
style.css          ← visual e animações
motion.js          ← sol, parallax, tilt, barra de progresso
assets/
  js/config.js     ← EDITE AQUI: WhatsApp, Instagram, horários
  js/main.js       ← montador de lista de orçamento
  img/             ← favicon, apple-touch-icon e foto da fachada
```

## Movimento
Sol que se põe ao carregar e afunda ao rolar, estrelas e estrela cadente, ondas em loop, título palavra por palavra, foto da fachada flutuando, faixa de categorias, cards com inclinação 3D, botão de WhatsApp com pulso, barra de progresso e pino do mapa quicando. Respeita `prefers-reduced-motion`.

## Pendências
- Confirmar com o lojista os produtos reais de cada corredor (as etiquetas dos cards são genéricas).
- O mapa abre o link oficial da loja (https://maps.app.goo.gl/Zq46HJdVCuTLz5pq8).
- Se a loja quiser, trocar a marca própria (T + pôr do sol) pelo logo da fachada.
