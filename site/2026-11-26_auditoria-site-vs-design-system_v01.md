# Auditoria do site novo contra o design system atualizado (26/11/2026)

**Escopo:** `site/` (50 páginas HTML, `site.css` com 2.672 linhas, JS do funil) no branch `site-destinos`, com as alterações locais ainda sem commit.
**Referência:** o design system mais novo é o branch `ds-explorador-icones` (commit e2bf4b9 "DS v3.3" + 68d6862 "explorador de ícones", PR #18 ainda sem merge), mais as decisões M01–M36 (`DOCUMENTOS CONSOLIDADOS/02_REGISTRO-DE-DECISOES/2026-11-17_registro-decisoes-marca-m01-m36_v03.md`, conferido com `origin/main` em 26/11).
**Conclusão:** precisa de atualização. O CSS do site está bem tokenizado (zero hex no `site.css`), mas o site roda sobre a camada CSS **anterior à v3.3** e o conteúdo dos componentes de prova e de marca ainda está na v3.2.

## Resumo

**Itens revistos:** tokens, 258 classes `asa-` usadas no site, 101 sobrescritas no `site.css`, ícones, logo, números de prova e nome da marca · **Problemas:** 11 · **Nota:** 62/100

## 1. Divergências de decisão (o site contradiz uma decisão registrada)

| # | Problema | Onde | Decisão | O que fazer |
|---|---|---|---|---|
| 1 | Opção marcada no funil em **vermelho** | `css/asa-components.css` (alteração local, sem commit), bloco `.asa-choice--accent`; `site.css:2120` e `:2138` (borda vermelha do card escolhido); usado em `reservas-online/adicionais` | **M16:** marcado volta ao **preto**; vermelho só para ação | Trocar pelo bloco do `ds-explorador-icones` (`--asa-ink`) e mudar as duas bordas do `site.css` para `--asa-ink`. Hoje a mudança local **desfaz** a M16 e vai dar conflito no merge com o PR #18 |
| 2 | Reclame Aqui **9,4** | 77 ocorrências em 24 páginas (placas de número, faixa de prova, metadados) | **M03/M19:** RA 9,3; Google 4,7 REC e 4,9 FOR | Trocar todas; conferir valor em `numeros-oficiais_v08` antes |
| 3 | "Asa Rent a Car" em texto | 229 ocorrências nas 50 páginas, incluindo `alt` do logo, `aria-label` do cabeçalho e "© 2026 Asa Rent a Car" no rodapé (`_parciais/`) | **D02:** "Asa Locadora" em todo texto; ASA RENT A CAR só no lettering | Corrigir primeiro os `_parciais/` (propaga para todas as páginas), depois o corpo |
| 4 | Logo do menu do celular com **22 px** | `_parciais/cabecalho.html:103` (`style="height:22px"`) | **M17:** mínimo digital de 24 px de altura do lockup | Subir para 24 px ou mais e tirar o estilo inline |
| 5 | Texto de **11 px** | `site.css:2034` (legenda da foto do carro escolhido) | **M18:** nenhum texto abaixo de 12 px | Usar `var(--asa-fs-label)` |

## 2. Tokens desatualizados (o site herda a camada antiga)

O site carrega `/css/asa-tokens.css` do próprio branch, que ainda não tem as mudanças da v3.3:

| Token | No site (`site-destinos`) | DS v3.3 (`ds-explorador-icones`) |
|---|---|---|
| `--asa-fs-mono` | 11px | 12px (M18) |
| `--asa-tracking-label` | .2em | .1em (M20) |
| Comentários de cabeçalho | "Asa Rent a Car", variante v3.1 B2B | "Asa Locadora", v3.1 extinta (M14) |
| Componentes (`.asa-numberplate`, prova, datepicker) | comentários citam 9,4 e "diária de 27h" | 4,7 · 4,9 · 9,3 e "tolerância de 3 horas" |

A troca de `--asa-tracking-label` altera visualmente todas as etiquetas em caixa alta do site: precisa de uma revisão visual depois do merge.

## 3. Cobertura de tokens no `site.css`

| Categoria | Situação | Valores fixos encontrados |
|---|---|---|
| Cores | ✅ 0 hex | 2 `rgba(20,21,23,…)` (sombra da busca, borda em 2559/2597): é o `--asa-ink` com alfa, sem token |
| Tipografia | ✅ 165 `font-size` por token | 4 fixos: 34px (preço do card), 26px (total do resumo), 24px (total do voucher), 11px (ver item 5) |
| Raio | ⚠️ | 5px e 6px em `.site-hc__ponto` (2552–2553), fora da escala 0 / 8 / 50% |
| Entreletras | ⚠️ | `.06em` e `.04em` em códigos de reserva/cupom (2182, 2258), sem token |
| Espaçamento | ⚠️ | 49 valores fixos; 26 deles são `clamp()` repetidos (`clamp(40px,5vw,80px)` 7×, `clamp(20px,3vw,32px)` 4×…). Existe `--asa-section-pad-y/x`, mas não uma escala fluida intermediária |
| Ícones | ⚠️ | 66 SVG com `stroke-width="2"` inline (separador do breadcrumb), contra o `--asa-icon-stroke: 1.5` |

## 4. Componentes

| Achado | Impacto |
|---|---|
| **101 classes do DS sobrescritas no `site.css`** (mais em `asa-card-vehicle` 5, `asa-price` 4, `asa-field` 4, `asa-btn` 4, `asa-summary`, `asa-proof`, `asa-filters`, `asa-choice` 3 cada) | O site é um fork parcial do DS. Uma correção feita no DS pode não aparecer no site, e vice-versa. As sobrescritas dos componentes de funil devem subir para o DS ou virar variante documentada |
| Classes usadas no site e ausentes do DS: `asa-field__help--aviso`, `asa-pagination__item--text`, bloco `asa-proof` (só existem os elementos `__`), `asa-factstrip`, `asa-card-booking` (raiz) | Criadas no site, não documentadas em `06-componentes.html` |
| Cerca de 80 componentes `site-*` locais; os maiores (`site-booking` 25 regras, `site-vcard` 24, `site-sum` 22, `site-form` 21, `site-prot` 18) são padrão de funil reaproveitável | Candidatos a componente do DS (cartão de veículo da vitrine, resumo da reserva, proteção) |
| **Ícones colados como SVG inline** (1.385 `<svg>`, sem sprite) | A biblioteca **Sistema** (M36: 105 ícones em `02_MARCA-E-IDENTIDADE/icones/biblioteca-24`) não chega ao site. Atualizar um ícone exige editar 50 páginas. Recomendo um sprite gerado da biblioteca e `<use href>` |
| Logo em PNG raster (`assets/img/lockup.png`, `lockup-branco.png`) | O DS tem os SVG oficiais (e o `logo-asa-horizontal-sobre-amarelo.svg` da M22 só existe no `ds-explorador-icones`). Trocar por SVG |

## 5. Governança (o que causa as divergências)

1. **A pasta `02_MARCA-E-IDENTIDADE/.../asa-design-system` está no branch `site-destinos`** com 57 arquivos sem commit. O `CLAUDE.md` diz que essa pasta fica na `main`, e que o site se edita em `05_SITE-E-SEO/site-novo/`, mas **essa pasta não existe** (há `05_SITE-E-SEO/novo-site/`, que não é checkout git). A instrução e o disco divergem.
2. O DS v3.3 está em três lugares: `main` (sem a v3.3), `ds-explorador-icones` (v3.3 + ícones, PR #18 aberto) e `site-destinos` (CSS antigo + alteração local). `css/asa-components.css` foi alterado nos dois branches com blocos iguais e comentários diferentes: o merge vai conflitar.
3. O alerta da M19 (unir o branch do site e publicar uma vez só) continua aberto.

## Ações prioritárias

1. **Decidir a ordem de merge** (só com seu ok): PR #18 (`ds-explorador-icones`) na `main` → trazer `main` para `site-destinos`, resolvendo `asa-components.css` a favor da versão v3.3 (preto no marcado). Isso corrige de uma vez os itens 1, 2 (tokens) e o logo sobre amarelo.
2. **Conteúdo de marca nos `_parciais/` e nas placas:** "Asa Locadora" (229) e 9,4 → 9,3 (77), com o 4,9 de Fortaleza onde a placa é por praça.
3. **Pequenas correções de piso:** logo do menu ≥ 24 px, texto de 11 px, raios 5/6 px, `stroke-width="2"` do breadcrumb.
4. **Ícones por sprite** gerado da biblioteca Sistema.
5. **Subir para o DS** os componentes de funil sobrescritos e os novos (`asa-proof`, `asa-factstrip`, `asa-field__help--aviso`), com documentação em `06-componentes.html`.
6. **Corrigir o `CLAUDE.md`** (caminho `05_SITE-E-SEO/site-novo/`) ou recriar o worktree lá.

## Fora do DS, mas apareceu na varredura

- "27 horas" aparece 276 vezes. A D08 permite como informação de produto (nunca "exclusiva"); a v3.3 prefere "devolução com 3 horas de tolerância" nos exemplos. Vale uma revisão de copy, não é erro de DS.
- 0800 080 0015 em todas as páginas: conforme M13.
