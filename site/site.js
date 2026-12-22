/* ==========================================================================
   SITE ASA: comportamento comum a todas as páginas.
   Cabeçalho (submenus e menu do celular), rodapé em acordeão, WhatsApp,
   busca compacta e os eventos de GA4 da copy. Sem dependência. Tudo o que
   está aqui melhora uma página que já funciona sem JS: links são links,
   submenus abrem por hover e foco, o rodapé é <details>.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var page = document.body.dataset.pageType || 'conteudo';

  /* ---------- GA4: dataLayer ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(event, params) {
    window.dataLayer.push(Object.assign({ event: event }, params || {}));
  }
  window.asaTrack = track;
  if (page === '404') track('page_not_found', { page_location: location.href, page_referrer: document.referrer });

  /* ---------- Aviso curto ---------- */
  var toast;
  function say(text) {
    if (!toast) {
      toast = document.createElement('p');
      toast.className = 'site-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    clearTimeout(say.t);
    say.t = setTimeout(function () { toast.textContent = ''; }, 4000);
  }

  /* ---------- Reservar: vai para a busca da página, ou para a da home ---------- */
  if (document.getElementById('reservar')) {
    $$('[data-reservar]').forEach(function (a) { a.setAttribute('href', '#reservar'); });
  }

  /* ---------- Submenus do cabeçalho ---------- */
  var items = $$('[data-submenu]');
  function closeItem(li) {
    li.removeAttribute('data-aberto');
    $('.site-nav__toggle', li).setAttribute('aria-expanded', 'false');
  }
  items.forEach(function (li) {
    var btn = $('.site-nav__toggle', li);
    btn.addEventListener('click', function () {
      var open = li.hasAttribute('data-aberto');
      items.forEach(closeItem);
      if (!open) {
        li.setAttribute('data-aberto', '');
        li.removeAttribute('data-fechado');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
    li.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeItem(li);
      li.setAttribute('data-fechado', '');
      btn.focus();
    });
    li.addEventListener('mouseleave', function () { li.removeAttribute('data-fechado'); });
    li.addEventListener('focusout', function (e) {
      if (!li.contains(e.relatedTarget)) { closeItem(li); li.removeAttribute('data-fechado'); }
    });
  });
  document.addEventListener('click', function (e) {
    items.forEach(function (li) { if (!li.contains(e.target)) closeItem(li); });
  });

  /* ---------- Menu do celular ---------- */
  var drawer = $('#menu-celular');
  var veil = $('[data-drawer-veu]');
  var opener = $('.asa-navbar__toggle');
  if (drawer && opener) {
    var surface = $('.asa-navdrawer__surface', drawer);
    var openDrawer = function () {
      drawer.dataset.state = 'open';
      veil.dataset.state = 'open';
      surface.removeAttribute('inert');
      opener.setAttribute('aria-expanded', 'true');
      document.documentElement.setAttribute('data-drawer-aberto', '');
      $('[data-drawer-fechar]', surface).focus();
    };
    var closeDrawer = function (silent) {
      drawer.dataset.state = 'closed';
      veil.dataset.state = 'closed';
      surface.setAttribute('inert', '');
      opener.setAttribute('aria-expanded', 'false');
      document.documentElement.removeAttribute('data-drawer-aberto');
      if (!silent) opener.focus();
    };
    opener.addEventListener('click', openDrawer);
    veil.addEventListener('click', function () { closeDrawer(); });
    $$('[data-drawer-fechar]', drawer).forEach(function (el) {
      el.addEventListener('click', function () { closeDrawer(el.tagName === 'A'); });
    });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { closeDrawer(true); }); });
    drawer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); return; }
      if (e.key !== 'Tab') return;
      var focusables = $$('a[href], button, summary', surface).filter(function (el) { return el.offsetParent !== null; });
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Rodapé: acordeão só no celular ---------- */
  var wide = matchMedia('(min-width: 768px)');
  function syncFooter() { $$('[data-rodape-grupo]').forEach(function (d) { d.open = wide.matches; }); }
  syncFooter();
  wide.addEventListener('change', syncFooter);

  /* ---------- Telefone: no computador, copia o número ---------- */
  var desktop = matchMedia('(hover: hover) and (pointer: fine)');
  $$('[data-telefone]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!desktop.matches || !navigator.clipboard) return;
      e.preventDefault();
      navigator.clipboard.writeText('0800 080 0015').then(function () { say('Número copiado: 0800 080 0015'); });
    });
  });

  /* ---------- WhatsApp ---------- */
  var WA = 'https://wa.me/5508000800015?text=';
  var AEROPORTO = { REC: 'do Recife', FOR: 'de Fortaleza' };
  function waText(topic) {
    if (topic === 'tenho_reserva') return 'Olá! Tenho uma reserva na Asa e preciso de ajuda. Meu localizador é: ';
    if (topic === 'empresa') return 'Olá! Sou de uma empresa e quero falar sobre locação ou terceirização de frota.';
    var form = $('[data-booking]');
    var local = form && form.elements.local ? AEROPORTO[form.elements.local.value] : null;
    var text = 'Olá! Estou no site da Asa e quero reservar um carro no aeroporto ' + (local || 'do Recife ou de Fortaleza');
    if (form && form.elements.retirada.value && form.elements.devolucao.value) {
      var r = parse(form.elements.retirada.value), d = parse(form.elements.devolucao.value);
      text += ', retirada no dia ' + day(r) + ' às ' + hour(r) + ', devolução no dia ' + day(d);
    }
    return text + '.';
  }
  $$('[data-wa]').forEach(function (a) {
    a.addEventListener('click', function () { a.href = WA + encodeURIComponent(waText(a.dataset.wa)); });
  });

  var fab = $('[data-fab]');
  if (fab) {
    var fabBtn = $('.site-fab__btn', fab);
    var setFab = function (open) {
      if (open) fab.setAttribute('data-aberto', ''); else fab.removeAttribute('data-aberto');
      fabBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    fabBtn.addEventListener('click', function () { setFab(!fab.hasAttribute('data-aberto')); });
    fab.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setFab(false); fabBtn.focus(); } });
    document.addEventListener('click', function (e) { if (!fab.contains(e.target)) setFab(false); });
    // Some quando o teclado do celular está aberto.
    if (window.visualViewport) {
      visualViewport.addEventListener('resize', function () {
        if (visualViewport.height < window.innerHeight * 0.75) fab.setAttribute('data-oculto', '');
        else fab.removeAttribute('data-oculto');
      });
    }
  }

  /* ---------- Leads: WhatsApp e telefone ---------- */
  $$('[data-lead]').forEach(function (a) {
    a.addEventListener('click', function () {
      track('generate_lead', { method: a.dataset.lead, lead_topic: a.dataset.wa || 'reserva', page_type: page });
    });
  });

  /* ---------- Cupons conhecidos pelo protótipo ----------
     Em produção quem responde é o motor de reservas; aqui só o
     BEMVINDOASA é aceito, para mostrar os três estados do campo. */
  var CUPONS = { BEMVINDOASA: 'valido' };

  /* ---------- Busca compacta ---------- */
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var toLocal = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  function parse(v) { return v ? new Date(v) : null; }
  function day(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }
  function hour(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function at(days, h) { var d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d; }

  /* ---------- Calendário da busca (asa-datepicker + asa-timeselect) ----------
     Decisão Q21 (05/10/2026): o calendário do navegador não segue o sistema
     (o iPhone e o Chrome desenham cada um o seu). Os dois campos
     datetime-local viram dado escondido; no lugar entram, em cada campo, o
     botão do dia e o seletor de hora (de 30 em 30 minutos, as 24 horas:
     as lojas são 24h, mas a retirada e a devolução são agendadas). Um
     calendário só marca o período: um clique na retirada, outro na
     devolução. Desktop: 2 meses num popover; celular: 1 mês em tela cheia.
     O valor continua no input original (o resto do site.js e a URL não
     mudam) e cada escolha dispara "change" nele. */
  var MES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  var ICONE_CAL = '<svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>';
  function semHora(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function mesmoDia(a, b) { return a && b && a.toDateString() === b.toDateString(); }

  function calendario(form) {
    var campos = { ini: form.elements.retirada, fim: form.elements.devolucao };
    var ui = {}, painel, modo = 'ini', mes, foco, aberto = false;
    var naModal = !!form.closest('.asa-modal');
    var largo = matchMedia('(min-width: 768px)');
    var cel = matchMedia('(max-width: 639.98px)');

    ['ini', 'fim'].forEach(function (k) {
      var input = campos[k], id = input.id, nome = k === 'ini' ? 'retirada' : 'devolução';
      var field = input.closest('.asa-field');
      var box = document.createElement('div');
      box.className = 'site-dt';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'site-dt__date';
      b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-describedby', input.getAttribute('aria-describedby') || '');
      var sel = document.createElement('select');
      sel.className = 'asa-timeselect site-dt__time';
      sel.setAttribute('aria-label', 'Hora da ' + nome);
      for (var m = 0; m < 24 * 60; m += 30) sel.add(new Option(pad(Math.floor(m / 60)) + ':' + pad(m % 60)));
      box.appendChild(b);
      box.appendChild(sel);
      input.type = 'hidden';
      input.id = id + '-valor';
      b.id = id;                       // o <label for> do campo passa a apontar o botão do dia
      field.insertBefore(box, input);
      // Quem pede foco no campo (erro, atalho para a busca) recebe o botão do dia.
      input.focus = function (o) { b.focus(o); };
      // O erro marca o input escondido; o botão repete a marca para o leitor de tela e a borda.
      new MutationObserver(function () {
        if (input.getAttribute('aria-invalid') === 'true') b.setAttribute('aria-invalid', 'true'); else b.removeAttribute('aria-invalid');
      }).observe(input, { attributes: true, attributeFilter: ['aria-invalid'] });
      b.addEventListener('click', function () { if (aberto && modo === k) fechar(); else abrir(k); });
      sel.addEventListener('change', function () {
        var d = parse(input.value) || new Date();
        var h = sel.value.split(':');
        d.setHours(+h[0], +h[1], 0, 0);
        definir(k, d);
      });
      ui[k] = { b: b, sel: sel };
    });

    function definir(k, d) {
      campos[k].value = toLocal(d);
      campos[k].dispatchEvent(new Event('change', { bubbles: true }));
      sync();
    }
    function sync() {
      ['ini', 'fim'].forEach(function (k) {
        var d = parse(campos[k].value);
        if (!d) return;
        ui[k].b.innerHTML = ICONE_CAL + '<span>' + SEMANA[d.getDay()] + ', ' + d.getDate() + ' ' + MES_CURTO[d.getMonth()] + '</span>';
        var hh = hour(d);
        if (![].some.call(ui[k].sel.options, function (o) { return o.value === hh; })) ui[k].sel.add(new Option(hh), 0);
        ui[k].sel.value = hh;
      });
      if (aberto) desenhar();
    }
    // A dica das 27 horas e o "Alterar busca" mudam o valor por fora.
    campos.ini.addEventListener('change', sync);
    campos.fim.addEventListener('change', sync);

    function resumoTxt() {
      var p = parse(campos.ini.value), r = parse(campos.fim.value);
      if (!p || !r || r <= p) return 'Escolha o dia da devolução.';
      var dias = Math.max(1, Math.ceil((r - p - 3 * 3600 * 1000) / 864e5));
      var lim = new Date(p.getTime() + dias * 864e5 + 3 * 3600 * 1000);
      return '<b>' + dias + (dias === 1 ? ' diária' : ' diárias') + '</b> · devolva até ' + hour(lim) + ' do dia ' + day(lim) + ' sem custo extra';
    }

    function montarPainel() {
      painel = document.createElement('div');
      painel.className = 'site-cal' + (naModal ? ' site-cal--inline' : '');
      painel.setAttribute('role', 'dialog');
      painel.setAttribute('aria-label', 'Escolha as datas da reserva');
      painel.hidden = true;
      painel.innerHTML =
        '<div class="site-cal__top"><p class="site-cal__modo" aria-live="polite"></p>' +
        '<button class="asa-btn asa-btn--icon asa-btn--outline site-cal__x" type="button" aria-label="Fechar o calendário"><svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>' +
        '<div class="site-cal__nav"><button class="asa-btn asa-btn--icon asa-btn--outline" type="button" data-cal-mes="-1" aria-label="Mês anterior"><svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg></button>' +
        '<button class="asa-btn asa-btn--icon asa-btn--outline" type="button" data-cal-mes="1" aria-label="Próximo mês"><svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg></button></div>' +
        '<div class="site-cal__meses"></div>' +
        '<div class="site-cal__pe"><p class="site-cal__resumo"></p><button class="asa-btn asa-btn--ink site-cal__ok" type="button">Confirmar datas</button></div>';
      // Fora de modal, o painel vive no <body>: o hero cria camada própria e cortaria ou cobriria o calendário.
      if (naModal) { var linha = $('.asa-search__row', form); linha.parentNode.insertBefore(painel, linha.nextSibling); }
      else document.body.appendChild(painel);
      $('.site-cal__x', painel).addEventListener('click', function () { fechar(true); });
      $('.site-cal__ok', painel).addEventListener('click', function () { fechar(true); });
      $$('[data-cal-mes]', painel).forEach(function (b) {
        b.addEventListener('click', function () { mes = new Date(mes.getFullYear(), mes.getMonth() + +b.dataset.calMes, 1); desenhar(); });
      });
      painel.addEventListener('keydown', teclado);
      painel.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dia]');
        if (b && !b.disabled) escolher(new Date(+b.dataset.dia));
      });
    }

    function desenhar() {
      var hoje = semHora(new Date());
      var p = parse(campos.ini.value), r = parse(campos.fim.value);
      var pD = p && semHora(p), rD = r && semHora(r);
      var qtos = largo.matches && !naModal ? 2 : 1, html = '';
      for (var i = 0; i < qtos; i++) {
        var m = new Date(mes.getFullYear(), mes.getMonth() + i, 1);
        var nomeMes = MES_LONGO[m.getMonth()].charAt(0).toUpperCase() + MES_LONGO[m.getMonth()].slice(1);
        html += '<div class="site-cal__mes"><p class="asa-datepicker__header">' + nomeMes + ' de ' + m.getFullYear() + '</p>' +
          '<div class="asa-datepicker__grid" role="grid" aria-label="' + MES_LONGO[m.getMonth()] + ' de ' + m.getFullYear() + '">';
        SEMANA.forEach(function (w) { html += '<span class="asa-datepicker__weekday" aria-hidden="true">' + w.charAt(0).toUpperCase() + '</span>'; });
        for (var v = 0; v < m.getDay(); v++) html += '<span></span>';
        var n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
        for (var d = 1; d <= n; d++) {
          var dt = new Date(m.getFullYear(), m.getMonth(), d), t = dt.getTime();
          var off = dt < hoje || (modo === 'fim' && pD && dt < pD);
          var st = mesmoDia(dt, pD) ? 'start' : mesmoDia(dt, rD) ? 'end' : (pD && rD && dt > pD && dt < rD) ? 'in-range' : '';
          var rot = SEMANA[dt.getDay()] + ', ' + d + ' de ' + MES_LONGO[dt.getMonth()] + (st === 'start' ? ', retirada' : st === 'end' ? ', devolução' : '');
          html += '<button type="button" class="asa-datepicker__day" data-dia="' + t + '"' + (st ? ' data-state="' + st + '"' : '') +
            (mesmoDia(dt, hoje) ? ' data-hoje' : '') + (off ? ' disabled' : '') + ' tabindex="' + (mesmoDia(dt, foco) ? 0 : -1) + '" aria-label="' + rot + '"' +
            (st === 'start' || st === 'end' ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
        }
        html += '</div></div>';
      }
      $('.site-cal__meses', painel).innerHTML = html;
      $('.site-cal__modo', painel).textContent = modo === 'ini' ? 'Escolha o dia da retirada' : 'Agora, o dia da devolução';
      $('.site-cal__resumo', painel).innerHTML = resumoTxt();
      $('[data-cal-mes="-1"]', painel).disabled = mes <= new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    }

    function focarDia() {
      var b = $('[data-dia="' + semHora(foco).getTime() + '"]', painel);
      if (b) b.focus({ preventScroll: true });
    }

    function escolher(d) {
      var p = parse(campos.ini.value), r = parse(campos.fim.value);
      if (modo === 'ini' || (p && semHora(d) < semHora(p))) {
        var novo = new Date(d); novo.setHours(p ? p.getHours() : 10, p ? p.getMinutes() : 0, 0, 0);
        definir('ini', novo);
        // A devolução que ficou antes da nova retirada anda junto, mantendo a hora.
        if (!r || r <= novo) { var f = new Date(novo.getTime() + 864e5); if (r) f.setHours(r.getHours(), r.getMinutes()); definir('fim', f); }
        modo = 'fim';
        track('date_select', { campo: 'retirada', origem: form.dataset.origem || page });
      } else {
        var fim = new Date(d); fim.setHours(r ? r.getHours() : p.getHours(), r ? r.getMinutes() : p.getMinutes(), 0, 0);
        if (fim <= p) fim = new Date(p.getTime() + 3600 * 1000);
        definir('fim', fim);
        track('date_select', { campo: 'devolucao', origem: form.dataset.origem || page });
      }
      foco = d;
      desenhar();
      focarDia();
    }

    function teclado(e) {
      if (e.key === 'Escape') { e.preventDefault(); fechar(true); return; }
      if (!e.target.matches('[data-dia]')) return;
      var passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (e.key === 'PageUp' || e.key === 'PageDown') {
        e.preventDefault();
        foco = new Date(foco.getFullYear(), foco.getMonth() + (e.key === 'PageUp' ? -1 : 1), foco.getDate());
      } else if (passo) {
        e.preventDefault();
        foco = new Date(foco.getFullYear(), foco.getMonth(), foco.getDate() + passo);
      } else return;
      var ult = new Date(mes.getFullYear(), mes.getMonth() + (largo.matches && !naModal ? 2 : 1), 0);
      if (foco < mes || foco > ult) mes = new Date(foco.getFullYear(), foco.getMonth(), 1);
      desenhar();
      focarDia();
    }

    function fora(e) { if (aberto && !painel.contains(e.target) && !e.target.closest('.site-dt')) fechar(); }

    // O popover é fixo na tela, preso à linha da busca: o hero corta o que passa da borda dele.
    function posicionar() {
      if (!aberto || naModal || cel.matches) { if (painel) painel.removeAttribute('style'); return; }
      var r = ($('.asa-search__row', form) || form).getBoundingClientRect();
      var w = Math.min(680, r.width, innerWidth - 32);
      var x = Math.max(16, Math.min(r.left + (r.width - w) / 2, innerWidth - w - 16));
      var y = r.bottom + 8;
      // Sem espaço embaixo: abre por cima da linha.
      if (y + painel.offsetHeight > innerHeight - 8 && r.top - painel.offsetHeight - 8 > 8) y = r.top - painel.offsetHeight - 8;
      painel.style.cssText = 'position:fixed;top:' + y + 'px;left:' + x + 'px;width:' + w + 'px;right:auto;margin:0';
    }
    addEventListener('scroll', posicionar, { passive: true });
    addEventListener('resize', posicionar);

    function abrir(k) {
      if (!painel) montarPainel();
      modo = k;
      foco = parse(campos[k].value) || new Date();
      mes = new Date(foco.getFullYear(), foco.getMonth(), 1);
      if (k === 'fim' && largo.matches && !naModal) {
        var p = parse(campos.ini.value);
        if (p && (p.getFullYear() * 12 + p.getMonth()) === (foco.getFullYear() * 12 + foco.getMonth()) - 1) mes = new Date(p.getFullYear(), p.getMonth(), 1);
      }
      painel.hidden = false;
      aberto = true;
      ui.ini.b.setAttribute('aria-expanded', k === 'ini'); ui.fim.b.setAttribute('aria-expanded', k === 'fim');
      painel.dataset.campo = k;
      if (cel.matches && !naModal) document.documentElement.classList.add('site-cal-aberto');
      desenhar();
      posicionar();
      focarDia();
      document.addEventListener('pointerdown', fora, true);
    }
    function fechar(devolver) {
      if (!aberto) return;
      aberto = false;
      painel.hidden = true;
      document.documentElement.classList.remove('site-cal-aberto');
      ui.ini.b.setAttribute('aria-expanded', 'false'); ui.fim.b.setAttribute('aria-expanded', 'false');
      document.removeEventListener('pointerdown', fora, true);
      if (devolver) ui[modo].b.focus();
    }
    largo.addEventListener('change', function () { if (aberto) { desenhar(); posicionar(); } });
    sync();
    form.calendario = { sync: sync, fechar: fechar };
  }

  $$('[data-booking]').forEach(function (form) {
    form.noValidate = true;
    var pick = form.elements.retirada, ret = form.elements.devolucao, local = form.elements.local;
    var btn = $('button[type="submit"]', form);
    var label = $('.asa-btn__label', btn);
    var idle = label.textContent;
    var status = $('[data-status]', form);
    var line = $('[data-diaria]', form);

    var now = new Date(); now.setSeconds(0, 0);
    pick.min = toLocal(now);
    if (!pick.value) pick.value = toLocal(at(1, 10));
    if (!ret.value) ret.value = toLocal(at(4, 10));
    ret.min = pick.value;
    if (pick.type === 'datetime-local') calendario(form);

    var erros = [];
    function error(input, msg, tipo, link) {
      var box = document.getElementById(input.getAttribute('aria-describedby').split(' ').pop());
      var span = $('span', box);
      span.textContent = msg || '';
      if (msg && link) {
        var a = document.createElement('a');
        a.href = link[0]; a.textContent = link[1];
        span.appendChild(document.createTextNode(' ')); span.appendChild(a);
      }
      box.hidden = !msg;
      if (msg) erros.push({ error_field: input.name, error_type: tipo });
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
    // Limite da reserva diária: acima de 30 diárias (regra das 27 horas), a
    // busca indica o aluguel mensal. Os termos de hoje pedem novo contrato a
    // cada 30 dias (cláusula 4.5); o limite do motor espera confirmação.
    var MAX_DIAS = 30;
    function validate() {
      var p = parse(pick.value), r = parse(ret.value), ok = true;
      erros = [];
      if (!p) { error(pick, 'Escolha o dia da retirada.', 'vazio'); ok = false; }
      else if (p < new Date(Date.now() - 60000)) { error(pick, 'Escolha uma data e hora a partir de agora.', 'passado'); ok = false; }
      else error(pick, '');
      if (!r) { error(ret, 'Escolha o dia da devolução.', 'vazio'); ok = false; }
      else if (p && r <= p) { error(ret, 'A devolução precisa ser depois da retirada.', 'ordem'); ok = false; }
      else if (p && Math.ceil((r - p - 3 * 3600 * 1000) / 864e5) > MAX_DIAS) {
        error(ret, 'Para mais de ' + MAX_DIAS + ' dias, veja o aluguel mensal.', 'acima_maximo', ['/aluguel-mensal', 'Ver aluguel mensal']); ok = false;
      }
      else error(ret, '');
      return ok;
    }
    function diaria() {
      var p = parse(pick.value);
      if (!line || !p) return;
      var limit = new Date(p.getTime() + 3 * 3600 * 1000);
      $('[data-hora-retirada]', line).textContent = hour(p);
      $('[data-hora-limite]', line).textContent = hour(limit);
    }
    diaria();
    pick.addEventListener('change', function () {
      ret.min = pick.value;
      diaria();
      if (pick.hasAttribute('aria-invalid') || ret.hasAttribute('aria-invalid')) validate();
    });
    ret.addEventListener('change', function () { if (ret.hasAttribute('aria-invalid')) validate(); });

    /* Dica das 27 horas (página da diária): se a devolução passa das 3 horas
       de tolerância depois do último dia cheio, sugere o horário-limite.
       É dica, não erro. Supõe a tolerância no fim do contrato, a confirmar
       com o motor de reservas (PENDENCIAS.md). */
    var dica = $('[data-dica27]', form);
    if (dica) {
      var HORA = 3600 * 1000, DIA = 24 * HORA;
      var checar = function () {
        var p = parse(pick.value), r = parse(ret.value);
        dica.innerHTML = '';
        if (!p || !r || r <= p) return;
        var dias = Math.floor((r - p) / DIA), sobra = r - p - dias * DIA;
        if (dias < 1 || sobra <= 3 * HORA) return;
        var limite = new Date(p.getTime() + dias * DIA + 3 * HORA);
        var texto = document.createElement('span');
        texto.textContent = 'Seu horário de devolução passa da tolerância de 3 horas. Isso pode somar uma diária. Quer devolver até ' + hour(limite) + '?';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'asa-btn asa-btn--outline asa-btn--sm';
        b.textContent = 'Ajustar para ' + hour(limite);
        b.addEventListener('click', function () {
          ret.value = toLocal(limite);
          ret.dispatchEvent(new Event('change'));
          track('select_content', { content_type: 'ajuste_27h' });
          checar();
          ret.focus();
        });
        dica.appendChild(texto);
        dica.appendChild(b);
      };
      pick.addEventListener('change', checar);
      ret.addEventListener('change', checar);
      checar();
    }

    /* "Tenho um cupom": recolhido, abre sozinho quando a página ou a URL
       (?cupom=) já traz o código. */
    var cupom = $('[data-cupom]', form);
    var aplicado = '';
    if (cupom) {
      var campo = $('input', cupom);
      var msg = $('[data-cupom-msg]', cupom);
      var setMsg = function (tipo, texto) { msg.dataset.tipo = tipo; msg.textContent = texto; };
      var aplicar = function () {
        var codigo = campo.value.trim().toUpperCase();
        campo.value = codigo;
        if (!codigo) { aplicado = ''; setMsg('erro', 'Digite o código do cupom.'); campo.focus(); return; }
        var status = CUPONS[codigo] || 'invalido';
        track('coupon_apply', { coupon: codigo, status: status });
        if (status === 'valido') { aplicado = codigo; setMsg('ok', form.dataset.cupomOk || 'Cupom aplicado. O desconto aparece no resumo da reserva.'); }
        else if (status === 'expirado') { aplicado = ''; setMsg('erro', 'Esse cupom não está mais valendo. Veja as ofertas ativas na página de ofertas.'); }
        else { aplicado = ''; setMsg('erro', 'Não encontramos esse código. Confira se foi digitado sem espaços.'); }
      };
      $('[data-aplicar]', cupom).addEventListener('click', aplicar);
      campo.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); aplicar(); } });
      campo.addEventListener('input', function () { if (msg.textContent) setMsg('', ''); aplicado = ''; });
      var inicial = new URLSearchParams(location.search).get('cupom') || form.dataset.cupomInicial;
      if (inicial && !form.closest('[hidden]')) { campo.value = inicial; cupom.open = true; aplicar(); }
      form.usarCupom = function (codigo) { campo.value = codigo; cupom.open = true; aplicar(); };
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      if (!validate()) {
        erros.forEach(function (er) { track('search_error', er); });
        (pick.hasAttribute('aria-invalid') ? pick : ret).focus();
        return;
      }
      var ini = parse(pick.value), fim = parse(ret.value);
      track('search', {
        local_retirada: local.value, iata: local.value, origem: form.dataset.origem || page, artigo: form.dataset.artigo || '',
        // Diárias pela regra das 27 horas: as 3 primeiras horas além de cada 24 não abrem diária nova.
        dias: Math.max(1, Math.ceil((fim - ini - 3 * 3600 * 1000) / 864e5)),
        antecedencia: Math.max(0, Math.floor((ini - Date.now()) / 864e5)),
        cupom_aplicado: aplicado,
        categoria: form.dataset.categoria || '',
        grupo: form.dataset.grupo || ''
      });
      btn.disabled = true;
      btn.setAttribute('data-state', 'loading');
      label.textContent = 'Buscando carros…';
      // Segue para a vitrine com a busca na URL (local, datas e o cupom
      // aceito). Em produção quem responde é o motor de reservas.
      var q = new URLSearchParams({ local: local.value, retirada: pick.value, devolucao: ret.value });
      if (aplicado) q.set('cupom', aplicado);
      var destino = form.getAttribute('action') || '/reservas-online';
      // Páginas da frota: com um grupo escolhido ("Reservar grupo X"), a
      // busca vai direto para a etapa 2; sem grupo, para a vitrine já
      // filtrada pela categoria (data-filtro). Grupo esgotado volta à vitrine.
      var g = form.dataset.grupo, F = window.AsaFunil;
      if (g && !(F && F.grupo(g) && F.grupo(g).esgotado)) {
        destino = '/reservas-online/adicionais';
        q.set('grupo', g);
      } else if (form.dataset.filtro) {
        new URLSearchParams(form.dataset.filtro).forEach(function (v, k) { q.set(k, v); });
      }
      location.href = destino + '?' + q.toString();
    });
    form.resetBusca = function () {
      btn.disabled = false;
      btn.removeAttribute('data-state');
      label.textContent = form.dataset.grupo ? 'Continuar com o grupo ' + form.dataset.grupo : idle;
    };
    // Voltar pelo histórico devolve a página com o botão ainda em "Buscando".
    addEventListener('pageshow', function (e) { if (e.persisted) form.resetBusca(); });
  });

  /* ---------- Atalhos para a busca da página ----------
     data-local-busca="REC" escolhe o aeroporto, rola até a busca, leva o
     foco à retirada e avisa o leitor de tela. data-ir-busca só rola e
     foca o local. */
  var NOME_AEROPORTO = { REC: 'Aeroporto do Recife', FOR: 'Aeroporto de Fortaleza' };
  var LISO = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  function irBusca(foco) {
    var form = $('[data-booking]');
    if (!form) return null;
    form.scrollIntoView({ behavior: LISO, block: 'center' });
    form.elements[foco].focus({ preventScroll: true });
    return form;
  }
  $$('[data-local-busca]').forEach(function (b) {
    b.addEventListener('click', function () {
      var form = $('[data-booking]');
      if (!form) { location.href = '/?local=' + b.dataset.localBusca + '#reservar'; return; }
      form.elements.local.value = b.dataset.localBusca;
      irBusca('retirada');
      say(NOME_AEROPORTO[b.dataset.localBusca] + ' selecionado. Escolha as datas.');
    });
  });
  $$('[data-ir-busca]').forEach(function (a) {
    a.addEventListener('click', function (e) { if (irBusca('local')) e.preventDefault(); });
  });
  var localUrl = new URLSearchParams(location.search).get('local');
  if (localUrl && NOME_AEROPORTO[localUrl]) $$('[data-booking]').forEach(function (f) { f.elements.local.value = localUrl; });

  /* ---------- Prateleira: setas por card, desativadas nas pontas ---------- */
  $$('[data-shelf]').forEach(function (shelf) {
    var track = $('.asa-shelf__track', shelf);
    var prev = $('[data-shelf-prev][aria-controls="' + track.id + '"]');
    var next = $('[data-shelf-next][aria-controls="' + track.id + '"]');
    if (!prev || !next) return;
    function passo() {
      var card = track.firstElementChild;
      return card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 320;
    }
    function setas() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -passo(), behavior: LISO }); });
    next.addEventListener('click', function () { track.scrollBy({ left: passo(), behavior: LISO }); });
    track.addEventListener('scroll', setas, { passive: true });
    addEventListener('resize', setas);
    setas();
  });

  /* ---------- Lista de itens: view_item_list ao entrar na tela, select_item no CTA ---------- */
  $$('[data-lista]').forEach(function (lista) {
    var cards = $$('[data-item-cat]', lista);
    var itens = cards.map(function (c, i) { return { item_category: c.dataset.itemNome, item_list_id: lista.dataset.lista, index: i }; });
    var visto = false;
    var ver = function () {
      if (visto) return;
      visto = true;
      track('view_item_list', { item_list_id: lista.dataset.lista, item_list_name: lista.dataset.listaNome || lista.dataset.lista, items: itens });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ver(); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(lista);
    }
    cards.forEach(function (c, i) {
      var cta = $('[data-select-item]', c);
      if (cta) cta.addEventListener('click', function () { track('select_item', { item_list_id: lista.dataset.lista, items: [itens[i]] }); });
    });
  });

  /* ---------- Cupom: copiar o código ---------- */
  $$('[data-copiar]').forEach(function (b) {
    var box = b.closest('.asa-coupon');
    var input = $('.asa-coupon__code', box);
    var lbl = $('.asa-btn__label', b);
    var idle = lbl.textContent;
    var aviso = $('[role="status"]', box.parentNode);
    b.addEventListener('click', function () {
      var ok = function () {
        lbl.textContent = 'Código copiado';
        if (aviso) aviso.textContent = 'Código ' + input.value + ' copiado.';
        clearTimeout(b.t);
        b.t = setTimeout(function () { lbl.textContent = idle; if (aviso) aviso.textContent = ''; }, 3000);
      };
      // Sem acesso à área de transferência, o código fica selecionado para copiar pelo teclado.
      var manual = function () {
        input.select();
        if (aviso) aviso.textContent = 'Código selecionado. Copie com o teclado.';
      };
      track('coupon_copy', { coupon: input.value, origem: b.dataset.copiar || page });
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(input.value).then(ok, manual);
      else manual();
    });
  });

  /* ---------- "Usar cupom": preenche a busca da página e rola até ela ---------- */
  $$('[data-usar-cupom]').forEach(function (a) {
    a.addEventListener('click', function () {
      var form = $('[data-booking]');
      if (form && form.usarCupom) form.usarCupom(a.dataset.usarCupom);
    });
  });

  /* ---------- Promoções: view_promotion e select_promotion ---------- */
  var utm = new URLSearchParams(location.search).get('utm_campaign') || '';
  var promoData = function (el) {
    var d = { promotion_id: el.dataset.promo, promotion_name: el.dataset.promoNome || el.dataset.promo };
    if (el.dataset.promoSlot) d.creative_slot = el.dataset.promoSlot;
    if (utm) d.campanha_origem = utm;
    return d;
  };
  var promos = $$('[data-promo]');
  var vistas = [];
  var verPromo = function (el) {
    if (vistas.indexOf(el) !== -1 || el.closest('[hidden]')) return;
    vistas.push(el);
    track('view_promotion', promoData(el));
  };
  if ('IntersectionObserver' in window) {
    var ioPromo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { verPromo(e.target); ioPromo.unobserve(e.target); } });
    }, { threshold: 0.5 });
    promos.forEach(function (el) { if (el.hasAttribute('data-promo-carga')) verPromo(el); else ioPromo.observe(el); });
  }
  // O CTA fica dentro da promoção ou aponta para ela pelo id
  // (data-promo-cta="carnaval"), como o botão do fechamento.
  $$('[data-promo-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      var el = a.closest('[data-promo]') || $('[data-promo="' + a.dataset.promoCta + '"]');
      if (el) track('select_promotion', promoData(el));
    });
  });

  /* ---------- Contato de suporte: contact_click ----------
     Nas páginas de ajuda (assistência, fraude, acessibilidade, regras) o
     clique em ligar ou WhatsApp é sinal operacional, não lead de
     marketing: sai como contact_click, com o lugar e o contexto. */
  var contexto = document.body.dataset.contexto || page;
  $$('[data-contato]').forEach(function (a) {
    a.addEventListener('click', function () {
      track('contact_click', { method: a.dataset.contato, placement: a.dataset.placement || '', context: contexto });
    });
  });
  $$('[data-emergencia]').forEach(function (a) {
    a.addEventListener('click', function () { track('emergency_call_click', { number: a.dataset.emergencia }); });
  });
  $$('[data-conteudo]').forEach(function (a) {
    a.addEventListener('click', function () { track('select_content', { content_type: a.dataset.conteudo, item_id: a.dataset.item || '' }); });
  });

  /* ---------- Dúvida aberta: faq_expand ---------- */
  $$('details[data-faq-id]').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) track('faq_expand', d.dataset.faqTopic ? { question_id: d.dataset.faqId, topic: d.dataset.faqTopic } : { question_id: d.dataset.faqId }); });
  });

  /* ---------- Artigo: leitura até 90% ---------- */
  var article = $('[data-artigo]');
  if (article) {
    var sent = false;
    addEventListener('scroll', function () {
      if (sent) return;
      var box = article.getBoundingClientRect();
      if (box.height && (innerHeight - box.top) / box.height >= 0.9) {
        sent = true;
        track('scroll', { percent_scrolled: 90, artigo: article.dataset.artigo });
      }
    }, { passive: true });
  }

  /* ---------- Índice de texto longo ---------- */
  var toc = $('[data-toc]');
  if (toc) {
    var desk = matchMedia('(min-width: 1024px)');
    var syncToc = function () { if (desk.matches) toc.open = true; };
    syncToc();
    desk.addEventListener('change', syncToc);
    var links = $$('.asa-toc__link', toc);
    var alvos = links.map(function (a) { return document.getElementById(a.hash.slice(1)); }).filter(Boolean);
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        if (!desk.matches) toc.open = false;
        if (toc.dataset.tocEvento) track('select_content', { content_type: toc.dataset.tocEvento, item_id: a.hash.slice(1) });
      });
    });
    if ('IntersectionObserver' in window && alvos.length) {
      var marcar = function (id) {
        links.forEach(function (a) {
          if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      };
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) marcar(e.target.id); });
      }, { rootMargin: '-20% 0px -70% 0px' });
      alvos.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Abas com painel (role="tab") ---------- */
  $$('[data-tabs]').forEach(function (bar) {
    var tabs = $$('[role="tab"]', bar);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        if (bar.hasAttribute('data-tabs-evento') && t.getAttribute('aria-selected') !== 'true') track('tab_select', { aba: t.dataset.aba || t.textContent.trim() });
        select(t);
      });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (n) { e.preventDefault(); select(tabs[(i + n + tabs.length) % tabs.length], true); }
      });
    });
    select(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
  });

  /* ---------- Download de documento ---------- */
  $$('[data-download]').forEach(function (a) {
    a.addEventListener('click', function () {
      track('file_download', { file_name: a.dataset.download, tipo_documento: a.dataset.tipo || '' });
    });
  });

  /* ---------- Imprimir ou salvar em PDF ---------- */
  $$('[data-imprimir]').forEach(function (b) {
    b.addEventListener('click', function () {
      track('print_terms', { pagina: b.dataset.imprimir });
      window.print();
    });
  });

  /* ---------- Quem somos: linha de negócio e avaliações ---------- */
  $$('[data-linha]').forEach(function (a) {
    a.addEventListener('click', function () { track('select_content', { content_type: 'linha_negocio', item_id: a.dataset.linha }); });
  });
  $$('[data-reviews]').forEach(function (a) {
    a.addEventListener('click', function () { track('click_reviews', { loja: a.dataset.reviews }); });
  });

  /* ---------- Pré-cadastro (página-ponte): precadastro_click ---------- */
  $$('[data-precadastro-click]').forEach(function (a) {
    a.addEventListener('click', function () { track('precadastro_click', { link_url: a.href, page_type: page, placement: a.dataset.precadastroClick }); });
  });

  /* ---------- Clique em card de artigo ---------- */
  $$('[data-slug]').forEach(function (card) {
    var link = $('a', card);
    if (!link) return;
    link.addEventListener('click', function () {
      track('select_content', { content_type: 'artigo', item_id: card.dataset.slug, categoria: card.dataset.categoria });
    });
  });
})();
