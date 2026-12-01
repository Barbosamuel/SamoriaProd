/* Demonstração de painel de BI — dados 100% fictícios, gerados aqui mesmo */
(function () {
  "use strict";
  var MESES = ["dez/24", "jan/25", "fev/25", "mar/25", "abr/25", "mai/25", "jun/25", "jul/25", "ago/25", "set/25", "out/25", "nov/25", "dez/25", "jan/26", "fev/26", "mar/26", "abr/26", "mai/26", "jun/26", "jul/26", "ago/26", "set/26", "out/26", "nov/26"];
  // Faturamento base por categoria (R$ mil) e sazonalidade mensal
  var CATS = [
    { id: "ferragens", nome: "Ferragens", base: 46, margem: 0.34 },
    { id: "eletrica", nome: "Elétrica", base: 38, margem: 0.29 },
    { id: "hidraulica", nome: "Hidráulica", base: 31, margem: 0.31 },
    { id: "agro", nome: "Agropecuária", base: 27, margem: 0.22 },
    { id: "piscina", nome: "Piscina", base: 14, margem: 0.38 }
  ];
  var SAZ = {
    ferragens: [1.05, .92, .95, 1.0, 1.02, .98, .96, 1.0, 1.04, 1.08, 1.1, 1.14],
    eletrica: [1.08, .9, .93, .98, 1.0, 1.0, .97, 1.01, 1.05, 1.07, 1.12, 1.16],
    hidraulica: [1.02, .96, .97, 1.0, .99, .95, .93, .97, 1.02, 1.06, 1.08, 1.1],
    agro: [.9, .95, 1.08, 1.15, 1.12, 1.0, .92, .9, .98, 1.1, 1.05, .98],
    piscina: [1.6, 1.7, 1.4, 1.0, .7, .5, .45, .5, .7, 1.0, 1.3, 1.55]
  };
  // pequena variação determinística, para não parecer “perfeito demais”
  function ruido(i, j) { var x = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return 0.96 + (x - Math.floor(x)) * 0.08; }
  var DADOS = MESES.map(function (m, i) {
    var linha = { mes: m, cats: {} };
    CATS.forEach(function (c, j) { linha.cats[c.id] = c.base * SAZ[c.id][i % 12] * ruido(i, j) * (1 + i * 0.018); });
    return linha;
  });
  var TICKET = 186; // ticket médio de referência (R$)

  var ESTOQUE = [
    { produto: "Cimento CP-II 50 kg", cat: "ferragens", saldo: 42, venda: 9.5 },
    { produto: "Cabo flexível 2,5 mm (rolo)", cat: "eletrica", saldo: 18, venda: 2.4 },
    { produto: "Cloro granulado 10 kg", cat: "piscina", saldo: 6, venda: 1.9 },
    { produto: "Ração bovina 40 kg", cat: "agro", saldo: 35, venda: 2.1 },
    { produto: "Registro de gaveta 3/4\"", cat: "hidraulica", saldo: 11, venda: 0.9 },
    { produto: "Disjuntor bipolar 40 A", cat: "eletrica", saldo: 9, venda: 0.5 },
    { produto: "Tubo PVC 25 mm (barra)", cat: "hidraulica", saldo: 140, venda: 6.2 },
    { produto: "Parafuso sextavado (cento)", cat: "ferragens", saldo: 64, venda: 1.2 }
  ];

  var fmtMil = function (v) { return v >= 1000 ? "R$ " + (v / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " mi" : "R$ " + v.toLocaleString("pt-BR", { maximumFractionDigits: 0 }) + " mil"; };
  var fmtReal = function (v) { return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }); };
  var fmtPct = function (v) { return (v * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%"; };

  var selPeriodo = document.getElementById("f-periodo");
  var selCat = document.getElementById("f-categoria");
  var painel = document.querySelector(".painel");

  function catsAtivas() { return selCat.value === "todas" ? CATS : CATS.filter(function (c) { return c.id === selCat.value; }); }
  function totalMes(linha, cats) { return cats.reduce(function (s, c) { return s + linha.cats[c.id]; }, 0); }
  function margemMes(linha, cats) { return cats.reduce(function (s, c) { return s + linha.cats[c.id] * c.margem; }, 0); }

  function calcular() {
    var n = +selPeriodo.value;
    var cats = catsAtivas();
    var atual = DADOS.slice(-n);
    // período anterior de mesmo tamanho (quando não existe, compara com a média dos meses disponíveis)
    var T = DADOS.length;
    var anterior = DADOS.slice(T - 2 * n, T - n);
    var soma = function (arr, f) { return arr.reduce(function (s, l) { return s + f(l); }, 0); };
    var fat = soma(atual, function (l) { return totalMes(l, cats); });
    var fatAnt = soma(anterior, function (l) { return totalMes(l, cats); });
    var mar = soma(atual, function (l) { return margemMes(l, cats); });
    var marAnt = soma(anterior, function (l) { return margemMes(l, cats); });
    var ticket = TICKET * (cats.length === 1 ? 0.8 + cats[0].margem : 1);
    var ped = fat * 1000 / ticket;
    var pedAnt = fatAnt * 1000 / (ticket * 0.97);
    return {
      n: n, cats: cats, atual: atual,
      kpis: [
        { id: "fat", valor: fmtMil(fat), varia: fat / fatAnt - 1 },
        { id: "ped", valor: Math.round(ped).toLocaleString("pt-BR"), varia: ped / pedAnt - 1 },
        { id: "tic", valor: fmtReal(fat * 1000 / ped), varia: 0.03 },
        { id: "mar", valor: fmtPct(mar / fat), varia: (mar / fat) - (marAnt / fatAnt), pp: true }
      ]
    };
  }

  function pintarKpis(r) {
    r.kpis.forEach(function (k) {
      var el = document.querySelector('[data-kpi="' + k.id + '"]');
      el.querySelector(".kpi__valor").textContent = k.valor;
      var v = el.querySelector(".kpi__var");
      v.textContent = "";
      var b = document.createElement("b");
      var sobe = k.varia >= 0;
      b.className = sobe ? "sobe" : "desce";
      b.textContent = (sobe ? "▲ " : "▼ ") + (k.pp ? (Math.abs(k.varia * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " p.p.") : fmtPct(Math.abs(k.varia)));
      v.appendChild(b);
      v.appendChild(document.createTextNode(" vs. período anterior"));
    });
  }

  /* ---------- Gráfico de linha: faturamento x meta ---------- */
  var caixa = document.getElementById("grafico-linha");
  var svg = caixa.querySelector("svg");
  var dica = caixa.querySelector(".dica");
  var serieAtual = [];
  function desenharLinha(r) {
    serieAtual = r.atual.map(function (l) {
      var v = totalMes(l, r.cats);
      return { mes: l.mes, v: v, meta: Math.round(v / 5) * 5 > 0 ? metaDe(l, r.cats) : 0 };
    });
    var W = caixa.clientWidth, H = caixa.clientHeight;
    if (W < 120 || H < 80) return;
    var m = { t: 12, r: 12, b: 28, l: W < 520 ? 44 : 64 };
    var max = Math.max.apply(null, serieAtual.map(function (d) { return Math.max(d.v, d.meta); })) * 1.12;
    var passo = escalaBonita(max);
    max = Math.ceil(max / passo) * passo;
    var x = function (i) { return m.l + (serieAtual.length === 1 ? (W - m.l - m.r) / 2 : i * (W - m.l - m.r) / (serieAtual.length - 1)); };
    var y = function (v) { return m.t + (1 - v / max) * (H - m.t - m.b); };
    var h = "";
    for (var g = 0; g <= max + 0.001; g += passo) {
      h += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="rgba(233,226,212,.08)"/>';
      h += '<text x="' + (m.l - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end" font-size="11" fill="#8A857A">' + (W < 520 ? Math.round(g) : "R$ " + Math.round(g) + " mil") + "</text>";
    }
    var cada = serieAtual.length > 6 && W < 520 ? 2 : 1;
    serieAtual.forEach(function (d, i) {
      if (i % cada === 0 || i === serieAtual.length - 1) h += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#8A857A">' + d.mes + "</text>";
    });
    var linha = serieAtual.map(function (d, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(d.v).toFixed(1); }).join(" ");
    var meta = serieAtual.map(function (d, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(d.meta).toFixed(1); }).join(" ");
    var area = linha + " L" + x(serieAtual.length - 1).toFixed(1) + " " + y(0) + " L" + x(0).toFixed(1) + " " + y(0) + " Z";
    h += '<defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8995A" stop-opacity=".22"/><stop offset="1" stop-color="#B8995A" stop-opacity="0"/></linearGradient></defs>';
    h += '<path d="' + area + '" fill="url(#gArea)"/>';
    h += '<path d="' + meta + '" fill="none" stroke="#8A857A" stroke-width="2" stroke-dasharray="5 5"/>';
    h += '<path class="linha-fat" d="' + linha + '" fill="none" stroke="#B8995A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    var ul = serieAtual[serieAtual.length - 1];
    h += '<circle cx="' + x(serieAtual.length - 1) + '" cy="' + y(ul.v) + '" r="4" fill="#B8995A" stroke="#1B1C1A" stroke-width="2"/>';
    h += '<line class="mira" x1="0" x2="0" y1="' + m.t + '" y2="' + (H - m.b) + '" stroke="rgba(233,226,212,.35)" opacity="0"/>';
    h += '<circle class="mira-ponto" r="5" fill="#B8995A" stroke="#1B1C1A" stroke-width="2" opacity="0"/>';
    h += '<rect class="alvo" x="' + m.l + '" y="' + m.t + '" width="' + (W - m.l - m.r) + '" height="' + (H - m.t - m.b) + '" fill="transparent" tabindex="0" aria-label="Faturamento mensal: use as setas para navegar"/>';
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.innerHTML = h;
    // anima o traço da linha
    var p = svg.querySelector(".linha-fat");
    if (p.getTotalLength && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.getBoundingClientRect(); p.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.2,.7,.2,1)"; p.style.strokeDashoffset = 0;
    }
    var alvo = svg.querySelector(".alvo"), mira = svg.querySelector(".mira"), mp = svg.querySelector(".mira-ponto");
    var foco = serieAtual.length - 1;
    function mostrar(i) {
      foco = i; var d = serieAtual[i];
      mira.setAttribute("x1", x(i)); mira.setAttribute("x2", x(i)); mira.setAttribute("opacity", 1);
      mp.setAttribute("cx", x(i)); mp.setAttribute("cy", y(d.v)); mp.setAttribute("opacity", 1);
      dica.textContent = "";
      var t = document.createElement("div"); t.className = "dica__titulo"; t.textContent = d.mes; dica.appendChild(t);
      [["", fmtMil(d.v), "Faturamento"], ["meta", fmtMil(d.meta), "Meta"]].forEach(function (r) {
        var ln = document.createElement("div"); ln.className = "dica__linha";
        var i_ = document.createElement("i"); if (r[0]) i_.className = r[0];
        var b = document.createElement("b"); b.textContent = r[1];
        var s = document.createElement("span"); s.textContent = r[2];
        ln.appendChild(i_); ln.appendChild(b); ln.appendChild(s); dica.appendChild(ln);
      });
      var left = x(i) + 14; if (left + 170 > W) left = x(i) - 184;
      dica.style.left = left + "px"; dica.style.top = Math.max(0, y(d.v) - 60) + "px";
      dica.classList.add("ativa");
    }
    function esconder() { mira.setAttribute("opacity", 0); mp.setAttribute("opacity", 0); dica.classList.remove("ativa"); }
    alvo.addEventListener("pointermove", function (e) {
      var r = svg.getBoundingClientRect(); var px = e.clientX - r.left;
      var i = Math.round((px - m.l) / ((W - m.l - m.r) / Math.max(1, serieAtual.length - 1)));
      mostrar(Math.max(0, Math.min(serieAtual.length - 1, i)));
    });
    alvo.addEventListener("pointerleave", esconder);
    alvo.addEventListener("focus", function () { mostrar(foco); });
    alvo.addEventListener("blur", esconder);
    alvo.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { mostrar(Math.min(serieAtual.length - 1, foco + 1)); e.preventDefault(); }
      if (e.key === "ArrowLeft") { mostrar(Math.max(0, foco - 1)); e.preventDefault(); }
    });
    // tabela acessível
    var tb = document.getElementById("tabela-linha");
    tb.textContent = "";
    serieAtual.forEach(function (d) {
      var tr = document.createElement("tr");
      [d.mes, fmtMil(d.v), fmtMil(d.meta)].forEach(function (v, k) { var td = document.createElement("td"); td.textContent = v; if (k) td.className = "num"; tr.appendChild(td); });
      tb.appendChild(tr);
    });
  }
  function metaDe(l, cats) { return Math.round(totalMes(DADOS[Math.max(0, DADOS.indexOf(l) - 1)], cats) * 1.05); }
  function escalaBonita(max) { var e = Math.pow(10, Math.floor(Math.log10(max / 4))); var f = max / 4 / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }

  /* ---------- Barras por categoria ---------- */
  function desenharBarras(r) {
    var caixaB = document.getElementById("barras");
    var tot = CATS.map(function (c) { return { c: c, v: r.atual.reduce(function (s, l) { return s + l.cats[c.id]; }, 0) }; })
      .sort(function (a, b) { return b.v - a.v; });
    var max = tot[0].v;
    caixaB.textContent = "";
    tot.forEach(function (t) {
      var bt = document.createElement("button");
      bt.type = "button"; bt.className = "barra";
      if (selCat.value !== "todas" && selCat.value !== t.c.id) bt.classList.add("apagada");
      bt.setAttribute("aria-label", t.c.nome + ": " + fmtMil(t.v) + ". Clique para filtrar");
      var n = document.createElement("span"); n.className = "barra__nome"; n.textContent = t.c.nome;
      var tr = document.createElement("span"); tr.className = "barra__trilho";
      var vv = document.createElement("span"); vv.className = "barra__valor"; tr.appendChild(vv);
      var num = document.createElement("span"); num.className = "barra__num"; num.textContent = Math.round(t.v).toLocaleString("pt-BR") + " mil";
      bt.appendChild(n); bt.appendChild(tr); bt.appendChild(num);
      bt.addEventListener("click", function () { selCat.value = selCat.value === t.c.id ? "todas" : t.c.id; atualizar(); });
      caixaB.appendChild(bt);
      requestAnimationFrame(function () { requestAnimationFrame(function () { vv.style.width = (t.v / max * 100).toFixed(1) + "%"; }); });
    });
  }

  /* ---------- Estoque ---------- */
  var ICONES = {
    critico: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6v3.5M8 11.5v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    atencao: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.5 1.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m5 8.2 2 2 4-4.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function desenharEstoque(r) {
    var tb = document.getElementById("tabela-estoque");
    var linhas = ESTOQUE.filter(function (e) { return selCat.value === "todas" || e.cat === selCat.value; })
      .map(function (e) { var dias = e.saldo / e.venda; return { e: e, dias: dias, sit: dias < 7 ? "critico" : dias < 15 ? "atencao" : "ok" }; })
      .sort(function (a, b) { return a.dias - b.dias; });
    tb.textContent = "";
    var nomes = { critico: "Repor agora", atencao: "Repor em breve", ok: "Estoque bom" };
    linhas.forEach(function (l) {
      var tr = document.createElement("tr");
      var c1 = document.createElement("td"); c1.textContent = l.e.produto;
      var c2 = document.createElement("td"); c2.className = "num"; c2.textContent = l.e.saldo.toLocaleString("pt-BR");
      var c3 = document.createElement("td"); c3.className = "num"; c3.textContent = l.e.venda.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
      var c4 = document.createElement("td"); c4.className = "num"; c4.textContent = Math.round(l.dias) + " dias";
      var c5 = document.createElement("td");
      var s = document.createElement("span"); s.className = "situacao situacao--" + l.sit; s.innerHTML = ICONES[l.sit];
      s.appendChild(document.createTextNode(nomes[l.sit])); c5.appendChild(s);
      [c1, c2, c3, c4, c5].forEach(function (c) { tr.appendChild(c); });
      tb.appendChild(tr);
    });
  }

  var ultimo;
  function atualizar() {
    painel.classList.add("recarregando");
    setTimeout(function () {
      ultimo = calcular();
      pintarKpis(ultimo); desenharLinha(ultimo); desenharBarras(ultimo); desenharEstoque(ultimo);
      painel.classList.remove("recarregando");
    }, 180);
  }
  selPeriodo.addEventListener("change", atualizar);
  selCat.addEventListener("change", atualizar);
  var ro = new ResizeObserver(function () { if (ultimo) desenharLinha(ultimo); });
  ro.observe(caixa);
  ultimo = calcular();
  pintarKpis(ultimo); desenharLinha(ultimo); desenharBarras(ultimo); desenharEstoque(ultimo);
})();
