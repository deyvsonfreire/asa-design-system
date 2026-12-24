/* ==========================================================================
   TRABALHE CONOSCO · filtros da lista e formulário de candidatura.
   Filtros na URL (?cidade=&area=&tipo=). Sem JS, todas as vagas aparecem.
   O envio vai para data-endpoint; vazio, é simulado (protótipo). Estados:
   ?erro (falha no envio), ?encerrada (a vaga fechou durante o preenchimento).
   GA4 recebe só código, área, cidade e tipo da vaga, nunca dado do candidato.
   Contrato com o sistema: CONTRATO-SISTEMA.md.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var track = window.asaTrack || function () {};

  /* ---------- Lista e filtros ---------- */
  var filtros = $('[data-filtros]');
  if (filtros) {
    var itens = $$('[data-vagas] > li');
    var conta = $('[data-contagem]'), vazio = $('[data-vazio]'), ul = $('[data-vagas]');
    var CAMPOS = ['cidade', 'area', 'tipo'];
    var aplicar = function () {
      var f = {};
      CAMPOS.forEach(function (c) { f[c] = filtros.elements[c].value; });
      var n = itens.filter(function (li) {
        var ok = (!f.cidade || li.dataset.cidade === f.cidade) && (!f.area || li.dataset.area === f.area) &&
          (!f.tipo || (f.tipo === 'pcd' ? li.dataset.pcd === 'sim' : li.dataset.tipo === f.tipo));
        li.hidden = !ok;
        return ok;
      }).length;
      conta.textContent = n === 1 ? '1 vaga aberta' : n + ' vagas abertas';
      conta.hidden = ul.hidden = !n;
      vazio.hidden = !!n;
      return n;
    };
    var gravarUrl = function () {
      var u = new URL(location.href);
      CAMPOS.forEach(function (c) { var v = filtros.elements[c].value; if (v) u.searchParams.set(c, v); else u.searchParams.delete(c); });
      history.replaceState(null, '', u);
    };
    var q = new URLSearchParams(location.search);
    CAMPOS.forEach(function (c) {
      var s = filtros.elements[c], v = q.get(c);
      if (v && $$('option', s).some(function (o) { return o.value === v; })) s.value = v;
    });
    filtros.hidden = false;
    aplicar();
    filtros.addEventListener('submit', function (e) { e.preventDefault(); });
    filtros.addEventListener('change', function (e) {
      gravarUrl();
      track('filter_applied', { page_type: 'vagas', filtro: e.target.name, valor: e.target.value || 'todos', resultados: aplicar() });
    });
    $('[data-limpar]').addEventListener('click', function () {
      filtros.reset();
      CAMPOS.forEach(function (c) { filtros.elements[c].value = ''; });
      gravarUrl(); aplicar(); filtros.elements.cidade.focus();
    });
    ul.addEventListener('click', function (e) {
      var a = e.target.closest('[data-vaga]');
      if (a) track('select_content', { content_type: 'vaga', content_id: a.dataset.vaga });
    });
  }

  /* ---------- Candidatura ---------- */
  var form = $('[data-candidatura]');
  if (!form) return;
  var MB5 = 5 * 1024 * 1024;
  var cvObrig = form.dataset.curriculoObrigatorio === 'true';
  var vaga = { vaga: form.dataset.vaga || 'banco_de_talentos', area: form.dataset.area, cidade: form.dataset.cidade, tipo_vaga: form.dataset.tipo };
  var aviso = $('[data-aviso]', form), btn = $('button[type="submit"]', form), rotulo = $('.asa-btn__label', btn), textoBtn = rotulo.textContent;
  var arquivo = $('#cd-curriculo'), exp = $('#cd-experiencia'), resp = $('[data-responsavel]');
  var dig = function (v) { return v.replace(/\D/g, ''); };
  var celular = function (v) { return dig(v).length === 11 ? '' : 'Digite o celular com DDD, 11 números.'; };
  var menor = function () { var r = $('input[name="maioridade"]:checked', form); return !!r && r.value === 'nao'; };

  var REGRAS = {
    'cd-nome': function (v) { return v.trim() ? '' : 'Digite seu nome.'; },
    'cd-email': function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Confira o e-mail. Falta o @ ou o domínio.'; },
    'cd-celular': celular,
    'cd-cidade': function (v) { return v.trim() ? '' : 'Digite a cidade onde você mora.'; },
    'cd-area': function (v) { return v ? '' : 'Escolha uma área.'; },
    'cd-praca': function (v) { return v ? '' : 'Escolha onde quer trabalhar.'; },
    'cd-curriculo': function () {
      var f = arquivo.files[0];
      if (!f) return cvObrig ? 'Esta vaga pede o currículo. Anexe um arquivo PDF ou DOCX.' : '';
      if (!/\.(pdf|docx)$/i.test(f.name)) return 'Use um arquivo PDF ou DOCX.';
      if (!f.size) return 'O arquivo está vazio. Escolha outro.';
      return f.size > MB5 ? 'O arquivo passa de 5 MB. Escolha um menor.' : '';
    },
    'cd-experiencia': function (v) {
      if (cvObrig || arquivo.files[0]) return '';
      return v.trim().length >= 20 ? '' : 'Anexe o currículo ou conte sua experiência em pelo menos 20 caracteres.';
    },
    'cd-curso': function (v) { return v.trim() ? '' : 'Digite o nome do curso.'; },
    'cd-conclusao': function (v) { return v.trim() ? '' : 'Digite o mês e o ano.'; },
    'cd-resp-nome': function (v) { return !menor() || v.trim() ? '' : 'Digite o nome do responsável.'; },
    'cd-resp-celular': function (v) { return menor() ? celular(v) : ''; },
    'cd-pcd': function (_, i) { return i.checked ? '' : 'Esta vaga é reservada para PCD. Marque para confirmar.'; },
    'cd-banco': function (_, i) { return !i.required || i.checked ? '' : 'Marque a autorização para guardar seu currículo.'; }
  };

  function mostrar(id, msg, alvos) {
    var box = document.getElementById(id + '-erro');
    $('span', box).textContent = msg;
    box.hidden = !msg;
    alvos.forEach(function (i) { if (msg) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); });
  }

  // Ordem do documento: o foco vai para o primeiro erro da tela.
  var campos = $$('input[id], textarea, select, [data-escolha]', form).map(function (n) {
    if (n.dataset.escolha) {
      var nome = n.dataset.escolha, rs = $$('input', n);
      return { id: 'cd-' + nome, alvos: rs, testa: function () { return rs.some(function (r) { return r.checked; }) ? '' : 'Escolha uma opção.'; } };
    }
    return REGRAS[n.id] ? { id: n.id, alvos: [n], testa: function () { return REGRAS[n.id](n.value, n); } } : null;
  }).filter(Boolean);
  function validar(c) { var m = c.testa(); mostrar(c.id, m, c.alvos); return !m; }

  campos.forEach(function (c) {
    c.alvos.forEach(function (i) {
      var troca = i.type === 'radio' || i.type === 'checkbox' || i.type === 'file' || i.tagName === 'SELECT';
      i.addEventListener(troca ? 'change' : 'blur', function () {
        if (!troca && !i.value && !i.hasAttribute('aria-invalid')) return;
        validar(c);
      });
      i.addEventListener('input', function () { if (i.hasAttribute('aria-invalid') && !c.testa()) mostrar(c.id, '', c.alvos); });
    });
  });

  // Anexar o currículo resolve o erro do campo de experiências.
  arquivo.addEventListener('change', function () { if (!REGRAS['cd-experiencia'](exp.value)) mostrar('cd-experiencia', '', [exp]); });
  exp.addEventListener('input', function () { $('#cd-experiencia-conta').textContent = exp.value.length + '/1000'; });
  if (resp) $$('input[name="maioridade"]', form).forEach(function (r) { r.addEventListener('change', function () { resp.hidden = !menor(); }); });

  $$('input[type="tel"]', form).forEach(function (t) {
    t.addEventListener('input', function () {
      var d = dig(t.value).slice(0, 11), v = d;
      if (d.length > 2) v = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) v = '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
      t.value = v;
    });
  });

  var comecou = false;
  form.addEventListener('input', function () {
    if (comecou) return;
    comecou = true;
    track('form_start', Object.assign({ form_id: 'candidatura' }, vaga));
  });

  function avisar(titulo, texto, link) {
    aviso.innerHTML = '<div class="asa-alert asa-alert--error"><svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><div class="asa-alert__body"><span class="asa-alert__title"></span><span class="asa-alert__text"></span></div></div>';
    $('.asa-alert__title', aviso).textContent = titulo;
    $('.asa-alert__text', aviso).textContent = texto + (link ? ' ' : '');
    if (link) {
      var a = document.createElement('a');
      a.href = link.href; a.textContent = link.texto;
      $('.asa-alert__text', aviso).appendChild(a);
    }
    aviso.scrollIntoView({ block: 'center' });
  }

  // Uma chave por preenchimento: reenviar depois de uma falha não duplica a candidatura.
  var chave = window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);

  function enviar() {
    var destino = form.dataset.endpoint;
    if (!destino) {
      return new Promise(function (ok) {
        setTimeout(function () { ok(/[?&]erro\b/.test(location.search) ? 500 : /[?&]encerrada\b/.test(location.search) ? 409 : 201); }, 800);
      });
    }
    var dados = new FormData(form);
    dados.append('vaga_codigo', form.dataset.vaga);
    if (!menor()) { dados.delete('responsavel_nome'); dados.delete('responsavel_celular'); }
    return fetch(destino, { method: 'POST', body: dados, headers: { 'Idempotency-Key': chave } }).then(function (r) { return r.status; });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    var erros = campos.filter(function (c) { return !validar(c); });
    if (erros.length) {
      track('form_error', Object.assign({ form_id: 'candidatura', error_fields: erros.map(function (c) { return c.id.replace('cd-', ''); }).join(',') }, vaga));
      erros[0].alvos[0].focus();
      return;
    }
    if ($('#cd-site').value) return; // robô preencheu o campo oculto
    btn.disabled = true;
    btn.setAttribute('data-state', 'loading');
    rotulo.textContent = 'Enviando…';
    aviso.innerHTML = '';
    enviar().catch(function () { return 0; }).then(function (status) {
      btn.disabled = false;
      btn.removeAttribute('data-state');
      rotulo.textContent = textoBtn;
      if (status >= 200 && status < 300) {
        track('job_application', vaga);
        var fim = $('[data-concluida]');
        form.hidden = true;
        fim.hidden = false;
        fim.focus();
        fim.scrollIntoView({ block: 'center' });
        return;
      }
      track('form_error', Object.assign({ form_id: 'candidatura', error_type: status === 409 ? 'vaga_encerrada' : 'envio' }, vaga));
      if (status === 409) avisar('As inscrições acabaram de encerrar', 'Você ainda pode deixar seu currículo para outras vagas.', { href: '/trabalhe-conosco/banco-de-talentos', texto: 'Ir para o banco de talentos' });
      else avisar('Não conseguimos enviar agora', 'Seus dados continuam no formulário. Confira a internet e tente de novo.');
    });
  });
})();
