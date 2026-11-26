/* ============================================================
   eVigia — CONFIGURAÇÃO DO SITE
   Edite só este arquivo para trocar contato, preços e checkout.
   ============================================================ */
window.EVIGIA = {
  // WhatsApp comercial (só números, com DDI 55). TROCAR.
  whatsapp: "5500000000000",
  email: "contato@evigia.com.br",
  instagram: "evigia",

  /* Preço por máquina.
     monthly = valor por mês no plano mensal.
     yearly  = valor cobrado por ano no plano anual (15% de desconto, arredondado).
     O valor "por mês" do anual é mostrado como yearly / 12.
     Estes números precisam ser iguais aos cadastrados no gateway. */
  plans: {
    essencial:    { name: "Essencial",    monthly: 19.9, yearly: 202.8 },  // 16,90/mês
    profissional: { name: "Profissional", monthly: 29.9, yearly: 304.8 },  // 25,40/mês
    total:        { name: "Total",        monthly: 39.9, yearly: 406.8 },  // 33,90/mês
  },

  /* GATEWAY DE PAGAMENTO
     Quando tiver o gateway (Asaas, Mercado Pago, Pagar.me...),
     cole aqui o link de checkout de cada plano/ciclo.
     Enquanto estiver vazio (""), o botão abre o WhatsApp com o plano escolhido. */
  checkout: {
    essencial:    { mensal: "", anual: "" },
    profissional: { mensal: "", anual: "" },
    total:        { mensal: "", anual: "" },
  },
};
