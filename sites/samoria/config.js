/*
  Configurações do site da Samoria — edite aqui, sem mexer no resto do código.

  whatsapp       número com DDI e DDD, só dígitos (ex.: 5562996200224)
  whatsappTexto  mensagem que já aparece escrita quando a pessoa clica no WhatsApp
  email          e-mail de contato exibido no site
  linkedin       link do LinkedIn (deixe "" para esconder)
  instagram      link do Instagram (deixe "" para esconder)
  formEndpoint   endereço que recebe o formulário em JSON (ex.: um webhook do n8n ou um CRM).
                 Vazio = o formulário abre o WhatsApp com a mensagem já preenchida.
  mostrarPrecos  true = mostra os valores na página de serviços; false = mostra "Sob consulta"
  gaId           ID do Google Analytics 4 (ex.: "G-XXXXXXX"). Vazio = sem Analytics.
*/
window.SAMORIA_CONFIG = {
  whatsapp: "5562996200224",
  whatsappTexto: "Olá! Vim pelo site da Samoria e gostaria de conversar sobre uma solução para a minha empresa.",
  email: "contato@samoria.com.br",
  linkedin: "https://www.linkedin.com/in/samuel-barbosa-soares/",
  instagram: "",
  formEndpoint: "",
  mostrarPrecos: true,
  gaId: ""
};
