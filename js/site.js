/* Órbita Palestras · JS mínimo do esboço: menu do celular, botão fixo, formulários. */
(function () {
  "use strict";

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

  /* Botões que escolhem o programa na lista de espera */
  document.querySelectorAll("[data-programa]").forEach(function (el) {
    el.addEventListener("click", function () {
      var sel = document.getElementById("le-programa");
      if (sel) sel.value = el.getAttribute("data-programa");
    });
  });

  /* Formulários do esboço: conferem os campos e avisam que o envio ainda não está ligado */
  document.querySelectorAll("form[data-esboco]").forEach(function (form) {
    form.setAttribute("novalidate", "");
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
      var consent = form.querySelector(".consent input");
      if (consent && !consent.checked) {
        consent.closest(".consent").style.color = "#a3261b";
        if (!primeiroErro) primeiroErro = consent;
      } else if (consent) {
        consent.closest(".consent").style.color = "";
      }
      var aviso = form.querySelector(".aviso-form");
      if (primeiroErro) { primeiroErro.focus(); if (aviso) aviso.classList.remove("visivel"); return; }
      if (aviso) { aviso.classList.add("visivel"); aviso.focus(); }
    });
  });

  /* Ano no rodapé */
  var ano = document.querySelector("[data-ano]");
  if (ano) ano.textContent = new Date().getFullYear();
})();
