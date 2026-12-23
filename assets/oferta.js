/* Pop-up de upgrade (Básico -> Completo R$23,90) + back redirect (R$12,90) */
(function () {
  var BASICO = "6b25cef4422cc8b61298b888";
  var UPGRADE = "https://pay.wiapy.com/ZOPFJVleVy";
  var BR_PAGE = "/oferta-especial/";
  var C = function () { try { window.clarity.apply(null, arguments); } catch (e) {} };

  function qs(href) { var i = href.indexOf("?"); return i > -1 ? href.slice(i) : location.search; }
  function marcouCheckout() { try { localStorage.setItem("nb_ck", "1"); } catch (e) {} }
  function jaFoiCheckout() { try { return localStorage.getItem("nb_ck") === "1"; } catch (e) { return false; } }

  /* ---------- estilos ---------- */
  var css = "" +
    ".nb-ov{position:fixed;inset:0;z-index:99999;background:rgba(6,14,26,.82);display:flex;align-items:center;justify-content:center;padding:14px;opacity:0;transition:opacity .25s;backdrop-filter:blur(3px)}" +
    ".nb-ov.on{opacity:1}" +
    ".nb-box{position:relative;width:100%;max-width:420px;max-height:94vh;overflow:auto;background:#fff;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.45);font-family:Inter,system-ui,sans-serif;color:#0c1c31;transform:translateY(18px) scale(.97);transition:transform .3s cubic-bezier(.2,.9,.3,1.2)}" +
    ".nb-ov.on .nb-box{transform:none}" +
    ".nb-top{background:#df3a3a;color:#fff;text-align:center;font:800 13px Montserrat,sans-serif;letter-spacing:.06em;padding:9px 12px;border-radius:22px 22px 0 0;text-transform:uppercase}" +
    ".nb-img{display:block;width:100%;height:clamp(120px,18vh,210px);object-fit:contain;margin-top:8px}" +
    ".nb-in{padding:14px 16px 16px;text-align:center}" +
    ".nb-h{font:800 20px/1.18 Montserrat,sans-serif;margin:0 0 6px}" +
    ".nb-h b{color:#df3a3a}" +
    ".nb-p{font-size:13.5px;line-height:1.4;color:#334155;margin:0 0 10px}" +
    ".nb-ul{list-style:none;margin:0 0 10px;padding:9px 12px;background:#f8fafc;border-radius:14px;text-align:left;font-size:13px;line-height:1.4}" +
    ".nb-ul li{padding:2px 0}" +
    ".nb-pr{margin:0 0 4px;font-size:14px;color:#64748b}" +
    ".nb-pr s{color:#94a3b8}" +
    ".nb-big{font:900 36px/1 Montserrat,sans-serif;color:#0c1c31;margin:2px 0 4px}" +
    ".nb-big small{font-size:16px;font-weight:700}" +
    ".nb-eco{display:inline-block;background:#dcfce7;color:#166534;font-weight:700;font-size:13px;padding:4px 10px;border-radius:999px;margin-bottom:10px}" +
    ".nb-cta{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;border-radius:9999px;background:#abff2e;color:#000;font:800 16px Montserrat,sans-serif;text-decoration:none;text-transform:uppercase;box-shadow:0 8px 22px rgba(171,255,46,.45);animation:nbp 1.6s infinite}" +
    "@keyframes nbp{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}" +
    ".nb-no{display:block;margin-top:10px;font-size:13px;color:#64748b;text-decoration:underline}" +
    ".nb-x{position:absolute;top:6px;right:10px;background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;z-index:2}" +
    ".nb-tm{font-size:12px;color:#df3a3a;font-weight:700;margin-top:6px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- pop-up do plano básico ---------- */
  var aberto = false;
  function abrirPopup(hrefBasico) {
    if (aberto) return; aberto = true;
    var q = qs(hrefBasico);
    var ov = document.createElement("div");
    ov.className = "nb-ov";
    ov.innerHTML =
      '<div class="nb-box" role="dialog" aria-modal="true">' +
        '<button class="nb-x" aria-label="Fechar">&times;</button>' +
        '<div class="nb-top">⚠️ Espera! Desconto liberado só agora</div>' +
        '<img class="nb-img" src="/assets/img/mockup-completo-bonus-v2.webp" alt="Kit NailArt Completo com os 4 bônus" width="941" height="941">' +
        '<div class="nb-in">' +
          '<h3 class="nb-h">Leve o <b>KIT COMPLETO</b> com os 4 bônus por só R$23,90</h3>' +
          '<p class="nb-p">São só <b>R$6 a mais</b> que o Básico pra levar o kit inteiro. Quase todo mundo que escolhe o Básico se arrepende de não ter pego os bônus.</p>' +
          '<ul class="nb-ul">' +
            '<li>✅ +1.300 artes prontas (8 coleções)</li>' +
            '<li>🎁 2 videoaulas: aplicação + caderno de artes</li>' +
            '<li>🎁 Coleções Docinhos e Frutas (+288 artes)</li>' +
            '<li>📲 Digital, em PDF: chega no WhatsApp e e-mail</li>' +
            '<li>🛡️ Garantia de 15 dias</li>' +
          '</ul>' +
          '<p class="nb-pr">de <s>R$57,00</s> &nbsp;·&nbsp; <s>R$27,90</s> por apenas</p>' +
          '<div class="nb-big">R$23,90 <small>à vista</small></div>' +
          '<div class="nb-eco">Você economiza R$33,10</div>' +
          '<a class="nb-cta" data-nb="up" target="_blank" rel="noopener" href="' + UPGRADE + q + '">Sim! Quero o completo</a>' +
          '<a class="nb-no" data-nb="no" target="_blank" rel="noopener" href="' + hrefBasico + '">Não, obrigada. Quero só o Básico sem os bônus</a>' +
          '<div class="nb-tm">Esse desconto só aparece uma vez</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add("on"); });
    C("event", "popup_upgrade_aberto");
    function fechar() { ov.classList.remove("on"); setTimeout(function () { ov.remove(); aberto = false; }, 250); }
    ov.querySelector(".nb-x").onclick = function () { C("event", "popup_upgrade_fechou"); fechar(); };
    ov.addEventListener("click", function (e) { if (e.target === ov) { C("event", "popup_upgrade_fechou"); fechar(); } });
    ov.querySelector('[data-nb="up"]').addEventListener("click", function () {
      marcouCheckout(); C("event", "popup_upgrade_aceitou"); C("set", "plano_clicado", "completo_2390"); C("upgrade", "checkout"); setTimeout(fechar, 400);
    });
    ov.querySelector('[data-nb="no"]').addEventListener("click", function () {
      marcouCheckout(); C("event", "popup_upgrade_recusou"); setTimeout(fechar, 400);
    });
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href*='wiapy']");
    if (!a) return;
    if (a.hasAttribute("data-nb")) return;
    var href = a.href;
    if (href.indexOf(BASICO) > -1) { e.preventDefault(); e.stopPropagation(); abrirPopup(href); return; }
    marcouCheckout();
  }, true);

  /* ---------- back redirect ---------- */
  // Só arma na página de vendas e se a pessoa ainda não foi pro checkout
  if (location.pathname.indexOf("oferta-especial") > -1) return;
  try { if (sessionStorage.getItem("nb_br") === "1") return; } catch (e) {}
  var armado = 0;
  function armar() {
    if (armado >= 2) return; armado++;
    try { history.pushState({ nb: armado }, "", location.href); } catch (e) {}
  }
  armar();
  // o Chrome ignora entradas criadas sem interação: re-arma no 1º toque/clique
  ["pointerdown", "touchstart", "keydown"].forEach(function (t) {
    addEventListener(t, function f() { armar(); removeEventListener(t, f, true); }, { capture: true, passive: true });
  });
  addEventListener("popstate", function () {
    if (jaFoiCheckout()) { history.back(); return; }
    C("event", "back_redirect");
    location.replace(BR_PAGE + location.search);
  });
})();
