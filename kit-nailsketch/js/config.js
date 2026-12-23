/* =====================================================================
   NailSketch — CONFIGURAÇÃO DA PÁGINA (edite só este arquivo)
   ---------------------------------------------------------------------
   Regra geral: deixe `null` tudo o que ainda NÃO foi confirmado.
   - Na prévia de desenvolvimento (localhost, arquivo local ou ?previa=1)
     os itens pendentes aparecem sinalizados em amarelo.
   - Na página pública, itens `null` ou `confirmado: false` ficam ocultos.
   ===================================================================== */
window.NAILSKETCH = {

  /* ---------- BARRA DO TOPO --------------------------------------------
     `sempre: true` mostra a barra o tempo todo com o texto abaixo.
     Com `sempre: false`, ela só aparece entre `inicio` e `fim`
     (ex.: "2026-12-01T23:59:59-03:00"). */
  oferta: {
    sempre: true,
    texto: "ATENÇÃO: OFERTA VÁLIDA APENAS HOJE",
    inicio: null,
    fim: null
  },

  /* ---------- PREÇO -----------------------------------------------------
     Ex.: { atual: "R$ 19,90", de: "R$ 47,00", parcelamento: "ou 3x de R$ 7,13" }
     `de` e `parcelamento` são opcionais. */
  preco: {
    atual: "R$ 12,90",
    de: null,
    parcelamento: null
  },

  /* ---------- CHECKOUT --------------------------------------------------
     Link completo do checkout. Enquanto for null, o botão de compra fica
     desativado. Os parâmetros UTM da URL da página são repassados. */
  checkoutUrl: "https://pay.wiapy.com/YVWwzG6pPZq",

  /* ---------- ENTREGA ---------------------------------------------------
     Como a cliente recebe os PDFs. Ex.: "Por e-mail, logo após a
     confirmação do pagamento." */
  entrega: "Você recebe os arquivos em PDF por e-mail e WhatsApp após a confirmação do pagamento.",

  /* ---------- GARANTIA --------------------------------------------------
     Ex.: { dias: 7, texto: "Se não gostar, peça o reembolso em até 7 dias
     após a compra pelo mesmo canal do checkout." } */
  garantia: { dias: 7, texto: "Se o material não atender às suas expectativas, você pode pedir o reembolso em até 7 dias após a compra." },

  /* ---------- SUPORTE (opcional) ----------------------------------------
     Ex.: "contato@seudominio.com.br" ou link de WhatsApp. */
  suporte: null,

  /* ---------- COLEÇÕES --------------------------------------------------
     `capa` e `imagem` são nomes-base de arquivos em /kit-nailsketch/img/colecoes/
     (existem as versões -800, -1400 e -2100 .webp). A capa aparece em
     destaque; as cartelas aparecem logo abaixo como prévia do interior.
     Coleção sem capa e sem cartelas aparece como espaço pendente na prévia. */
  colecoes: [
    { nome: "Ano Novo 2027", capa: "capa-ano-novo", cor: "#1b2440", cartelas: [
      { titulo: "Celebração", imagem: "ano-novo-celebracao" },
      { titulo: "Escritas & Brilhos", imagem: "ano-novo-escritas-brilhos" }
    ]},
    { nome: "Místico", capa: "capa-mistico", cor: "#3a2d6b", cartelas: [] },
    { nome: "Mix de Desenhos", capa: "capa-mix-de-desenhos", cor: "#6d2f78", cartelas: [] },
    { nome: "Mundo Encantado", capa: "capa-mundo-encantado", cor: "#3a5fa8", cartelas: [
      { titulo: "Linhas & Francesinhas", imagem: "mundo-encantado-linhas-francesinhas" }
    ]},
    { nome: "Namorados", capa: "capa-namorados", cor: "#6e1f33", cartelas: [
      { titulo: "Romance", imagem: "namorados-romance" }
    ]},
    { nome: "Natal", capa: "capa-natal", cor: "#7e1f26", cartelas: [
      { titulo: "Símbolos de Natal", imagem: "natal-simbolos" },
      { titulo: "Doces & Inverno", imagem: "natal-doces-inverno" }
    ]},
    { nome: "Raminhos", capa: "capa-raminhos", cor: "#4b6545", cartelas: [
      { titulo: "Florzinhas", imagem: "raminhos-florzinhas" }
    ]},
    { nome: "Verão", capa: "capa-verao", cor: "#24676e", cartelas: [
      { titulo: "Frutas & Drinks", imagem: "verao-frutas-drinks" }
    ]}
  ],

  /* ---------- BÔNUS -----------------------------------------------------
     Troque `confirmado` para true somente quando o bônus fizer parte da
     oferta. Bônus não confirmados aparecem apenas na prévia.
     `imagem`: capa do bônus (arquivo). `arte`: capa desenhada pela página
     ("aplicar" ou "caderno") para bônus sem imagem própria.
     `detalhe`: linha curta opcional (ex.: "6 folhas · 144 artes"). */
  bonus: [
    { numero: "01", imagem: "/kit-nailsketch/img/bonus/bonus-docinhos.webp", confirmado: true,
      titulo: "COLEÇÃO DOCINHOS",
      detalhe: "6 folhas · 144 artes",
      descricao: "Brigadeiro, donut, macaron, bolo e pudim." },
    { numero: "02", imagem: "/kit-nailsketch/img/bonus/bonus-frutas.webp", confirmado: true,
      titulo: "COLEÇÃO FRUTAS",
      detalhe: "6 folhas · 144 artes",
      descricao: "Morango, abacaxi, caju, jabuticaba e fatias." },
    { numero: "03", imagem: "/kit-nailsketch/img/bonus/bonus-lanches.webp", confirmado: true,
      titulo: "COLEÇÃO LANCHES",
      detalhe: "6 folhas · 144 artes",
      descricao: "Hambúrguer, batata frita, pizza, cachorro-quente, coxinha, pastel e milk-shake." },
    { numero: "04", imagem: "/kit-nailsketch/img/bonus/bonus-animais.webp", confirmado: true,
      titulo: "COLEÇÃO ANIMAIS",
      detalhe: "6 folhas · 144 artes",
      descricao: "Gatinhos, cachorros, girafa, macaco, tucano, flamingo e mais." }
  ],

  /* ---------- DEPOIMENTOS -----------------------------------------------
     Somente avaliações reais de clientes do NailSketch.
     Ex.: { nome: "Ana", cidade: "Recife/PE", texto: "..." }
     ou   { imagem: "img/depoimentos/print-01.webp", alt: "Mensagem da cliente Ana" } */
  depoimentos: []
};
