/* Demonstração de IA que lê documentos e mensagens — simulação por regras.
   Num projeto real, a leitura é feita por um modelo de IA, que entende textos
   bem mais variados; aqui as regras só imitam o resultado para fins de demonstração. */
(function () {
  "use strict";
  var EXEMPLOS = {
    pedido: {
      titulo: "Pedido que chegou pelo WhatsApp",
      texto: "Boa tarde! Aqui é o João da Fazenda Santa Rita.\nQuero 20 sacos de cimento, 3 rolos de cabo 2,5 e 2 galões de tinta branca.\nPode entregar na quinta (11/12)? Meu telefone é (64) 99999-0000.\nVou pagar no pix.",
      destino: "Pedido lançado na planilha de pedidos e aviso enviado para a equipe do estoque separar os itens."
    },
    nota: {
      titulo: "Nota fiscal de fornecedor",
      texto: "DISTRIBUIDORA EXEMPLO LTDA\nCNPJ: 12.345.678/0001-90\nNOTA FISCAL Nº 004512   Série 1\nEmissão: 28/11/2026   Vencimento: 28/12/2026\n\nDescrição                      Qtd    Valor\nDisjuntor bipolar 40A           30    R$ 1.170,00\nCabo flexível 2,5mm (rolo)      12    R$ 2.388,00\n\nVALOR TOTAL DA NOTA: R$ 3.558,00",
      destino: "Conta a pagar criada para 28/12/2026 e entrada dos produtos registrada no estoque."
    },
    mensagem: {
      titulo: "Mensagem de cliente",
      texto: "Comprei uma furadeira com vocês semana passada e ela parou de funcionar hoje. Estou bem chateado. Quero trocar, mas não tenho mais a caixa. O que eu faço?",
      destino: "Mensagem encaminhada para o pós-venda, com prioridade média e resposta sugerida pronta para revisar."
    }
  };

  var LEITORES = {
    pedido: function (t) {
      var campos = [], marcas = [];
      var cli = /aqui (?:é|e) (?:o |a )?([^.,\n!]+)/i.exec(t);
      if (cli) { campos.push(["Cliente", cli[1].trim()]); marcas.push(cli[1]); }
      var itens = [], re = /(\d+)\s+(sacos?|rolos?|gal(?:ões|ão|oes|ao)|unidades?|metros?|caixas?|barras?|latas?|pacotes?)\s+de\s+([^.\n]+?)(?=,(?!\d)|\s+e\s+\d|\.(?!\d)|\?|\n|$)/gi, m;
      while ((m = re.exec(t))) { itens.push(m[1] + " × " + m[2] + " de " + m[3].trim()); marcas.push(m[0]); }
      campos.push(["Itens", itens.length ? itens.join("\n") : ""]);
      var data = /\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/.exec(t);
      campos.push(["Entrega", data ? data[1] : ""]); if (data) marcas.push(data[1]);
      var tel = /\(?\d{2}\)?\s?9?\d{4}-?\d{4}/.exec(t);
      campos.push(["Telefone", tel ? tel[0] : ""]); if (tel) marcas.push(tel[0]);
      var pg = /\b(pix|dinheiro|cart[ãa]o|boleto)\b/i.exec(t);
      campos.push(["Pagamento", pg ? pg[1].charAt(0).toUpperCase() + pg[1].slice(1).toLowerCase() : ""]); if (pg) marcas.push(pg[0]);
      return { campos: campos, marcas: marcas };
    },
    nota: function (t) {
      var campos = [], marcas = [];
      var forn = t.split("\n").map(function (l) { return l.trim(); }).filter(Boolean)[0] || "";
      campos.push(["Fornecedor", forn]); if (forn) marcas.push(forn);
      var cnpj = /\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/.exec(t); campos.push(["CNPJ", cnpj ? cnpj[0] : ""]); if (cnpj) marcas.push(cnpj[0]);
      var num = /N[º°o]\.?\s*(\d+)/i.exec(t); campos.push(["Número da nota", num ? num[1] : ""]); if (num) marcas.push(num[0]);
      var em = /emiss[ãa]o:?\s*(\d{2}\/\d{2}\/\d{4})/i.exec(t); campos.push(["Emissão", em ? em[1] : ""]); if (em) marcas.push(em[1]);
      var ve = /vencimento:?\s*(\d{2}\/\d{2}\/\d{4})/i.exec(t); campos.push(["Vencimento", ve ? ve[1] : ""]); if (ve) marcas.push(ve[1]);
      var tot = /total[^\n]*?(R\$\s*[\d.]+,\d{2})/i.exec(t); campos.push(["Valor total", tot ? tot[1] : ""]); if (tot) marcas.push(tot[1]);
      var itens = t.split("\n").filter(function (l) { return /\s\d+\s+R\$\s*[\d.]+,\d{2}\s*$/.test(l) && !/total/i.test(l); })
        .map(function (l) { var p = /^(.*?)\s{2,}(\d+)\s+(R\$\s*[\d.]+,\d{2})/.exec(l.trim()); return p ? p[2] + " × " + p[1] + " (" + p[3] + ")" : l.trim(); });
      campos.push(["Itens", itens.join("\n")]);
      return { campos: campos, marcas: marcas };
    },
    mensagem: function (t) {
      var s = t.toLowerCase(), marcas = [];
      function tem(lista) { return lista.filter(function (k) { if (s.indexOf(k) >= 0) { var i = s.indexOf(k); marcas.push(t.substr(i, k.length)); return true; } return false; }).length; }
      var assunto = tem(["trocar", "troca", "devolver", "parou de funcionar", "defeito", "quebrou"]) ? "Troca ou garantia"
        : tem(["entrega", "chegou", "atras"]) ? "Entrega" : tem(["preço", "orçamento", "quanto"]) ? "Orçamento" : "Dúvida geral";
      var humor = tem(["chateado", "absurdo", "péssimo", "pessimo", "irritado", "decepcionado"]) ? "Insatisfeito" : tem(["obrigad", "ótimo", "otimo", "adorei"]) ? "Satisfeito" : "Neutro";
      var prior = humor === "Insatisfeito" ? "Média: responder hoje" : "Normal";
      var setor = assunto === "Troca ou garantia" ? "Pós-venda" : assunto === "Entrega" ? "Logística" : assunto === "Orçamento" ? "Vendas" : "Atendimento";
      var sugestao = assunto === "Troca ou garantia"
        ? "Olá! Sinto muito pelo problema com a furadeira. A troca pode ser feita mesmo sem a caixa: basta trazer o produto e a nota (ou o número do pedido) até a loja. Se preferir, buscamos o produto aí. Posso agendar?"
        : "Olá! Obrigado pela mensagem. Já estou verificando e te retorno em seguida.";
      return { campos: [["Assunto", assunto], ["Como o cliente está", humor], ["Prioridade", prior], ["Encaminhar para", setor], ["Resposta sugerida", sugestao]], marcas: marcas };
    }
  };

  var tipo = "pedido";
  var doc = document.getElementById("documento");
  var area = document.getElementById("doc-texto");
  var realce = document.getElementById("doc-realce");
  var campos = document.getElementById("campos");
  var vazio = document.getElementById("resultado-vazio");
  var destino = document.getElementById("destino");
  var tituloRes = document.getElementById("resultado-titulo");
  var botaoLer = document.getElementById("botao-ler");
  var botaoEditar = document.getElementById("botao-editar");
  var reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function escolher(t) {
    tipo = t;
    document.querySelectorAll("[data-exemplo]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-exemplo") === t)); });
    area.value = EXEMPLOS[t].texto;
    editar();
    limpar();
  }
  function limpar() {
    campos.textContent = ""; destino.hidden = true; vazio.hidden = false;
    tituloRes.textContent = "O que a IA encontrou";
  }
  function editar() { area.hidden = false; realce.hidden = true; botaoEditar.hidden = true; area.focus({ preventScroll: true }); }

  function escapar(s) { return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function realcar(texto, marcas) {
    var h = escapar(texto);
    marcas.filter(Boolean).sort(function (a, b) { return b.length - a.length; }).forEach(function (m) {
      var e = escapar(m);
      var i = h.indexOf(e);
      if (i >= 0 && h.lastIndexOf("<mark", i) <= h.lastIndexOf("</mark>", i)) h = h.slice(0, i) + "<mark>" + e + "</mark>" + h.slice(i + e.length);
    });
    return h;
  }

  function ler() {
    var texto = area.value;
    if (!texto.trim()) { area.focus(); return; }
    var r = LEITORES[tipo](texto);
    limpar(); vazio.hidden = true;
    area.hidden = true; realce.hidden = false; botaoEditar.hidden = false;
    realce.innerHTML = realcar(texto, r.marcas);
    doc.classList.remove("lendo"); void doc.offsetWidth; doc.classList.add("lendo");
    tituloRes.textContent = "Lendo o documento…";
    botaoLer.disabled = true;
    var atraso = reduzir ? 0 : 220;
    r.campos.forEach(function (c, i) {
      setTimeout(function () {
        var linha = document.createElement("div"); linha.className = "campo-ia" + (c[1] ? "" : " campo-ia--vazio");
        var dt = document.createElement("dt"); dt.textContent = c[0];
        var dd = document.createElement("dd"); dd.style.whiteSpace = "pre-line"; dd.textContent = c[1] || "não encontrado no texto";
        linha.appendChild(dt); linha.appendChild(dd); campos.appendChild(linha);
      }, (reduzir ? 0 : 700) + i * atraso);
    });
    setTimeout(function () {
      tituloRes.textContent = "O que a IA encontrou";
      destino.textContent = "Próximo passo automático: " + EXEMPLOS[tipo].destino;
      destino.hidden = false; botaoLer.disabled = false;
    }, (reduzir ? 0 : 700) + r.campos.length * atraso + 150);
  }

  document.querySelectorAll("[data-exemplo]").forEach(function (b) { b.addEventListener("click", function () { escolher(b.getAttribute("data-exemplo")); }); });
  botaoLer.addEventListener("click", ler);
  botaoEditar.addEventListener("click", editar);
  area.addEventListener("input", limpar);
  escolher("pedido");
  area.blur();
})();
