/* Samoria — comportamento do site (sem dependências) */
(function () {
  "use strict";
  var C = window.SAMORIA_CONFIG || {};
  var doc = document.documentElement;

  /* ---------- Contatos vindos do config.js ---------- */
  function formatarFone(n) {
    var d = String(n).replace(/\D/g, "").replace(/^55/, "");
    if (d.length === 11) return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
    if (d.length === 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return n;
  }
  function linkWhatsApp(texto) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(texto || C.whatsappTexto || "");
  }
  if (C.whatsapp) {
    document.querySelectorAll("[data-whatsapp]").forEach(function (a) { a.href = linkWhatsApp(); });
    document.querySelectorAll("[data-whatsapp-numero]").forEach(function (a) { a.textContent = formatarFone(C.whatsapp); });
  }
  if (C.email) {
    document.querySelectorAll("[data-email]").forEach(function (a) { a.href = "mailto:" + C.email; a.textContent = C.email; });
  }
  document.querySelectorAll("[data-linkedin]").forEach(function (a) {
    if (C.linkedin) a.href = C.linkedin; else (a.closest("li") || a).hidden = true;
  });
  if (C.instagram) {
    document.querySelectorAll("[data-instagram]").forEach(function (a) { a.href = C.instagram; });
    document.querySelectorAll("[data-instagram-item]").forEach(function (li) { li.hidden = false; });
  }
  if (C.mostrarPrecos === false) doc.classList.add("sem-precos");
  document.querySelectorAll("[data-ano]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Google Analytics (só se configurado) ---------- */
  if (C.gaId && /^G-[A-Z0-9]+$/.test(C.gaId)) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + C.gaId;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", C.gaId, { anonymize_ip: true });
  }
  function evento(nome, dados) { if (window.gtag) window.gtag("event", nome, dados || {}); }
  document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
    a.addEventListener("click", function () { evento("clique_whatsapp"); });
  });

  /* ---------- Cabeçalho: sólido ao rolar ---------- */
  var topo = document.querySelector("[data-topo]");
  function atualizarTopo() { if (topo && !topo.classList.contains("topo--fixo")) topo.classList.toggle("topo--solido", window.scrollY > 24); }
  atualizarTopo();
  window.addEventListener("scroll", atualizarTopo, { passive: true });

  /* ---------- Menu mobile ---------- */
  var botao = document.querySelector("[data-menu-botao]");
  var menu = document.getElementById("menu");
  function fecharMenu() {
    if (!botao) return;
    doc.classList.remove("menu-aberto");
    botao.setAttribute("aria-expanded", "false");
    botao.querySelector(".sr").textContent = "Abrir menu";
  }
  if (botao && menu) {
    botao.addEventListener("click", function () {
      var aberto = doc.classList.toggle("menu-aberto");
      botao.setAttribute("aria-expanded", String(aberto));
      botao.querySelector(".sr").textContent = aberto ? "Fechar menu" : "Abrir menu";
      if (aberto) { var p = menu.querySelector("a"); if (p) p.focus(); }
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) fecharMenu(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && doc.classList.contains("menu-aberto")) { fecharMenu(); botao.focus(); }
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", function (m) { if (m.matches) fecharMenu(); });
  }

  /* ---------- Item do menu da seção atual ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.menu__lista a[href^="#"]'));
  var secoes = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && secoes.length) {
    var obsMenu = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute("href") === "#" + e.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secoes.forEach(function (s) { obsMenu.observe(s); });
  }

  /* ---------- Motion: entradas, linhas e desenhos ---------- */
  var reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Elementos em grupo entram em sequência (atraso por posição)
  var grupos = [
    ".frente", ".servico", ".pilar", ".compromissos__lista li", ".projeto",
    ".condicoes__lista li", ".regiao__cidades li", ".etapa", ".canais li", ".atalhos a",
    ".retrato", ".porque__marca"
  ];
  grupos.forEach(function (sel) {
    var vistos = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      var pai = el.parentElement;
      var i = vistos.get(pai) || 0;
      vistos.set(pai, i + 1);
      el.setAttribute("data-anim", "");
      el.style.setProperty("--d", Math.min(i, 6) * 90 + "ms");
    });
  });
  // Ícones das soluções: prepara o traço para ser desenhado
  document.querySelectorAll(".frente__arte svg *").forEach(function (p) {
    if (typeof p.getTotalLength !== "function") return;
    try { var L = Math.ceil(p.getTotalLength()); p.style.setProperty("--l", L); p.classList.add("traco"); } catch (e) {}
  });
  var alvos = document.querySelectorAll("[data-revelar], [data-etapas], [data-anim]");
  if ("IntersectionObserver" in window && !reduzir) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    alvos.forEach(function (el) { obs.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add("visivel"); });
  }

  // Linhas do topo acompanham o ponteiro (só desktop, sem "reduzir movimento")
  var feixe = document.querySelector(".hero__linhas");
  if (feixe && !reduzir && window.matchMedia("(pointer: fine)").matches) {
    var alvoX = 0, alvoY = 0, x = 0, y = 0, rodando = false;
    function passo() {
      x += (alvoX - x) * 0.06; y += (alvoY - y) * 0.06;
      feixe.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      if (Math.abs(alvoX - x) > 0.1 || Math.abs(alvoY - y) > 0.1) requestAnimationFrame(passo); else rodando = false;
    }
    window.addEventListener("pointermove", function (e) {
      if (window.scrollY > window.innerHeight) return;
      alvoX = (e.clientX / window.innerWidth - 0.5) * -24;
      alvoY = (e.clientY / window.innerHeight - 0.5) * -16;
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    }, { passive: true });
  }

  // Barra fina de progresso de leitura no topo
  var barra = document.createElement("div");
  barra.className = "progresso"; barra.setAttribute("aria-hidden", "true");
  document.body.appendChild(barra);
  function progresso() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ")";
  }
  progresso();
  window.addEventListener("scroll", progresso, { passive: true });
  window.addEventListener("resize", progresso);

  /* ---------- Filtro de projetos ---------- */
  var filtros = document.querySelectorAll("[data-filtro]");
  var vitrine = document.querySelector("[data-vitrine]");
  var vazio = document.querySelector("[data-vitrine-vazio]");
  filtros.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filtro");
      filtros.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      var visiveis = 0;
      vitrine.querySelectorAll(".projeto").forEach(function (p) {
        var mostra = f === "todos" || p.getAttribute("data-categoria") === f;
        p.hidden = !mostra;
        if (mostra) visiveis++;
      });
      vitrine.classList.toggle("filtrada", f !== "todos");
      if (vazio) vazio.hidden = visiveis > 0;
    });
  });

  /* ---------- Formulário de contato ---------- */
  var form = document.querySelector("[data-formulario]");
  if (!form) return;
  var status = form.querySelector("[data-status]");
  var regras = {
    nome: function (v) { return v.trim().length >= 2 || "Informe seu nome."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Informe um e-mail válido, como nome@empresa.com.br."; },
    whatsapp: function (v) { var d = v.replace(/\D/g, ""); return (d.length >= 10 && d.length <= 13) || "Informe o WhatsApp com DDD."; },
    solucao: function (v) { return !!v || "Escolha o tipo de solução."; },
    mensagem: function (v) { return v.trim().length >= 10 || "Conte um pouco mais sobre o que você precisa."; }
  };
  function validar(campo) {
    var regra = regras[campo.name];
    if (!regra) return true;
    var r = regra(campo.value);
    var erro = document.getElementById(campo.id + "-erro");
    var ok = r === true;
    campo.setAttribute("aria-invalid", ok ? "false" : "true");
    if (erro) { erro.textContent = ok ? "" : r; if (!ok) campo.setAttribute("aria-describedby", erro.id); else campo.removeAttribute("aria-describedby"); }
    return ok;
  }
  form.querySelectorAll("input, select, textarea").forEach(function (c) {
    c.addEventListener("blur", function () { if (c.value) validar(c); });
    c.addEventListener("input", function () { if (c.getAttribute("aria-invalid") === "true") validar(c); });
  });
  var tel = form.querySelector("[name=whatsapp]");
  tel.addEventListener("input", function () {
    var d = tel.value.replace(/\D/g, "").slice(0, 11);
    if (d.length > 6) tel.value = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
    else if (d.length > 2) tel.value = "(" + d.slice(0, 2) + ") " + d.slice(2);
  });

  function mostrar(msg, tipo) { status.textContent = msg; status.className = "formulario__status campo--largo " + tipo; }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var campos = Array.prototype.slice.call(form.querySelectorAll("input, select, textarea"));
    var invalidos = campos.filter(function (c) { return !validar(c); });
    if (invalidos.length) { invalidos[0].focus(); mostrar("Revise os campos destacados.", "erro"); return; }

    var d = {};
    campos.forEach(function (c) { d[c.name] = c.value.trim(); });
    var botaoEnviar = form.querySelector("button[type=submit]");

    if (C.formEndpoint) {
      botaoEnviar.disabled = true;
      mostrar("Enviando…", "");
      fetch(C.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ origem: location.href }, d)) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); })
        .then(function () { form.reset(); mostrar("Mensagem enviada. Retornamos em até 1 dia útil.", "ok"); evento("formulario_enviado"); })
        .catch(function () { mostrar("Não foi possível enviar agora. Tente pelo WhatsApp ou pelo e-mail " + C.email + ".", "erro"); })
        .then(function () { botaoEnviar.disabled = false; });
      return;
    }

    var texto = "Olá! Vim pelo site da Samoria.\n\n" +
      "*Nome:* " + d.nome + "\n" +
      (d.empresa ? "*Empresa:* " + d.empresa + "\n" : "") +
      "*E-mail:* " + d.email + "\n" +
      "*WhatsApp:* " + d.whatsapp + "\n" +
      "*Solução:* " + d.solucao + "\n\n" + d.mensagem;
    window.open(linkWhatsApp(texto), "_blank", "noopener");
    mostrar("Abrimos o WhatsApp com a sua mensagem pronta. É só tocar em enviar.", "ok");
    evento("formulario_enviado", { canal: "whatsapp" });
  });
})();
