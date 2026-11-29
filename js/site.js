/* Órbita Palestras · JS mínimo do esboço: menu do celular, botão fixo, formulários. */
(function () {
  "use strict";

  /* ============================================================
     LINK DO CHECKOUT DA KIWIFY: o único lugar para trocar.
     Cole o link entre as aspas, ex.: "https://pay.kiwify.com.br/XXXXXXX"
     Vazio = os botões continuam indo para a prévia (#checkout-kiwify).
     Para encerrar as vendas no site, esvazie de novo (e desative o link na Kiwify).
     ============================================================ */
  var KIWIFY_CHECKOUT = "https://pay.kiwify.com.br/uNA2BjJ";

  /* Liga todos os botões [data-checkout="kiwify"] ao link acima.
     Repassa ao checkout os parâmetros de rastreio da visita (utm_*, src, sck),
     que a Kiwify aceita na URL. Com o link preenchido, a prévia some da página. */
  if (KIWIFY_CHECKOUT) {
    var destino;
    try {
      destino = new URL(KIWIFY_CHECKOUT);
      var visita = new URLSearchParams(window.location.search);
      visita.forEach(function (valor, chave) {
        if (/^(utm_[a-z]+|src|sck)$/i.test(chave) && !destino.searchParams.has(chave)) {
          destino.searchParams.set(chave, valor);
        }
      });
      destino = destino.toString();
    } catch (e) {
      destino = KIWIFY_CHECKOUT;
    }
    document.querySelectorAll('[data-checkout="kiwify"]').forEach(function (el) {
      el.setAttribute("href", destino);
    });
    var previa = document.getElementById("checkout-kiwify");
    if (previa) previa.hidden = true;
  }

  /* Menu do celular */
  var botao = document.querySelector(".menu-botao");
  var painel = document.getElementById("menu-celular");
  if (botao && painel) {
    botao.addEventListener("click", function () {
      var aberto = painel.classList.toggle("aberto");
      botao.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
  }

  /* Botão fixo no celular: aparece depois que o hero sai da tela e some na oferta */
  var fixo = document.querySelector(".cta-fixo");
  var hero = document.querySelector(".hero");
  var oferta = document.getElementById("oferta");
  if (fixo && hero && "IntersectionObserver" in window) {
    var heroVisivel = true, ofertaVisivel = false;
    var atualiza = function () { fixo.classList.toggle("visivel", !heroVisivel && !ofertaVisivel); };
    new IntersectionObserver(function (e) { heroVisivel = e[0].isIntersecting; atualiza(); }).observe(hero);
    if (oferta) new IntersectionObserver(function (e) { ofertaVisivel = e[0].isIntersecting; atualiza(); }, { threshold: 0.2 }).observe(oferta);
  }

  /* ============================================================
     ENVIO DOS FORMULÁRIOS: o único lugar para trocar o destino.
     FormSubmit (AJAX) manda cada envio por e-mail para o endereço abaixo.
     O primeiro envio dispara um e-mail de ativação para esse endereço:
     até clicar em "Activate Form", nada chega.
     ============================================================ */
  var DESTINO_FORMS = "https://formsubmit.co/ajax/contato@robsonborba.com.br";
  var MSG_ERRO = "Não conseguimos enviar agora. Tente de novo em instantes ou fale com a gente pelo WhatsApp (51) 99906-8329.";
  var MSG_ATIVACAO = "O formulário está aguardando ativação no e-mail contato@robsonborba.com.br. Enquanto isso, fale com a gente pelo WhatsApp (51) 99906-8329.";

  /* Lista de espera única: pré-marca o produto que veio no link (?interesse=lab ou ?interesse=lab,formacao) */
  var grupo = document.querySelector('[data-grupo="interesse"]');
  if (grupo) {
    var caixas = grupo.querySelectorAll('input[name="interesse"]');
    var todos = grupo.querySelector("[data-todos]");
    var marcaTodos = function () {
      var tudo = Array.prototype.every.call(caixas, function (c) { return c.checked; });
      if (todos) todos.checked = tudo;
    };
    var marcar = function (lista) {
      lista.forEach(function (v) {
        if (v === "todos") { caixas.forEach(function (c) { c.checked = true; }); return; }
        var c = grupo.querySelector('input[name="interesse"][value="' + v + '"]');
        if (c) c.checked = true;
      });
      marcaTodos();
    };
    var pedido = new URLSearchParams(window.location.search).get("interesse");
    if (pedido) marcar(pedido.split(","));
    if (todos) todos.addEventListener("change", function () {
      caixas.forEach(function (c) { c.checked = todos.checked; });
      grupo.classList.remove("invalido");
    });
    caixas.forEach(function (c) { c.addEventListener("change", function () { marcaTodos(); grupo.classList.remove("invalido"); }); });
    /* Botões da própria página: marcam sem recarregar */
    document.querySelectorAll("[data-interesse]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        marcar([el.getAttribute("data-interesse")]);
        var alvo = document.getElementById("lista-espera");
        if (alvo) alvo.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        history.replaceState(null, "", "?interesse=" + el.getAttribute("data-interesse") + "#lista-espera");
      });
    });
  }

  var rotulo = function (campo) {
    var l = campo.id ? document.querySelector('label[for="' + campo.id + '"]') : null;
    return l ? l.textContent.trim() : campo.name;
  };

  /* Confere os campos e envia */
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    form.setAttribute("novalidate", "");
    var aviso = form.querySelector(".aviso-form");
    var mostra = function (texto, tipo) {
      if (!aviso) return;
      aviso.textContent = texto;
      aviso.className = "aviso-form visivel " + tipo;
      aviso.focus();
    };
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var primeiroErro = null;
      form.querySelectorAll(".campo").forEach(function (c) {
        var campo = c.querySelector("input, select, textarea");
        if (!campo) return;
        var ok = campo.checkValidity();
        c.classList.toggle("invalido", !ok);
        campo.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && !primeiroErro) primeiroErro = campo;
      });
      var g = form.querySelector('[data-grupo="interesse"]');
      if (g) {
        var algum = g.querySelector('input[name="interesse"]:checked');
        g.classList.toggle("invalido", !algum);
        if (!algum && !primeiroErro) primeiroErro = g.querySelector("input");
      }
      var consent = form.querySelector(".consent input");
      if (consent) {
        consent.closest(".consent").style.color = consent.checked ? "" : "#a3261b";
        if (!consent.checked && !primeiroErro) primeiroErro = consent;
      }
      if (primeiroErro) { primeiroErro.focus(); if (aviso) aviso.className = "aviso-form"; return; }

      var honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value) return; /* robô */

      var dados = {
        _subject: form.getAttribute("data-assunto"),
        _template: "table",
        _captcha: "false",
        "Formulário": form.getAttribute("data-assunto"),
        "Página": window.location.pathname
      };
      form.querySelectorAll(".campo input, .campo select, .campo textarea").forEach(function (campo) {
        dados[rotulo(campo)] = campo.value.trim();
        if (campo.type === "email") dados.email = campo.value.trim();
      });
      if (g) {
        dados["Lista de espera de"] = Array.prototype.map.call(
          g.querySelectorAll('input[name="interesse"]:checked'),
          function (c) { return c.getAttribute("data-rotulo"); }
        ).join("; ");
      }
      var origem = new URLSearchParams(window.location.search);
      origem.forEach(function (v, k) { if (/^utm_/i.test(k)) dados[k] = v; });
      dados["Consentimento"] = "Sim";

      var botaoEnviar = form.querySelector('button[type="submit"]');
      if (botaoEnviar) botaoEnviar.disabled = true;
      fetch(DESTINO_FORMS, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(dados)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; });
      }).then(function (res) {
        var sucesso = res.ok && String(res.j.success) === "true";
        if (sucesso) {
          mostra(form.getAttribute("data-sucesso"), "sucesso");
          form.reset();
          if (g) g.querySelectorAll("input").forEach(function (c) { c.checked = false; });
        } else if (/activ/i.test(res.j.message || "")) {
          mostra(MSG_ATIVACAO, "falha");
        } else {
          mostra(MSG_ERRO, "falha");
        }
      }).catch(function () {
        mostra(MSG_ERRO, "falha");
      }).then(function () {
        if (botaoEnviar) botaoEnviar.disabled = false;
      });
    });
  });

  /* Ano no rodapé */
  var ano = document.querySelector("[data-ano]");
  if (ano) ano.textContent = new Date().getFullYear();
})();
