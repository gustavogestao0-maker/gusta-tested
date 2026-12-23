/* NailSketch — lógica da página. Os dados ficam em /kit-nailsketch/js/config.js. */
(function () {
  "use strict";

  var C = window.NAILSKETCH || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Modo prévia ----------
     Ativo em localhost, arquivo aberto direto do disco, previews do Netlify
     (deploy-preview--…) ou com ?previa=1 na URL. ?previa=0 força a visão pública. */
  var params = new URLSearchParams(location.search);
  var host = location.hostname;
  var PREVIEW = params.get("previa") === "1" ||
    (params.get("previa") !== "0" && (
      location.protocol === "file:" || host === "" || host === "localhost" ||
      host === "127.0.0.1" || /\.local$/.test(host) || host.indexOf("--") !== -1));
  document.documentElement.classList.toggle("is-preview", PREVIEW);

  var pendencias = [];
  function pend(msg) { pendencias.push(msg); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function devBox(msg) { return '<div class="dev-box">Prévia · ' + esc(msg) + "</div>"; }
  var CHECK = '<span class="check" aria-hidden="true"></span>';

  /* ---------- 1. Barra de oferta ---------- */
  function parseDate(v) { if (!v) return null; var d = new Date(v); return isNaN(d) ? null : d; }
  var inicio = parseDate(C.oferta && C.oferta.inicio);
  var fim = parseDate(C.oferta && C.oferta.fim);
  var topbar = $("#topbar");
  var topNote = $("[data-dev-note]", topbar);

  function setTopbarSpace() {
    var h = topbar.hidden ? 0 : topbar.offsetHeight;
    document.documentElement.style.setProperty("--topbar-h", h + "px");
  }
  function ofertaAtiva(now) {
    if (!fim) return false;
    if (inicio && now < inicio) return false;
    return now <= fim;
  }
  var SEMPRE = !!(C.oferta && C.oferta.sempre);
  if (C.oferta && C.oferta.texto) $(".topbar__text", topbar).textContent = C.oferta.texto;
  function updateTopbar() {
    if (SEMPRE) { topbar.hidden = false; topNote.hidden = true; setTopbarSpace(); return; }
    var now = new Date();
    var ativa = ofertaAtiva(now);
    var nota = "";
    if (!fim) nota = "fim da oferta não configurado: barra oculta na página pública";
    else if (inicio && now < inicio) nota = "oferta ainda não começou: barra oculta na página pública";
    else if (now > fim) nota = "oferta encerrada: barra oculta na página pública";
    topbar.hidden = !(ativa || PREVIEW);
    topNote.hidden = !(PREVIEW && nota);
    topNote.textContent = nota ? "Prévia: " + nota : "";
    setTopbarSpace();
  }
  if (SEMPRE) { /* barra fixa permanente */ }
  else if (!fim) pend("Fim da oferta (oferta.fim) não configurado: a barra “OFERTA VÁLIDA APENAS HOJE” não aparece na página pública.");
  else if (new Date() > fim) pend("A data de fim da oferta já passou: a barra está oculta na página pública.");
  updateTopbar();
  setInterval(updateTopbar, 30000);
  window.addEventListener("resize", setTopbarSpace);
  if (window.ResizeObserver) new ResizeObserver(setTopbarSpace).observe(topbar);

  /* ---------- Rolagem suave até as âncoras ---------- */
  $$("a.js-scroll, a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      var alvo = document.getElementById(id.slice(1));
      if (!alvo) return;
      e.preventDefault();
      alvo.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  });

  /* ---------- 4. Coleções ---------- */
  var colecoes = C.colecoes || [];
  /* ---------- Carrossel automático reutilizável ---------- */
  function carrossel(root, slides) {
    var track = $(".carousel__track", root), dotsEl = $('.carousel__dots[data-for="' + root.id + '"]');
    track.innerHTML = slides.map(function (s, i) {
      return '<figure class="sheet slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " de " + slides.length + '">' +
        '<button type="button" class="sheet__btn" data-full="' + esc(s.base) + '-2100.webp" data-title="' + esc(s.col + " · " + s.titulo) + '">' +
        '<img src="' + esc(s.base) + '-800.webp" srcset="' + esc(s.base) + "-800.webp 800w, " + esc(s.base) + '-1400.webp 1400w" ' +
        'sizes="(min-width: 900px) 720px, 88vw" width="800" height="566" ' + (i < 2 ? "" : 'loading="lazy" ') + 'decoding="async" ' +
        'alt="' + esc(s.alt) + '">' +
        "</button>" +
        "<figcaption>" + s.legenda + "</figcaption></figure>";
    }).join("");
    dotsEl.innerHTML = slides.map(function (s, i) {
      return '<button type="button" role="tab" aria-label="Ver ' + esc(s.col + " · " + s.titulo) + '" data-i="' + i + '"></button>';
    }).join("");
    var els = $$(".slide", track), dots = $$("button", dotsEl), atual = 0, timer = null, pausado = false;
    var reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function ir(i) {
      atual = (i + els.length) % els.length;
      var el = els[atual];
      track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2, behavior: reduz ? "auto" : "smooth" });
      marcar();
    }
    function marcar() {
      els.forEach(function (el, k) { el.classList.toggle("is-active", k === atual); });
      dots.forEach(function (d, k) { d.setAttribute("aria-selected", String(k === atual)); });
    }
    function iniciar() { parar(); if (!reduz) timer = setInterval(function () { if (!pausado && !document.hidden) ir(atual + 1); }, 3500); }
    function parar() { if (timer) clearInterval(timer); timer = null; }

    // acompanha o arraste manual
    var raf;
    track.addEventListener("scroll", function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var centro = track.scrollLeft + track.clientWidth / 2, melhor = 0, dist = Infinity;
        els.forEach(function (el, k) { var d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - centro); if (d < dist) { dist = d; melhor = k; } });
        if (melhor !== atual) { atual = melhor; marcar(); }
      });
    }, { passive: true });
    $(".carousel__nav--prev", root).addEventListener("click", function () { ir(atual - 1); iniciar(); });
    $(".carousel__nav--next", root).addEventListener("click", function () { ir(atual + 1); iniciar(); });
    dotsEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { ir(+b.dataset.i); iniciar(); } });
    root.addEventListener("mouseenter", function () { pausado = true; });
    root.addEventListener("mouseleave", function () { pausado = false; });
    track.addEventListener("touchstart", function () { pausado = true; }, { passive: true });
    track.addEventListener("touchend", function () { setTimeout(function () { pausado = false; }, 2500); }, { passive: true });
    window.addEventListener("resize", function () { ir(atual); });
    marcar();
    requestAnimationFrame(function () { ir(0); });
    iniciar();
  }

  function listaPt(arr) {
    if (arr.length < 2) return arr.join("");
    return arr.slice(0, -1).join(", ") + " e " + arr[arr.length - 1];
  }

  /* ---------- Carrossel "Alguns modelos" (todas as cartelas) ---------- */
  (function () {
    var slides = [];
    colecoes.forEach(function (col) {
      (col.cartelas || []).forEach(function (c) {
        slides.push({ col: col.nome, titulo: c.titulo, base: "/kit-nailsketch/img/colecoes/" + c.imagem,
          alt: "Cartela " + c.titulo + " da coleção " + col.nome,
          legenda: "<span>" + esc(col.nome) + "</span> · " + esc(c.titulo) });
      });
    });
    if (!slides.length) { $("#modelos").hidden = true; return; }
    carrossel($("#carousel"), slides);
  })();

  /* ---------- Carrossel "8 coleções" (capas) ---------- */
  (function () {
    var slides = [], semImagem = [];
    colecoes.forEach(function (col, i) {
      if (!col.capa) { semImagem.push(col.nome); pend("Coleção “" + col.nome + "” sem capa."); return; }
      slides.push({ col: col.nome, titulo: "Capa", base: "/kit-nailsketch/img/colecoes/" + col.capa,
        alt: "Capa da coleção " + col.nome,
        legenda: "<span>COLEÇÃO " + String(i + 1).padStart(2, "0") + "</span> · " + esc(col.nome) });
    });
    if (slides.length) carrossel($("#carousel-colecoes"), slides);
    else $("#carousel-colecoes").hidden = true;
    if (semImagem.length) {
      var extra = $("#collections-extra");
      extra.textContent = (semImagem.length === 1 ? "Também faz parte do kit a coleção " : "Também fazem parte do kit as coleções ") +
        listaPt(semImagem) + ".";
      extra.hidden = false;
    }
  })();


  /* ---------- Lightbox ---------- */
  var lb = $("#lightbox"), lbImg = $("#lightbox-img"), lbTitle = $("#lightbox-title");
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".sheet__btn");
    if (!btn) return;
    lbImg.src = btn.getAttribute("data-full");
    lbImg.alt = "Cartela ampliada: " + btn.getAttribute("data-title");
    lbTitle.textContent = btn.getAttribute("data-title");
    if (lb.showModal) lb.showModal(); else window.open(btn.getAttribute("data-full"), "_blank");
    $("#lightbox-scroll").scrollLeft = 0;
  });
  $("#lightbox-close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener("close", function () { lbImg.removeAttribute("src"); });

  /* ---------- 6. Bônus ---------- */
  var ICONES = {
    play: '<svg viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="M10 9l5 3-5 3z"/></svg>',
    caderno: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M10 8h6M10 12h6"/></svg>',
    impressora: '<svg viewBox="0 0 24 24"><path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    cardapio: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h5M8 16h3M15.5 15.5l1.5 1.5 2.5-3"/></svg>'
  };
  /* Capas desenhadas para os bônus em vídeo (mesma linguagem visual das capas das coleções) */
  function capaBase(id, c1, c2, c3, miolo, kicker, l1, l2) {
    return '<svg class="bonus__art" viewBox="0 0 909 642" role="img" aria-label="' + esc(kicker + " " + l1 + " " + l2) + '">' +
      "<defs>" +
        '<radialGradient id="g' + id + '" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>' +
        '<linearGradient id="o' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4dc98"/><stop offset=".5" stop-color="#d4af5c"/><stop offset="1" stop-color="#b8913d"/></linearGradient>' +
      "</defs>" +
      '<rect width="909" height="642" fill="url(#g' + id + ')"/>' +
      '<path d="M0 0h300C250 60 170 90 110 150 70 190 30 230 0 250z" fill="' + c3 + '"/>' +
      '<path d="M0 250C30 230 70 190 110 150 170 90 250 60 300 0h60C300 80 220 120 150 180 90 230 40 270 0 300z" fill="url(#o' + id + ')"/>' +
      '<path d="M909 642H600c60-50 140-80 200-130 40-35 80-60 109-70z" fill="' + c3 + '"/>' +
      '<path d="M909 442c-29 10-69 35-109 70-60 50-140 80-200 130h-60c70-70 160-110 230-160 50-36 100-70 139-90z" fill="url(#o' + id + ')"/>' +
      '<g fill="#f4dc98" opacity=".9"><path d="M120 470l6 16 16 6-16 6-6 16-6-16-16-6 16-6z"/><path d="M800 110l5 13 13 5-13 5-5 13-5-13-13-5 13-5z"/><path d="M760 330l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>' +
      '<g fill="#f4dc98" opacity=".55">' + [0, 1, 2, 3].map(function (r) { return [0, 1, 2, 3].map(function (c) { return '<circle cx="' + (70 + c * 16) + '" cy="' + (380 + r * 16) + '" r="3"/>'; }).join(""); }).join("") + "</g>" +
      miolo +
      '<text x="454" y="440" text-anchor="middle" fill="#f4dc98" font-family="Montserrat, sans-serif" font-weight="600" font-size="22" letter-spacing="8">✦ ' + esc(kicker) + " ✦</text>" +
      '<text x="454" y="505" text-anchor="middle" fill="#fff8ea" font-family="Playfair Display, serif" font-weight="800" font-size="48">' + esc(l1) + "</text>" +
      '<text x="454" y="562" text-anchor="middle" fill="url(#o' + id + ')" font-family="Playfair Display, serif" font-weight="800" font-size="48">' + esc(l2) + "</text>" +
      "</svg>";
  }
  var PLAY = function (cx, cy, r) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff8ea" opacity=".14"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .72) + '" fill="url(#oPLAYID)"/>' +
      '<path d="M' + (cx - r * .2) + " " + (cy - r * .3) + "L" + (cx + r * .34) + " " + cy + "L" + (cx - r * .2) + " " + (cy + r * .3) + 'z" fill="#1b2440"/>';
  };
  var ARTES = {
    aplicar: function () {
      var miolo =
        // unha com arte + pincel + play
        '<g transform="translate(250 105)">' +
          '<rect x="0" y="40" width="120" height="200" rx="60" fill="#fff8ea"/>' +
          '<rect x="0" y="40" width="120" height="200" rx="60" fill="none" stroke="#d4af5c" stroke-width="5"/>' +
          '<path d="M60 105l9 24 24 9-24 9-9 24-9-24-24-9 24-9z" fill="#1b2440"/>' +
          '<circle cx="36" cy="196" r="6" fill="#1b2440"/><circle cx="84" cy="196" r="6" fill="#1b2440"/><circle cx="60" cy="212" r="5" fill="#1b2440"/>' +
        "</g>" +
        '<g transform="translate(400 80) rotate(35)"><rect x="0" y="0" width="16" height="150" rx="8" fill="#d4af5c"/><rect x="-2" y="150" width="20" height="26" fill="#f4dc98"/><path d="M-2 176h20l-6 40h-8z" fill="#fff8ea"/></g>' +
        PLAY(590, 230, 92).replace(/PLAYID/g, "a");
      return capaBase("a", "#4a2a5e", "#1b2440", "#e9b7c8", miolo, "VIDEOAULA", "Como aplicar", "as artes na unha");
    },
    caderno: function () {
      var nails = "";
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
        nails += '<rect x="' + (300 + c * 46) + '" y="' + (120 + r * 70) + '" width="30" height="52" rx="15" fill="none" stroke="#1b2440" stroke-width="2.5"/>';
        if ((r + c) % 2 === 0) nails += '<path d="M' + (315 + c * 46) + " " + (136 + r * 70) + "l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" + '" fill="#b8913d"/>';
        else nails += '<circle cx="' + (315 + c * 46) + '" cy="' + (146 + r * 70) + '" r="6" fill="none" stroke="#6e1f33" stroke-width="2.5"/>';
      }
      var espiral = "";
      for (var k = 0; k < 7; k++) espiral += '<rect x="262" y="' + (112 + k * 32) + '" width="30" height="12" rx="6" fill="url(#ob)"/>';
      var miolo =
        '<rect x="280" y="95" width="230" height="270" rx="14" fill="#1b2440" opacity=".35" transform="translate(10 10)"/>' +
        '<rect x="280" y="95" width="230" height="270" rx="14" fill="#fff8ea"/>' +
        '<rect x="280" y="95" width="230" height="270" rx="14" fill="none" stroke="#d4af5c" stroke-width="4"/>' +
        nails + espiral +
        PLAY(640, 230, 88).replace(/PLAYID/g, "b");
      return capaBase("b", "#2c4a8a", "#1b2440", "#bcd3f0", miolo, "VIDEOAULA", "Monte seu caderno", "de artes NailSketch");
    }
  };
  var bonusTodos = C.bonus || [];
  var bonusOk = bonusTodos.filter(function (b) { return b.confirmado === true; });
  var bonusVisiveis = PREVIEW ? bonusTodos : bonusOk;
  bonusTodos.forEach(function (b) {
    if (b.confirmado !== true) pend("Bônus " + b.numero + " não confirmado (oculto na página pública).");
  });
  if (bonusVisiveis.length) {
    $("#bonus").hidden = false;
    $("#bonus-title").textContent = bonusOk.length === 1 ? "1 bônus incluído no kit" :
      (bonusOk.length ? bonusOk.length + " bônus incluídos no kit" : "Bônus incluídos no kit");
    $("#bonus-grid").innerHTML = bonusVisiveis.map(function (b) {
      var ok = b.confirmado === true;
      var visual = b.imagem
        ? '<img src="' + esc(b.imagem) + '" width="909" height="642" loading="lazy" decoding="async" alt="Capa do bônus ' + esc(b.titulo) + '">'
        : (ARTES[b.arte] ? ARTES[b.arte]() : '<div class="bonus__icon" aria-hidden="true">' + (ICONES[b.icone] || ICONES.caderno) + "</div>");
      return '<article class="bonus' + (ok ? "" : " is-pending") + '">' +
        '<div class="bonus__cover">' + visual + '<span class="bonus__badge">BÔNUS ' + esc(b.numero) + "</span></div>" +
        '<div class="bonus__body"><h3>' + esc(b.titulo) + "</h3>" +
        (b.detalhe ? '<p class="bonus__detail">' + esc(b.detalhe) + "</p>" : "") +
        "<p>" + esc(b.descricao) + "</p>" +
        (ok ? "" : '<span class="dev-tag">Prévia · aguardando confirmação para publicar</span>') +
        "</div></article>";
    }).join("");
  }

  /* ---------- 5. Oferta / preço / checkout ---------- */
  var P = C.preco || {};
  function precoHtml() {
    if (!P.atual) return PREVIEW ? devBox("Preço não configurado (preco.atual).") : "";
    return (P.de ? '<p class="price__from">De <s>' + esc(P.de) + "</s> por</p>" : '<p class="price__from">Por apenas</p>') +
      '<strong class="price__now">' + esc(P.atual) + "</strong>" +
      (P.parcelamento ? '<p class="price__inst">' + esc(P.parcelamento) + "</p>" : "");
  }
  if (!P.atual) pend("Preço não configurado.");
  ["#offer-price", "#summary-price"].forEach(function (s) {
    var el = $(s), html = precoHtml();
    el.innerHTML = html; el.hidden = !html;
  });

  var bonusLista = function () {
    return bonusVisiveis.map(function (b) {
      var ok = b.confirmado === true;
      return '<li class="is-bonus' + (ok ? "" : " is-pending") + '">' + CHECK + "<span><strong class=\"bonus-tag\">BÔNUS " + esc(b.numero) + "</strong> " +
        esc(b.titulo) +
        (ok ? "" : ' <span class="dev-tag">Prévia</span>') + "</span></li>";
    }).join("");
  };
  $("#offer-list").insertAdjacentHTML("beforeend", bonusLista());

  var FACT_ICONS = {
    entrega: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    garantia: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    suporte: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg>'
  };
  function fact(icon, titulo, texto) {
    return "<li>" + FACT_ICONS[icon] + "<span><strong>" + esc(titulo) + "</strong>" + esc(texto) + "</span></li>";
  }
  var facts = "";
  if (C.entrega) facts += fact("entrega", "Entrega digital", C.entrega);
  else { pend("Canal de entrega não configurado."); if (PREVIEW) facts += "<li>" + devBox("Canal de entrega não configurado (entrega).") + "</li>"; }
  if (C.garantia && C.garantia.dias) facts += fact("garantia", "Garantia de " + C.garantia.dias + " dias", C.garantia.texto || "");
  else { pend("Garantia não configurada."); if (PREVIEW) facts += "<li>" + devBox("Garantia não configurada (garantia).") + "</li>"; }
  if (C.suporte) facts += fact("suporte", "Suporte", C.suporte);
  $("#offer-facts").innerHTML = facts;

  var checkoutOk = typeof C.checkoutUrl === "string" && /^https:\/\/\S+$/.test(C.checkoutUrl);
  if (!checkoutOk) pend("Link de checkout não configurado: botões de compra desativados.");
  function urlCheckout() {
    var u = new URL(C.checkoutUrl);
    params.forEach(function (v, k) { if (k !== "previa" && !u.searchParams.has(k)) u.searchParams.set(k, v); });
    return u.toString();
  }
  $$(".js-buy").forEach(function (btn) {
    btn.disabled = !checkoutOk;
    if (checkoutOk) btn.addEventListener("click", function () { window.location.href = urlCheckout(); });
  });
  $$("[data-buy-status]").forEach(function (el) {
    if (checkoutOk) { el.textContent = "Pagamento finalizado na página segura do checkout."; return; }
    el.innerHTML = PREVIEW ? '<span class="dev-tag">Prévia · checkout não configurado: botão desativado até receber o link correto</span>'
      : "Compra indisponível no momento.";
  });

  /* ---------- 7. Resumo ---------- */
  var nomes = colecoes.map(function (c) { return c.nome; });
  var resumo = [
    nomes.length + " coleções: " + listaPt(nomes),
    "Mais de 1.300 artes para unhas (com os bônus), prontas para imprimir e aplicar",
    "Arquivos digitais em PDF"
  ].map(function (t) { return "<li>" + CHECK + "<span>" + esc(t) + "</span></li>"; }).join("") + bonusLista();
  if (C.entrega) resumo += "<li>" + CHECK + "<span>Entrega por e-mail e WhatsApp</span></li>";
  if (C.garantia && C.garantia.dias) resumo += "<li>" + CHECK + "<span>Garantia de " + esc(C.garantia.dias) + " dias</span></li>";
  $("#summary-list").innerHTML = resumo;

  /* ---------- FAQ ---------- */
  var faq = [
    ["O material é digital ou físico?",
      "<p>É 100% digital. Você recebe arquivos em PDF. Nenhum produto físico é enviado.</p>"],
    ["Preciso imprimir as artes?",
      "<p>Sim. As artes foram feitas para serem impressas e aplicadas na unha. Imprima no material adequado para o método que você já usa no seu atendimento.</p>"],
    ["Quais coleções fazem parte do kit?",
      "<p>O kit reúne " + nomes.length + " coleções: " + esc(listaPt(nomes)) + ". Somando os 4 bônus, são 1.344 artes.</p>"]
  ];
  if (C.entrega) faq.push(["Como recebo o acesso ao material?", "<p>" + esc(C.entrega) + "</p>"]);
  else if (PREVIEW) faq.push(["Como recebo o acesso ao material?", devBox("Resposta depende do canal de entrega (entrega). Pergunta oculta na página pública até ser configurada.")]);
  if (C.garantia && C.garantia.dias) faq.push(["Tem garantia?", "<p>Sim, garantia de " + esc(C.garantia.dias) + " dias." + (C.garantia.texto ? " " + esc(C.garantia.texto) : "") + "</p>"]);
  if (C.suporte) faq.push(["Como falo com o suporte?", "<p>" + esc(C.suporte) + "</p>"]);
  $("#faq-list").innerHTML = faq.map(function (f, i) {
    return "<details" + (i === 0 ? " open" : "") + "><summary>" + esc(f[0]) + '</summary><div class="faq__a">' + f[1] + "</div></details>";
  }).join("");

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Painel de pendências (somente prévia) ---------- */
  if (PREVIEW && pendencias.length) {
    var panel = $("#devpanel"), toggle = $(".devpanel__toggle", panel), list = $("#devpanel-list");
    $("#devpanel-count").textContent = pendencias.length;
    list.innerHTML = pendencias.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("");
    panel.hidden = false;
    toggle.addEventListener("click", function () {
      var open = list.hidden;
      list.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
})();
