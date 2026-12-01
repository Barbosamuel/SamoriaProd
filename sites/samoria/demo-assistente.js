/* Demonstração do atendente virtual — loja fictícia, respostas por regras.
   Num projeto real, a etapa "entender" usa um modelo de IA e a "consulta" lê
   a base de informações do cliente (produtos, preços, horários). */
(function () {
  "use strict";
  var LOJA = "Casa & Campo";
  var BASE = [
    { id: "horario", nome: "Horário de funcionamento", fonte: "Ficha da loja",
      chaves: ["horario", "horário", "abre", "fecha", "funciona", "aberto", "sabado", "sábado", "domingo", "feriado"],
      resp: "Estamos abertos de segunda a sexta, das 7h30 às 18h, e aos sábados, das 7h30 às 12h. Domingo e feriado a loja fica fechada. 😊" },
    { id: "endereco", nome: "Endereço e como chegar", fonte: "Ficha da loja",
      chaves: ["endereço", "endereco", "onde fica", "localização", "localizacao", "como chegar", "mapa"],
      resp: "Ficamos na Rua das Palmeiras, 120, no Centro. Tem estacionamento na frente da loja. Quer que eu mande a localização no mapa?" },
    { id: "produto", nome: "Consulta de produto e preço", fonte: "Tabela de produtos",
      chaves: ["cimento", "tem ", "preço", "preco", "quanto custa", "valor", "estoque", "disponível", "disponivel", "cabo", "tinta", "ração", "racao", "cloro"],
      resp: null },
    { id: "entrega", nome: "Entrega e frete", fonte: "Política de entrega",
      chaves: ["entrega", "entregam", "frete", "levar", "mandar", "delivery"],
      resp: "Entregamos na cidade e na zona rural próxima. Na cidade, a entrega é grátis para compras acima de R$ 300; abaixo disso, a taxa é de R$ 15. Para a zona rural, o valor depende da distância. Me diga o seu bairro ou a região que eu calculo. 🚚" },
    { id: "pagamento", nome: "Formas de pagamento", fonte: "Ficha da loja",
      chaves: ["pagamento", "pagar", "pix", "cartão", "cartao", "parcel", "boleto", "fiado", "crediário", "crediario"],
      resp: "Aceitamos Pix, dinheiro e cartão de débito e crédito. No crédito, parcelamos em até 3x sem juros para compras acima de R$ 200." },
    { id: "humano", nome: "Pedido para falar com uma pessoa", fonte: "Regra de atendimento",
      chaves: ["atendente", "pessoa", "humano", "falar com alguém", "falar com alguem", "gerente", "reclama", "problema", "troca", "devolu"],
      resp: null }
  ];
  var PRODUTOS = [
    { nomes: ["cimento"], txt: "Cimento CP-II 50 kg: R$ 38,90 o saco. Temos 42 sacos em estoque." },
    { nomes: ["cabo"], txt: "Cabo flexível 2,5 mm, rolo de 100 m: R$ 239,00. Temos em estoque nas cores azul, preto e vermelho." },
    { nomes: ["tinta"], txt: "Tinta acrílica fosca 18 L: a partir de R$ 189,00, em 12 cores. Posso te mandar a cartela de cores?" },
    { nomes: ["ração", "racao"], txt: "Ração bovina 40 kg: R$ 112,00. Temos 35 sacos em estoque." },
    { nomes: ["cloro"], txt: "Cloro granulado 10 kg: R$ 154,00. Estamos com poucas unidades, vale garantir o seu. 😉" }
  ];

  var msgs = document.getElementById("chat-msgs");
  var form = document.getElementById("chat-form");
  var campo = document.getElementById("chat-campo");
  var passos = [document.getElementById("passo-1"), document.getElementById("passo-2"), document.getElementById("passo-3")];
  var reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ocupado = false;

  function hora() { var d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function adicionar(texto, tipo) {
    var m = document.createElement("div");
    m.className = "msg msg--" + tipo;
    m.appendChild(document.createTextNode(texto));
    if (tipo !== "sistema") { var t = document.createElement("time"); t.textContent = hora(); m.appendChild(t); }
    msgs.appendChild(m);
    msgs.scrollTop = msgs.scrollHeight;
  }
  function normal(s) { return " " + s.toLowerCase() + " "; }

  function entender(texto) {
    var t = normal(texto), melhor = null, pontos = 0;
    BASE.forEach(function (b) {
      var p = b.chaves.reduce(function (s, k) { return s + (t.indexOf(k) >= 0 ? k.length : 0); }, 0);
      if (b.id === "humano" && p) p += 50; // pedido de pessoa tem prioridade
      if (p > pontos) { pontos = p; melhor = b; }
    });
    return melhor;
  }
  function responder(texto) {
    var b = entender(texto);
    var resposta, fonte, acao;
    if (!b) {
      resposta = "Hum, essa eu não sei responder com certeza. Vou chamar alguém da equipe para te ajudar, tudo bem? Enquanto isso, se quiser, me conte mais detalhes. 🙂";
      fonte = "nada encontrado na base"; acao = "Passa para um atendente, com o resumo da conversa";
      return { intencao: "Não identificada", fonte: fonte, resposta: resposta, acao: acao, humano: true };
    }
    if (b.id === "produto") {
      var t = normal(texto);
      var p = PRODUTOS.filter(function (x) { return x.nomes.some(function (n) { return t.indexOf(n) >= 0; }); })[0];
      resposta = p ? p.txt + "\nQuer que eu separe para você?" : "Me diz qual produto você procura que eu confiro o preço e se tem em estoque. 😊";
      return { intencao: b.nome, fonte: b.fonte, resposta: resposta, acao: "Responde sozinho" };
    }
    if (b.id === "humano") {
      return { intencao: b.nome, fonte: b.fonte, resposta: "Claro! Já chamei a Ana, da nossa equipe. Ela vai continuar a conversa por aqui em instantes.", acao: "Passa para um atendente, com o resumo da conversa", humano: true };
    }
    return { intencao: b.nome, fonte: b.fonte, resposta: b.resp, acao: "Responde sozinho" };
  }

  function marcarPasso(i, texto) {
    passos.forEach(function (p, k) { p.classList.toggle("ativo", k <= i); });
    if (texto) { var c = passos[i].querySelector("code"); if (c) c.textContent = texto; }
  }
  function esperar(ms) { return new Promise(function (r) { setTimeout(r, reduzir ? 0 : ms); }); }

  function conversar(texto) {
    if (ocupado || !texto.trim()) return;
    ocupado = true;
    adicionar(texto.trim(), "cli");
    var r = responder(texto);
    marcarPasso(-1);
    var dig = document.createElement("div"); dig.className = "digitando"; dig.setAttribute("aria-label", "digitando");
    dig.innerHTML = "<i></i><i></i><i></i>";
    esperar(250).then(function () {
      marcarPasso(0, r.intencao);
      msgs.appendChild(dig); msgs.scrollTop = msgs.scrollHeight;
      return esperar(650);
    }).then(function () {
      marcarPasso(1, r.fonte);
      return esperar(650);
    }).then(function () {
      marcarPasso(2, r.acao);
      dig.remove();
      adicionar(r.resposta, "bot");
      if (r.humano) return esperar(500).then(function () { adicionar("Conversa transferida para a equipe da " + LOJA + ".", "sistema"); });
    }).then(function () { ocupado = false; });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); var t = campo.value; campo.value = ""; conversar(t); });
  document.querySelectorAll("[data-pergunta]").forEach(function (b) {
    b.addEventListener("click", function () { conversar(b.getAttribute("data-pergunta")); });
  });
  adicionar("Olá! Eu sou o assistente virtual da " + LOJA + ". Posso te ajudar com produtos, preços, horários, entregas e formas de pagamento. Como posso ajudar?", "bot");
})();
