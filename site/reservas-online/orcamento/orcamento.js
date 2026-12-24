/* ==========================================================================
   ORÇAMENTO VIVO · rota alternativa de reserva (protótipo local).
   A pessoa conta a viagem e o carro, o total e a caução respondem na hora.
   Conta, frota, proteções e resumo são os de funil.js; daqui a reserva segue
   para a mesma etapa de dados (/reservas-online/checkout).

   - Viagem e escolhas ficam na URL. "Guardar orçamento" é esse endereço: ele
     não guarda preço, que é calculado de novo ao abrir.
   - "grupo" só vai na URL quando a pessoa escolheu o carro; sem ele, vale o
     indicado (o de menor diária entre os que cabem).
   ========================================================================== */
(function () {
  'use strict';

  var F = window.AsaFunil, fmt = F.fmt;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var LISO = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  /* Malas grandes por grupo: tabela do totem (config/grupos-atributos.json).
     A vitrine do site usa faixas ("2–3"), que não servem para afirmar que cabe.
     A Operação ainda precisa conferir uma tabela única. */
  var MALAS = { 'A': 1, 'B': 2, 'B+': 2, 'C+': 3, 'D': 2, 'D+': 2, 'E+': 3, 'F+': 3, 'G+': 4, 'H': 3, 'I+': 2, 'J+': 2, 'N+': 2, 'O+': 3, 'P+': 3 };
  var LIMITES = { pessoas: [1, 7], malas: [0, 4] };
  var MAX_DIAS = 30;               // o mesmo limite da busca (site.js)

  var q = new URLSearchParams(location.search);
  function numero(chave, padrao) {
    var n = parseInt(q.get(chave), 10), l = LIMITES[chave];
    return isNaN(n) ? padrao : Math.max(l[0], Math.min(l[1], n));
  }
  var v = {
    pessoas: numero('pessoas', 2), malas: numero('malas', 1), auto: q.get('auto') === '1',
    pagar: ['agora', 'retirada'].indexOf(q.get('pagar')) !== -1 ? q.get('pagar') : '',
    cartao: ['condutor', 'outra', 'nao'].indexOf(q.get('cartao')) !== -1 ? q.get('cartao') : '',
    escolhido: F.grupo(q.get('grupo')) ? q.get('grupo') : ''
  };
  var s = F.estado();
  s.protecao = s.protecao || F.PROTECOES.filter(function (p) { return p.id === F.PROTECAO_PADRAO; })[0];
  s.upgrade = null;

  /* A busca já abre com a viagem da URL; precisa vir antes do site.js. */
  var form = $('[data-booking]');
  if (s.busca) {
    form.elements.retirada.value = fmt.toLocal(s.ini);
    form.elements.devolucao.value = fmt.toLocal(s.fim);
  }

  var plural = function (n, um, varios) { return n + ' ' + (n === 1 ? um : varios); };
  var modelo = function (c) { return c.modelo.replace(/ \d\.\d.*$/, ''); };

  /* ---------- Viagem ---------- */
  function lerViagem() {
    var e = F.estado('?' + new URLSearchParams({ local: form.elements.local.value, retirada: form.elements.retirada.value, devolucao: form.elements.devolucao.value }));
    s.local = e.local; s.ini = e.ini; s.fim = e.fim; s.dias = e.dias; s.limite = e.limite; s.busca = e.busca;
    if (!e.busca) return 'A devolução precisa ser depois da retirada.';
    if (e.ini < new Date(Date.now() - 60000)) return 'Escolha uma retirada a partir de agora.';
    if (e.dias > MAX_DIAS) return 'Para mais de ' + MAX_DIAS + ' dias, veja o aluguel mensal.';
    return '';
  }

  /* ---------- Carros que cabem ---------- */
  function cabem() {
    return F.grupos().filter(function (c) {
      return !c.esgotado && c.lugares >= v.pessoas && MALAS[c.g] >= v.malas && (!v.auto || c.cambio === 'Automático');
    }).sort(function (a, b) { return a.tarifa - b.tarifa; });
  }
  function conta(grupo, pagar) {
    return F.calcular(Object.assign({}, s, { grupo: grupo, antecipado: (pagar || forma) === 'agora' }));
  }

  /* ---------- Tela ---------- */
  /* Sem escolha da pessoa, "agora" só vem marcado quando sai mais barato: pagar antes
     tem multa de cancelamento, e com o cupom valendo mais não há o que ganhar. */
  var forma = 'agora';
  var antes = null, erroViagem = '', lista = [];
  function texto(sel, t) { $(sel).textContent = t; }

  function endereco() {
    return F.url(location.pathname, s, {
      grupo: v.escolhido, pessoas: v.pessoas, malas: String(v.malas), auto: v.auto ? '1' : '',
      cartao: v.cartao, pagar: v.pagar, responsavel: ''
    });
  }

  function desenhar(motivo) {
    erroViagem = lerViagem();
    s.responsavel = v.cartao === 'outra';
    lista = erroViagem ? [] : cabem();
    if (!erroViagem && v.escolhido && !lista.some(function (c) { return c.g === v.escolhido; })) v.escolhido = '';
    s.grupo = lista.filter(function (c) { return c.g === v.escolhido; })[0] || lista[0] || null;
    if (s.grupo) forma = v.pagar || (conta(s.grupo, 'agora').total < conta(s.grupo, 'retirada').total ? 'agora' : 'retirada');
    if (!erroViagem) history.replaceState(null, '', endereco());

    var msg = $('[data-viagem-msg]');
    msg.dataset.tipo = erroViagem ? 'erro' : '';
    msg.textContent = erroViagem || plural(s.dias, 'diária', 'diárias') + '. Você devolve até as ' + fmt.hora(s.limite) + ' do dia ' + fmt.data(s.limite) + ' sem pagar outra.';
    if (erroViagem && s.dias > MAX_DIAS) msg.insertAdjacentHTML('beforeend', ' <a href="/aluguel-mensal">Ver aluguel mensal</a>');

    ['pessoas', 'malas'].forEach(function (k) {
      texto('[data-valor="' + k + '"]', v[k]);
      $$('[data-muda="' + k + '"]').forEach(function (b) { b.disabled = v[k] === LIMITES[k][+b.dataset.passo > 0 ? 1 : 0]; });
    });
    $('#orc-auto').checked = v.auto;
    $$('input[name="cartao"]').forEach(function (r) { r.checked = r.value === v.cartao; });
    $$('input[name="pagar"]').forEach(function (r) { r.checked = r.value === forma; });
    $$('input[name="protecao"]').forEach(function (r) { r.checked = r.value === s.protecao.id; });

    var tem = !!s.grupo;
    $$('[data-com-carro]').forEach(function (el) { el.hidden = !tem; });
    $('[data-sem-carro]').hidden = tem;
    if (!tem) {
      texto('[data-sem-titulo]', erroViagem ? 'Confira as datas da viagem' : 'Nenhum carro leva tudo isso');
      texto('[data-sem-texto]', erroViagem || 'Não há carro livre para ' + plural(v.pessoas, 'pessoa', 'pessoas') + ' e ' + plural(v.malas, 'mala grande', 'malas grandes') + (v.auto ? ', com câmbio automático' : '') + '. Tire uma mala' + (v.auto ? ', aceite câmbio manual' : '') + ' ou fale com a equipe no 0800 080 0015.');
      texto('[data-delta]', '');
      antes = null;
      return;
    }
    carro();
    pagamento();
    caucao();
    protecao();
    diferenca(motivo);
  }

  function carro() {
    var c = s.grupo, r = conta(c), menor = lista[0], foto = $('[data-foto]');
    var src = window.ASA_URL ? window.ASA_URL(c.foto) : c.foto;
    if (foto.getAttribute('src') !== src) { foto.src = src; foto.alt = c.modelo + ', ' + c.cat.toLowerCase() + ' da frota Asa'; }
    texto('[data-nome]', modelo(c) + ' ou similar');
    texto('[data-specs]', c.cat + ', grupo ' + c.g + ' · ' + c.lugares + ' lugares · ' + c.cambio);
    var leva = 'Leva ' + plural(v.pessoas, 'pessoa', 'pessoas') + (v.malas ? ' e ' + plural(v.malas, 'mala grande', 'malas grandes') : '') + '. ';
    texto('[data-porque]', leva + (c.g !== menor.g
      ? 'O ' + modelo(menor) + ' também leva, por ' + fmt.real(r.total - conta(menor).total) + ' a menos.'
      : lista.length > 1 ? 'É o menor preço entre os ' + lista.length + ' carros que cabem na sua viagem.' : 'É o único livre que cabe na sua viagem.'));
    texto('[data-total]', fmt.real(r.total));
    texto('[data-total-nota]', 'Total de ' + plural(s.dias, 'diária', 'diárias') + ', com proteção e taxa de 12%, pagando ' + (forma === 'agora' ? 'agora.' : 'na retirada.'));
    var outra = conta(c, forma === 'agora' ? 'retirada' : 'agora').total;
    $('[data-total-outra]').hidden = outra === r.total;
    texto('[data-total-outra]', 'Pagando ' + (forma === 'agora' ? 'na retirada' : 'agora') + ': ' + fmt.real(outra) + '.');
    texto('[data-barra-total]', fmt.real(r.total));
    texto('[data-barra-carro]', modelo(c));

    var outros = $('[data-outros]');
    outros.hidden = lista.length < 2;
    texto('[data-outros-titulo]', 'Ver os ' + lista.length + ' carros que cabem');
    var foco = document.activeElement && document.activeElement.name === 'carro';
    $('[data-outros-lista]').innerHTML = lista.map(function (o) {
      return '<label class="asa-choice asa-choice--card"><input class="asa-choice__input" type="radio" name="carro" value="' + o.g + '"' + (o.g === c.g ? ' checked' : '') + '>' +
        '<span class="asa-choice__text"><span class="asa-choice__title">' + fmt.esc(modelo(o)) + ' ou similar</span><span class="asa-choice__note">' + o.cat + ' · até ' + plural(MALAS[o.g], 'mala grande', 'malas grandes') + '</span></span>' +
        '<span class="asa-choice__price">' + fmt.real(conta(o).total) + '</span></label>';
    }).join('');
    if (foco) $('input[name="carro"]:checked').focus();

    var completo = Object.assign({}, s, { antecipado: forma === 'agora' });
    $('[data-resumo]').innerHTML = F.resumo(completo, r, { caucao: false });
  }

  function pagamento() {
    var agora = conta(s.grupo, 'agora').total, depois = conta(s.grupo, 'retirada').total;
    texto('[data-preco-agora]', fmt.real(agora));
    texto('[data-preco-retirada]', fmt.real(depois));
    texto('[data-economia]', 'Cartão de crédito ou Pix. ' + (depois > agora ? fmt.real(depois - agora) + ' a menos. ' : 'Pagar agora não muda o preço: o desconto do cupom é maior e já está no total. ') + 'O cancelamento tem multa de 30% a 70%, conforme a antecedência.');
  }

  var ICONE = '<svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>';
  function caucao() {
    var valor = fmt.real(F.caucao(s.grupo.g));
    texto('[data-caucao]', valor);
    var dia = fmt.real(F.ADICIONAIS.responsavel.dia);
    var r = {
      '': null,
      condutor: ['info', 'Leve o cartão físico ao balcão', 'Ele precisa estar no nome de quem vai dirigir e ter ' + valor + ' de limite livre para a caução.'],
      outra: ['info', 'Essa pessoa vai ao balcão com você', 'Ela leva documento e o cartão físico, com ' + valor + ' de limite livre. Entra como responsável financeiro: ' + dia + ' por dia, mais a taxa, já somados no total.'],
      nao: ['warn', 'Sem esse cartão, o carro não é liberado', 'Débito, cartão virtual e pré-pago não servem para a caução. Se outra pessoa tiver um cartão de crédito físico, ela pode ir ao balcão com você: escolha "De outra pessoa".']
    }[v.cartao];
    var html = r ? '<div class="asa-alert asa-alert--' + r[0] + '">' + ICONE + '<div class="asa-alert__body"><span class="asa-alert__title">' + r[1] + '</span><span class="asa-alert__text">' + r[2] + '</span></div></div>' : '';
    var caixa = $('[data-cartao-msg]');
    if (caixa.innerHTML !== html) caixa.innerHTML = html;
    if (v.cartao) $('#orc-cartao-erro').hidden = true;
  }

  function protecao() {
    F.PROTECOES.forEach(function (p) { texto('[data-prot-preco="' + p.id + '"]', fmt.real(p.dia) + ' por dia'); });
    $$('[data-adicionais]').forEach(function (a) { a.href = F.url('/reservas-online/adicionais', s); });
  }

  /* O que a última escolha mudou, dito perto do dedo e ao leitor de tela. */
  function diferenca(motivo) {
    var agora = { g: s.grupo.g, total: conta(s.grupo).total };
    if (antes && motivo) {
      var d = Math.round((agora.total - antes.total) * 100) / 100;
      var valor = d ? fmt.real(Math.abs(d)) + (d > 0 ? ' a mais' : ' a menos') : 'mesmo total';
      var frase = agora.g !== antes.g ? 'O carro mudou para ' + modelo(s.grupo) + ': ' + valor + '.'
        : d ? 'Total atualizado: ' + valor + '.' : 'O ' + modelo(s.grupo) + ' continua servindo, pelo mesmo total.';
      texto('[data-delta]', motivo === 'necessidade' ? frase : '');
      texto('[data-anuncio]', motivo === 'necessidade' ? '' : frase);
    }
    antes = agora;
  }

  /* ---------- Reservar e guardar ---------- */
  function reservar(e) {
    e.preventDefault();
    if (!s.grupo) return;
    if (!v.cartao || v.cartao === 'nao') {
      $('#orc-cartao-erro').hidden = !!v.cartao;
      $('#orc-caucao').scrollIntoView({ behavior: LISO, block: 'start' });
      ($('input[name="cartao"]:checked') || $('input[name="cartao"]')).focus({ preventScroll: true });
      return;
    }
    // A forma de pagamento já chega marcada; o checkout guarda isso na aba.
    var d = F.ler('asa-checkout') || {};
    if (forma === 'retirada') d.pagamento = 'pagar_retirada';
    else if (!F.antecipado(d.pagamento)) d.pagamento = 'credito_online';
    F.gravar('asa-checkout', d);
    location.href = F.url('/reservas-online/checkout', s);
  }

  function guardar() {
    var link = location.origin + endereco(), msg = $('[data-guardar-msg]');
    var nota = 'O link abre esta viagem com as suas escolhas. O preço é calculado de novo quando você abrir.';
    var aMao = function () {
      msg.textContent = nota;
      var campo = $('[data-guardar-link]');
      campo.hidden = false; $('input', campo).value = link; $('input', campo).select();
    };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      navigator.share({ title: 'Meu orçamento na Asa', url: link }).then(function () { msg.textContent = nota; }, function (err) { if (err.name !== 'AbortError') aMao(); });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(link).then(function () { msg.textContent = 'Link copiado. ' + nota; }, aMao);
    } else aMao();
  }

  document.addEventListener('DOMContentLoaded', function () {
    ['local', 'retirada', 'devolucao'].forEach(function (k) {
      form.elements[k].addEventListener('change', function () { desenhar('viagem'); });
    });
    $$('[data-muda]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.muda;
        v[k] = Math.max(LIMITES[k][0], Math.min(LIMITES[k][1], v[k] + +b.dataset.passo));
        desenhar('necessidade');
        // No limite o botão fica desabilitado; o foco passa para o vizinho.
        if (b.disabled) $('[data-muda="' + k + '"]:not(:disabled)').focus();
      });
    });
    $('#orc-auto').addEventListener('change', function (e) { v.auto = e.target.checked; desenhar('necessidade'); });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'carro') { v.escolhido = t.value === lista[0].g ? '' : t.value; desenhar('carro'); }
      else if (t.name === 'pagar') { v.pagar = t.value; desenhar('pagamento'); }
      else if (t.name === 'cartao') { v.cartao = t.value; desenhar('cartao'); }
      else if (t.name === 'protecao') { s.protecao = F.PROTECOES.filter(function (p) { return p.id === t.value; })[0]; desenhar('protecao'); }
    });
    $$('[data-reservar]').forEach(function (b) { b.addEventListener('click', reservar); });
    $('[data-guardar]').addEventListener('click', guardar);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { $('[data-barra]').classList.toggle('site-sumbar--fora', es[0].isIntersecting); }).observe($('.site-sum__actions'));
    }
    desenhar();
  });
})();
