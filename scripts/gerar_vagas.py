#!/usr/bin/env python3
"""Gera as páginas de vagas a partir de site/trabalhe-conosco/vagas.json.

Escreve:
  - a lista dentro de site/trabalhe-conosco/index.html (entre as marcas vagas:lista);
  - site/trabalhe-conosco/vagas/<slug>/index.html, uma por vaga;
  - site/trabalhe-conosco/banco-de-talentos/index.html.

As páginas geradas não se editam à mão: mude o JSON ou este script e rode de
novo. Enquanto "exemplo" for true no JSON, todas saem com aviso de rascunho e
noindex, e sem o JSON-LD JobPosting. O contrato com o sistema de recrutamento
está em site/trabalhe-conosco/CONTRATO-SISTEMA.md.

Uso:
    python3 scripts/gerar_vagas.py
"""
import datetime
import html
import json
import os
import re

import parciais

SITE = parciais.SITE
BASE = os.path.join(SITE, "trabalhe-conosco")
DOMINIO = "https://asalocadora.com.br"
CIDADES = {"recife": ("Recife", "PE"), "fortaleza": ("Fortaleza", "CE")}
AREAS = {"atendimento": "Atendimento e balcão", "patio": "Pátio e manutenção",
         "administrativo": "Administrativo", "comercial": "Comercial, marketing e TI"}
TIPOS = {"clt": "CLT", "aprendiz": "Jovem aprendiz", "estagio": "Estágio", "temporario": "Temporário"}
SCHEMA_TIPO = {"clt": "FULL_TIME", "aprendiz": "PART_TIME", "estagio": "INTERN", "temporario": "TEMPORARY"}
SEP = '<li aria-hidden="true"><svg class="asa-breadcrumb__sep" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6" fill="none" stroke="currentColor" stroke-width="2"/></svg></li>'
ICO_AVISO = '<svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
ICO_ERRO = '<svg class="asa-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
EMAIL_RH = '<a href="mailto:trabalheconosco@asalocadora.com.br">trabalheconosco@asalocadora.com.br</a>'
e = lambda s: html.escape(str(s), quote=True)


def data(iso):
    return datetime.date.fromisoformat(iso).strftime("%d/%m/%Y")


def aberta(v):
    return v["situacao"] == "publicada" and v["inscricoes_ate"] >= datetime.date.today().isoformat()


def salario(v, exemplo=False):
    s = v["salario"]
    if s is None:
        return "Informado pelo RH na conversa"
    f = lambda n: "R$ " + "{:,.2f}".format(n).replace(",", "x").replace(".", ",").replace("x", ".")
    t = f(s["min"]) if s["min"] == s["max"] else "De %s a %s" % (f(s["min"]), f(s["max"]))
    return t + (' <span class="site-pending">[valor fictício]</span>' if exemplo else "")


def aviso(texto):
    return ('<div class="asa-alert asa-alert--warn site-draft" role="note">%s<div class="asa-alert__body">'
            '<span class="asa-alert__title">Rascunho para revisão</span><span class="asa-alert__text">%s</span></div></div>' % (ICO_AVISO, texto))


def trilha(itens):
    partes = ['<li class="asa-breadcrumb__item"><a class="asa-breadcrumb__link" href="%s">%s</a></li>%s' % (u, e(n), SEP) for n, u in itens[:-1]]
    return '<nav aria-label="Trilha"><ol class="asa-breadcrumb">%s<li class="asa-breadcrumb__item" aria-current="page">%s</li></ol></nav>' % ("".join(partes), e(itens[-1][0]))


def lista(itens):
    return "<ul>%s</ul>" % "".join("<li>%s</li>" % e(i) for i in itens)


# ---------- Formulário ----------
def erro(i):
    return '<p class="asa-field__error" id="%s-erro" hidden>%s<span></span></p>' % (i, ICO_ERRO)


def campo(i, rotulo, corpo, ajuda=""):
    a = '<p class="asa-field__help" id="%s-ajuda">%s</p>' % (i, ajuda) if ajuda else ""
    return '<div class="asa-field"><label class="asa-field__label" for="%s">%s</label>%s%s%s</div>' % (i, rotulo, corpo, a, erro(i))


def entrada(i, nome, rotulo, tipo="text", extra="", ajuda="", obrig=True):
    desc = "%s-ajuda %s-erro" % (i, i) if ajuda else i + "-erro"
    return campo(i, rotulo, '<input class="asa-input" id="%s" name="%s" type="%s" %s%s aria-describedby="%s">' % (i, nome, tipo, extra, " required" if obrig else "", desc), ajuda)


def radios(nome, pergunta, opcoes):
    ops = "".join('<label class="asa-choice"><input class="asa-choice__input" type="radio" name="%s" value="%s" required aria-describedby="cd-%s-erro"><span class="asa-choice__text"><span class="asa-choice__title">%s</span></span></label>'
                  % (nome, e(v), nome, e(t)) for v, t in opcoes)
    return '<fieldset class="site-form__choices" data-escolha="%s"><legend>%s</legend>%s</fieldset>%s' % (nome, e(pergunta), ops, erro("cd-" + nome))


def caixa(i, nome, texto, obrig):
    return ('<div class="asa-field"><label class="asa-choice"><input class="asa-choice__input" id="%s" type="checkbox" name="%s"%s aria-describedby="%s-erro">'
            '<span class="asa-choice__text"><span class="asa-choice__title">%s</span></span></label>%s</div>' % (i, nome, " required" if obrig else "", i, texto, erro(i)))


def formulario(v):
    cv = bool(v and v["curriculo_obrigatorio"])
    g = []
    g.append('<fieldset class="site-form__group"><legend>Seus dados</legend>'
             + entrada("cd-nome", "nome", "Nome completo", extra='autocomplete="name"')
             + '<div class="site-form__row">' + entrada("cd-email", "email", "E-mail", "email", 'autocomplete="email" inputmode="email"')
             + entrada("cd-celular", "celular", "Celular com DDD", "tel", 'autocomplete="tel-national" inputmode="numeric" placeholder="(00) 00000-0000"') + "</div>"
             + entrada("cd-cidade", "cidade", "Cidade onde mora", extra='autocomplete="address-level2"') + "</fieldset>")
    if not v:
        sel = lambda i, n, r, ops: campo(i, r, '<select class="asa-select" id="%s" name="%s" required aria-describedby="%s-erro"><option value="">Escolha uma opção</option>%s</select>'
                                        % (i, n, i, "".join('<option value="%s">%s</option>' % (k, e(t)) for k, t in ops)))
        g.append('<fieldset class="site-form__group"><legend>O que você procura</legend><div class="site-form__row">'
                 + sel("cd-area", "area", "Área", AREAS.items())
                 + sel("cd-praca", "praca", "Onde quer trabalhar", [("recife", "Recife"), ("fortaleza", "Fortaleza"), ("tanto_faz", "Tanto faz")]) + "</div></fieldset>")
    arq = ('<div class="asa-field"><label class="asa-field__label" for="cd-curriculo">Currículo em PDF ou DOCX%s</label>'
           '<div class="asa-upload" data-upload><input class="site-job-file" id="cd-curriculo" name="curriculo" type="file" accept=".pdf,.docx" aria-describedby="cd-curriculo-ajuda cd-curriculo-erro"%s>'
           '<p class="asa-field__help" id="cd-curriculo-ajuda">Até 5 MB.</p></div>%s</div>' % ("" if cv else " (opcional)", " required" if cv else "", erro("cd-curriculo")))
    exp = ('<div class="asa-field"><div class="site-form__count-row"><label class="asa-field__label" for="cd-experiencia">%s</label><span class="site-form__count" id="cd-experiencia-conta">0/1000</span></div>'
           '<textarea class="asa-input" id="cd-experiencia" name="experiencia" maxlength="1000" aria-describedby="cd-experiencia-ajuda cd-experiencia-erro"></textarea>'
           '<p class="asa-field__help" id="cd-experiencia-ajuda">Onde trabalhou, o que fazia e por quanto tempo. Trabalho informal também conta.</p>%s</div>'
           % ("Quer contar mais alguma coisa? (opcional)" if cv else "Suas últimas experiências", erro("cd-experiencia")))
    intro = "" if cv else '<p class="site-form__note">Não tem currículo pronto? Preencha só o campo de experiências.</p>'
    g.append('<fieldset class="site-form__group"><legend>Sua experiência</legend>%s%s%s</fieldset>' % (intro, arq, exp))
    if v:
        p = "".join(radios(q["id"], q["texto"], [("sim", "Sim"), ("nao", "Não")] if q["tipo"] == "sim_nao" else [(o, o) for o in q["opcoes"]]) for q in v["perguntas"])
        if v["tipo"] == "estagio":
            p += '<div class="site-form__row">' + entrada("cd-curso", "curso", "Curso") + entrada("cd-conclusao", "conclusao", "Previsão de conclusão", extra='placeholder="Mês e ano"') + "</div>"
        if v["tipo"] == "temporario":
            p += radios("periodo", "Você está livre durante todo o período (%s)?" % v["periodo"].lower(), [("sim", "Sim"), ("nao", "Não")])
        if v["tipo"] == "aprendiz":
            p += radios("maioridade", "Você já fez 18 anos?", [("sim", "Sim"), ("nao", "Ainda não")])
            p += ('<div data-responsavel hidden><p class="site-form__note">Quem é menor de 18 anos informa um responsável, para o RH falar com os dois. <span class="site-pending">[REVISÃO JURÍDICA]</span></p>'
                  '<div class="site-form__row">' + entrada("cd-resp-nome", "responsavel_nome", "Nome do responsável", obrig=False)
                  + entrada("cd-resp-celular", "responsavel_celular", "Celular do responsável", "tel", 'inputmode="numeric" placeholder="(00) 00000-0000"', obrig=False) + "</div></div>")
        if v["pcd"] == "reservada":
            p += caixa("cd-pcd", "pcd", 'Sou pessoa com deficiência ou reabilitada pelo INSS. Não envie o laudo agora.', True)
        if p:
            g.append('<fieldset class="site-form__group"><legend>Sobre a vaga</legend>%s</fieldset>' % p)
    g.append('<fieldset class="site-form__group"><legend>Antes de enviar</legend>'
             + entrada("cd-adaptacao", "adaptacao", "Precisa de alguma adaptação para participar da seleção? (opcional)", ajuda="Por exemplo, intérprete de Libras ou sala acessível. Só o RH vê esta resposta.", obrig=False)
             + (caixa("cd-banco", "banco_talentos", "Quero que a Asa guarde meus dados por 12 meses para outras vagas. (opcional)", False) if v else
                caixa("cd-banco", "banco_talentos", "Autorizo a Asa a guardar meus dados por 12 meses e a me chamar para vagas com o meu perfil. Posso pedir a exclusão antes disso.", True))
             + '<p class="site-form__note">A Asa usa estes dados só para seleção de pessoal. Veja a <a href="/politica-de-privacidade" target="_blank" rel="noopener">Política de Privacidade<span class="site-sr"> (abre em nova aba)</span></a>.</p></fieldset>')
    attrs = 'data-vaga="%s" data-area="%s" data-cidade="%s" data-tipo="%s"' % ((v["codigo"], v["area"], v["cidade"], v["tipo"]) if v else ("", "", "", "banco"))
    return ('<form class="site-form" id="form-candidatura" method="post" enctype="multipart/form-data" novalidate data-candidatura data-endpoint="" data-curriculo-obrigatorio="%s" %s>'
            '<div class="site-alert-slot" data-aviso role="alert"></div>%s'
            '<div class="site-form__trap" aria-hidden="true"><label for="cd-site">Não preencha</label><input id="cd-site" name="site" type="text" tabindex="-1" autocomplete="off"></div>'
            '<div class="site-form__submit"><button class="asa-btn asa-btn--primary" type="submit"><span class="asa-btn__label">%s</span><span class="asa-btn__loader" aria-hidden="true"><span></span><span></span><span></span></span></button>'
            '<p class="site-form__note">Não envie foto de documento, CPF ou dados bancários. A Asa só pede documentos na admissão.</p></div></form>'
            '<div class="site-form-done" data-concluida tabindex="-1" hidden><h3>%s</h3><p>%s</p><div class="site-actions"><a class="asa-btn asa-btn--outline" href="/trabalhe-conosco#vagas">Ver outras vagas</a></div></div>'
            % ("true" if cv else "false", attrs, "\n".join(g), "Enviar candidatura" if v else "Enviar para o banco de talentos",
               "Candidatura enviada" if v else "Currículo recebido",
               "Se o seu perfil avançar, o RH chama você pelo e-mail ou celular informado." if v else "O RH procura você quando abrir uma vaga com o seu perfil. Os dados ficam guardados por 12 meses."))


def lateral():
    return ('<aside class="site-form-aside" aria-label="Ajuda com a candidatura"><div><h3>Dúvidas sobre a vaga</h3><p>Escreva para %s. O 0800 e o WhatsApp da Asa atendem só reservas.</p></div>'
            '<div><h3>Cuidado com golpes</h3><p>A Asa não cobra para participar da seleção. <a href="/prevencao-a-fraudes">Como reconhecer golpes</a></p></div></aside>' % EMAIL_RH)


# ---------- Documento ----------
def documento(titulo, descricao, url, corpo, comentario, schema, indexa, modo="informational"):
    return """<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>%s</title>
  <meta name="description" content="%s">
  <meta name="robots" content="%s">
  <link rel="canonical" href="%s%s">
  <link rel="stylesheet" href="/css/asa-tokens.css">
  <link rel="stylesheet" href="/css/asa-base.css">
  <link rel="stylesheet" href="/css/asa-components.css">
  <link rel="stylesheet" href="/css/asa-utilities.css">
  <link rel="stylesheet" href="/site/site.css">
  <script type="application/ld+json">%s</script>
</head>
<!-- %s
     GERADA por scripts/gerar_vagas.py a partir de vagas.json. Não edite à mão. -->
<body data-page-mode="%s" data-page-type="vagas" data-contexto="vagas">

  <!-- parcial:cabecalho -->
  <!-- /parcial:cabecalho -->

  <main id="conteudo">
%s
  </main>

  <!-- parcial:rodape -->
  <!-- /parcial:rodape -->

  <script src="/site/site.js" defer></script>
  <script src="/site/trabalhe-conosco/vagas.js" defer></script>
</body>
</html>
""" % (e(titulo), e(descricao), "index, follow" if indexa else "noindex, follow", DOMINIO, url, json.dumps(schema, ensure_ascii=False), comentario, modo, corpo)


def migalhas(itens):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": n, "item": DOMINIO + u} for i, (n, u) in enumerate(itens, 1)]}


def vaga_schema(v):
    cid, uf = CIDADES[v["cidade"]]
    d = {"@context": "https://schema.org", "@type": "JobPosting", "title": v["titulo"],
         "description": "<p>%s</p><p>Atividades:</p>%s<p>Requisitos:</p>%s" % (e(v["resumo"]), lista(v["atividades"]), lista(v["requisitos"])),
         "identifier": {"@type": "PropertyValue", "name": "Asa Locadora", "value": v["codigo"]},
         "datePosted": v["publicada_em"], "validThrough": v["inscricoes_ate"] + "T23:59:59-03:00",
         "employmentType": SCHEMA_TIPO[v["tipo"]], "directApply": True,
         "hiringOrganization": {"@type": "Organization", "name": "Asa Locadora", "sameAs": DOMINIO},
         "jobLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressLocality": cid, "addressRegion": uf, "addressCountry": "BR"}}}
    if isinstance(v["salario"], dict):
        d["baseSalary"] = {"@type": "MonetaryAmount", "currency": "BRL", "value": {"@type": "QuantitativeValue", "minValue": v["salario"]["min"], "maxValue": v["salario"]["max"], "unitText": "MONTH"}}
    return d


ETAPAS = [("Inscrição", "Você envia o formulário desta página."), ("Conversa com o RH", "Uma primeira conversa sobre a vaga e a sua experiência."),
          ("Teste", "Uma atividade ligada ao trabalho da vaga."), ("Entrevista com o gestor", "Você conhece quem vai trabalhar com você."),
          ("Definição", "O RH fala com a pessoa escolhida e combina a admissão.")]


def etapas_html():
    return '<ol class="site-steps site-steps--grid">%s</ol>' % "".join("<li><div><b>%s</b><p>%s</p></div></li>" % x for x in ETAPAS)


def pagina_vaga(v, exemplo):
    cid, uf = CIDADES[v["cidade"]]
    url = "/trabalhe-conosco/vagas/" + v["slug"]
    itens = [("Início", "/"), ("Trabalhe conosco", "/trabalhe-conosco"), (v["titulo"], url)]
    ok = aberta(v)
    fatos = [("Bolsa" if v["tipo"] == "estagio" else "Salário", salario(v, exemplo)), ("Turno", e(v["turno"]))]
    if v["periodo"]:
        fatos.append(("Período", e(v["periodo"])))
    fatos += [("Benefícios", e(", ".join(v["beneficios"])) if v["beneficios"] else "Informados pelo RH na conversa"), ("Contrato", TIPOS[v["tipo"]]),
              ("Local", "%s, %s" % (e(v["local"]), uf)), ("Vagas", str(v["quantidade"])), ("Inscrições até", data(v["inscricoes_ate"]))]
    pcd = "Vaga reservada para pessoas com deficiência ou reabilitadas pelo INSS. O laudo é pedido depois da conversa com o RH." if v["pcd"] == "reservada" else "Pessoas com deficiência também podem se candidatar."
    acao = ('<div class="site-actions"><a class="asa-btn asa-btn--primary" href="#candidatura">Quero me candidatar</a></div>' if ok else
            '<div class="asa-alert asa-alert--info">%s<div class="asa-alert__body"><span class="asa-alert__title">%s</span><span class="asa-alert__text">%s <a href="/trabalhe-conosco#vagas">Ver vagas abertas</a></span></div></div>'
            % ((ICO_ERRO,) + (("Inscrições pausadas", "Esta vaga não está recebendo candidaturas no momento.") if v["situacao"] == "pausada" else ("Inscrições encerradas", "Esta vaga não recebe mais candidaturas."))))
    corpo = """
    <!-- ABERTURA · mist -->
    <section class="asa-bg-mist site-opening">
      <div class="asa-container">
        %s
        %s
        <h1>%s</h1>
        <p class="asa-lead">%s</p>
        <p class="site-opening__meta">%s · %s · código %s</p>
        %s
      </div>
    </section>

    <!-- A VAGA · branco · o trabalho à esquerda, as condições à direita -->
    <section class="asa-section asa-bg-white" aria-labelledby="vaga-titulo">
      <div class="asa-container site-job">
        <div class="site-job__text">
          <h2 id="vaga-titulo">O que você vai <em>fazer</em></h2>
          %s
          <h3>O que precisa ter</h3>
          %s
          %s
          <p>%s</p>
        </div>
        <dl class="site-terms" aria-label="Condições da vaga">%s</dl>
      </div>
    </section>

    <!-- ETAPAS · mist -->
    <section class="asa-section asa-bg-mist" aria-labelledby="etapas-titulo">
      <div class="asa-container">
        <div class="asa-section-head"><div class="asa-section-head__copy"><h2 id="etapas-titulo">Como é a <em>seleção</em></h2></div></div>
        %s
      </div>
    </section>
""" % (aviso("Vaga fictícia. Caso testado: %s. Detalhes em site/PENDENCIAS.md." % e(v["caso"][0].lower() + v["caso"][1:] if not v["caso"].startswith("CLT") else v["caso"])) if exemplo else "",
       trilha(itens), e(v["titulo"]), e(v["resumo"]), cid, AREAS[v["area"]], e(v["codigo"]), acao, lista(v["atividades"]), lista(v["requisitos"]),
       "<h3>Ajuda ter</h3>" + lista(v["desejaveis"]) if v["desejaveis"] else "", pcd,
       "".join("<div><dt>%s</dt><dd>%s</dd></div>" % f for f in fatos), etapas_html())
    if ok:
        corpo += """
    <!-- CANDIDATURA · branco -->
    <section class="asa-section asa-bg-white" id="candidatura" aria-labelledby="cand-titulo">
      <div class="asa-container site-form-layout">
        <div>
          <h2 id="cand-titulo">Sua <em>candidatura</em></h2>
          <p class="asa-lead">Sem criar conta. Só os campos marcados como opcionais podem ficar vazios.</p>
          %s
        </div>
        %s
      </div>
    </section>
""" % (formulario(v), lateral())
    schema = [migalhas(itens)] + ([vaga_schema(v)] if ok and not exemplo else [])
    t = "%s em %s | Asa Locadora" % (v["titulo"], cid)
    if v["pcd"] == "reservada":
        t = "%s PCD em %s | Asa Locadora" % (v["titulo"], cid)
    if len(t) > 60:
        t = "%s | Asa Locadora" % v["titulo"]
    if len(t) > 60:
        # Corta em palavra inteira; o H1 da página mantém o cargo completo.
        curto = v["titulo"][:46].rsplit(" ", 1)[0]
        t = "%s | Asa Locadora" % re.sub(r"(,| e| de| da| do)+$", "", curto)
    return documento(t, "Vaga de %s em %s na Asa Locadora: atividades, requisitos, turno, benefícios e candidatura pelo site." % (v["titulo"].lower(), cid),
                     url, corpo, "Vaga %s." % v["codigo"], schema, ok and not exemplo)


def pagina_banco(exemplo):
    url = "/trabalhe-conosco/banco-de-talentos"
    itens = [("Início", "/"), ("Trabalhe conosco", "/trabalhe-conosco"), ("Banco de talentos", url)]
    corpo = """
    <!-- ABERTURA · mist -->
    <section class="asa-bg-mist site-opening">
      <div class="asa-container">
        %s
        %s
        <h1>Deixe seu currículo com a Asa</h1>
        <p class="asa-lead">Para quando nenhuma vaga aberta combina com você. O RH consulta estes currículos ao abrir uma vaga nova.</p>
      </div>
    </section>

    <!-- FORMULÁRIO · branco -->
    <section class="asa-section asa-bg-white" id="candidatura" aria-labelledby="cand-titulo">
      <div class="asa-container site-form-layout">
        <div>
          <h2 id="cand-titulo">Conte sobre <em>você</em></h2>
          %s
        </div>
        %s
      </div>
    </section>
""" % (aviso("O envio é simulado até o sistema de recrutamento ficar pronto. Falta a revisão jurídica da autorização de 12 meses. Detalhes em site/PENDENCIAS.md.") if exemplo else "", trilha(itens), formulario(None), lateral())
    return documento("Banco de talentos | Asa Locadora", "Deixe seu currículo no banco de talentos da Asa Locadora para vagas futuras em Recife e Fortaleza.", url, corpo, "Banco de talentos.", [migalhas(itens)], False)


def linha(v):
    cid = CIDADES[v["cidade"]][0]
    tags = '<span class="asa-tag asa-tag--outline">PCD</span>' if v["pcd"] == "reservada" else ""
    filtro = "pcd" if v["pcd"] == "reservada" else v["tipo"]
    return ('          <li data-cidade="%s" data-area="%s" data-tipo="%s" data-pcd="%s"><div><h3><a href="/trabalhe-conosco/vagas/%s" data-vaga="%s">%s</a></h3>%s</div>'
            '<p>%s · %s<br>%s</p><p>%s<br>Inscrições até %s</p></li>'
            % (v["cidade"], v["area"], v["tipo"], "sim" if filtro == "pcd" else "nao", v["slug"], v["codigo"], e(v["titulo"]), tags,
               cid, e(v["local"]), TIPOS[v["tipo"]], e(v["turno"]), data(v["inscricoes_ate"])))


def gravar(caminho, texto):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8", newline="\n") as f:
        f.write(parciais.montar(texto))


def main():
    with open(os.path.join(BASE, "vagas.json"), encoding="utf-8") as f:
        dados = json.load(f)
    exemplo = dados["exemplo"]
    abertas = [v for v in dados["vagas"] if aberta(v)]
    hub = os.path.join(BASE, "index.html")
    with open(hub, encoding="utf-8") as f:
        src = f.read()
    src = re.sub(r"(<!-- vagas:lista -->).*?([ \t]*<!-- /vagas:lista -->)", lambda m: m.group(1) + "\n" + "\n".join(map(linha, abertas)) + "\n" + m.group(2), src, flags=re.S)
    src = re.sub(r'(<p[^>]*data-contagem[^>]*>).*?(</p>)', lambda m: m.group(1) + "%d vagas abertas" % len(abertas) + m.group(2), src, flags=re.S)
    gravar(hub, src)
    for v in dados["vagas"]:
        gravar(os.path.join(BASE, "vagas", v["slug"], "index.html"), pagina_vaga(v, exemplo))
    gravar(os.path.join(BASE, "banco-de-talentos", "index.html"), pagina_banco(exemplo))
    print("%d vagas abertas, %d páginas de vaga geradas." % (len(abertas), len(dados["vagas"])))


if __name__ == "__main__":
    main()
