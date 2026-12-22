# Decisões da revisão do funil (05/10/2026)

Rodadas de perguntas feitas depois da comparação com o site atual (código-fonte de `asalocadora.com.br/reservas-online` e `/reservas-online/adicionais`, 05/10/2026). Cada item traz a pergunta, a resposta do Deyvson e o que entra no site. Elas valem até nova decisão e, onde contrariam a copy (`copy-v2`) ou o sistema, estão registradas como desvio em `PENDENCIAS.md` §9.

**Premissa:** o site novo não retrocede. Do site atual entra conteúdo (proteções, adicionais, upgrade, pop-ups de venda), nunca o estilo.

## O que mudou em 22/12/2026

Os textos do site foram alinhados às regras oficiais (`Documentos Consolidados`, diretrizes de atendimento v2.4). Onde este arquivo disser outra coisa, vale a lista abaixo.

- **Q11 e Q23, superadas:** a proteção que vem marcada é a **Básica** (RN07), não a Básica + Terceiros.
- **Q16, superada no texto:** "cancelamento grátis" saiu. O texto é "Pague na retirada e cancele sem custo" (RN09).
- **Item 7 (D1 e D14), resolvido:** a reserva paga antes tem multa de 30%, 40% ou 70%, conforme a antecedência; a taxa de 12% incide sobre tudo, no valor cheio, sem o desconto (CN07, CN03, RN125).
- **Q24, superada (S33):** a oferta "mais um dia, até 15%" não está entre os descontos oficiais e fica fora do site, por decisão do marketing em 22/12/2026. No lugar entrou o pagamento antecipado, 15% nas diárias (CN09).
- **Devolução em outra loja:** é possível entre Recife e Fortaleza, pedida à central, com taxa de retorno (S32). O campo na busca segue de fora, como evolução de layout.
- **Pagamento (S31):** o site cobra no cartão online ou no Pix, com 15% nas diárias, ou o cliente paga na retirada.
- **Dono do cartão que não dirige (RN103):** entra como responsável financeiro, com o adicional de R$ 14,90 por dia mais a taxa; quem dirige é o titular da locação. No funil, é o parâmetro `responsavel=1`. A regra anterior (RN102, parâmetro `titular=1`) foi cancelada em 22/12/2026.
- **Q1, ajustada (RN107):** o card mostra as duas diárias, a do antecipado em destaque e a de quem paga na retirada, com o aviso de proteção e taxa. **O layout ainda não foi feito.**
- **Dinheiro (RN117):** o balcão aceita, mas o site não divulga. Saiu do rodapé e dos textos.
- **Cupom BEMVINDOASA (RN109):** primeira locação do CPF em qualquer canal, só pessoa física, no site e na central.
- **Selos (RN108):** "Preferido do público" e "Mais escolhido" vêm do grupo com mais contratos em 12 meses, por praça. Falta extrair o dado.

## Decisões anteriores às rodadas

- A home com carrossel vira a home principal; a home atual fica guardada como página de teste, sem indexação.
- Busca compacta do site atual: não entra.
- Local de devolução diferente (Fortaleza ↔ Recife): não entra.
- Preços: os exibidos são de exemplo até a ligação com o motor de reservas.
- Adicionais mostram só o valor por dia; o total fica no resumo. A taxa de 12% entra só no resumo, mas é avisada nos momentos certos.
- Nenhum link tira o cliente do funil no meio da decisão.
- Item 7 (D1 cancelamento e D14 taxa de 12%) continua parado. A faixa do site atual diz "Cancele grátis em até 24h após reservar"; a nossa diz "até 24h antes da retirada". Não mexer até a definição.

## Rodada 1

| # | Tema | Resposta | O que entra |
|---|---|---|---|
| Q1 | Preço no card | (a) | Só a diária do grupo, com a linha "Proteção básica obrigatória e taxa de 12% entram no resumo", em todo preço do site (vitrine, prateleira da home, praças, ofertas). O "Total de N diárias" sai do card. Desvio da 00a (preço final); jurídico confere a linha (Decreto 7.962/2013, art. 2º). |
| Q2 | Carrossel | (b) | Três abas nomeadas no lugar das bolinhas, nesta ordem: **27 horas · Dentro do aeroporto · Pré-cadastro**. Transição de até 400 ms, troca a cada 7 s, botão de pausa. Exceção registrada ao "nada de carrossel no hero" da 00b. |
| Q3 | Home no celular | (b) | No celular a busca vem antes do carrossel. No computador, carrossel em cima e busca logo abaixo. |
| Q4 | Textos pequenos da busca | Todas as páginas | O formulário fica com os campos, o botão e "Tenho um cupom". Diária de 27h e cancelamento seguem na faixa abaixo do hero; requisitos no "O que levar"; aluguel mensal no menu. |
| Q5 | WhatsApp | (b) | Todos os botões de WhatsApp ficam verdes, com o logo do WhatsApp. Ver Q19. |
| Q6 | Contraste nos cards | Proposta própria | Botões vazados, só com a borda vermelha, que ficam vermelhos quando selecionados; o mesmo para radios e checkboxes. Ver Q20. |
| Q7 | Vitrine | (a) | Filtros numa barra no topo (abas de categoria + botão "Filtros" que abre painel) e grade de 3 colunas. Card com a etiqueta do tipo no topo ("Hatch econômico"), o título ("Fiat Mobi ou similar") e o grupo em letra menor. O calendário de data precisa seguir o estilo do sistema (ver Q21). |
| Q8 | Valores das proteções | (a) | Os valores do site atual entram como confirmados. |
| Q9 | Tabela de coberturas | Aprovada | Tabela comparativa com marca verde onde cobre e "x" cinza onde não cobre, valor da franquia na célula, coluna escolhida em destaque, linhas que diferem em negrito. "Escolha popular" com borda preta de 2 px e etiqueta preta. |
| Q10 | Proteção extra | Opção separada | Vidros, pneus e retrovisores entra entre as proteções e os adicionais, com nome e copy no padrão do projeto, atraente e persuasiva. Ver Q22. |
| Q11 | Proteção já marcada | Básica + Terceiros | Ver Q23. |
| Q12 | Pop-ups de venda | (a) e (b) | Pop-up que oferece a Completa ao clicar em Continuar (uma vez) e pop-up de +1 diária na busca. Ver Q24. |
| Q13 | Upgrade | Aprovado | Um upgrade em destaque e mais dois, com foto, diferença por dia e o ganho (automático, mais malas, 7 lugares); "Escolhido por 4 em cada 10 clientes" só no destaque; os três grupos seguintes que trazem ganho. Sempre persuasivo e no estilo do projeto. |
| Q14 | Mudar as datas | Aprovado | Nas etapas 2 e 3, "Alterar" no resumo abre um pop-up com a busca; o total é recalculado; se o grupo não estiver disponível, volta à vitrine com aviso. |
| Q15 | Links que tiram do funil | Pop-ups | As páginas continuam existindo; no funil, os 9 links viram pop-ups com a informação relevante de cada um. Ver Q26. |
| Q16 | Ícones da faixa abaixo do hero | Exceção aberta | Relógio (diária de 27h), seta de desfazer (cancelamento grátis), alfinete de mapa (balcão 24h). Preto, 24 px. Desvio de 05 Ícones ("trio ícone + título + texto: nunca"). |
| Q17 | Banners | (a) e (b) | Banner da diária de 27h na vitrine e banner no topo de Ofertas. Outras oportunidades ficam listadas. |
| Q18 | Outros conteúdos do site atual | (a), (b), (c) | Faixa de garantias no topo do funil (sem "Sem taxas escondidas"); parcelamento **em até 6x sem juros, parcela mínima de R$ 100** (Q25); ficha com vidro elétrico, direção, airbag e ABS em "Ver detalhes". Os grupos extras (blindados, GNV, Fiorino etc.) não entram. |

## Rodada 2

| # | Tema | Resposta | O que entra |
|---|---|---|---|
| Q19 | Verde do WhatsApp | (a) | Fundo verde oficial #25D366 com texto e logo em preto (contraste ~9:1; branco sobre esse verde dá 2:1 e reprova). O botão flutuante usa o mesmo verde, com o logo em preto. Desvio do sistema (WhatsApp amarelo; cor de terceiros só para o Pix). |
| Q20 | Botões e escolhas em vermelho | Aprovada, conferindo os padrões atuais de UI/UX | Vitrine: "Selecionar grupo" com borda e texto vermelhos em todos os cards, preenchido no hover/toque. Proteções, upgrade, proteção extra e adicionais: card escolhido com borda vermelha de 2 px e radio/checkbox preenchido em vermelho; não escolhidos com borda cinza. "Escolha popular" e "Melhor upgrade" com etiqueta preta. "Continuar" é o único botão todo vermelho em repouso. Ajustes vindos da pesquisa de padrões: ver a seção "Padrão de escolha" abaixo. |
| Q21 | Calendário próprio | Aprovado | O `asa-datepicker` + `asa-timeselect` do sistema substitui o calendário do navegador em todos os formulários e no pop-up de alterar datas: um clique na retirada, outro na devolução, período marcado; 2 meses no computador, 1 mês em painel de tela cheia no celular; dias passados desativados; hora num seletor de 30 em 30 minutos; linha de resumo "2 diárias · devolva até 20h do dia 07/10 sem custo extra". **As lojas funcionam 24h, mas a retirada e a devolução são agendadas**: a hora é obrigatória e cobre as 24 horas. |
| Q22 | Copy da proteção extra | (a) | "Proteja o que mais sofre na estrada" / "Vidros, pneus e retrovisores" / "Pedra no para-brisa, pneu furado em buraco, retrovisor raspado na garagem. Nenhuma das três proteções cobre esses danos; com este adicional, você fica coberto." / "+ R$ 15,90 por dia" / [Adicionar]. |
| Q23 | Pré-seleção | (a) | Básica + Terceiros já marcada, com "Escolha popular" e "Por R$ 20 a mais por dia, até R$ 50.000 para danos a outro carro". A Básica mostra a diferença ("R$ 20 a menos por dia, sem cobertura para terceiros"). Jurídico confere antes de publicar (CDC, art. 39). |
| Q24 | Pop-up de +1 diária | Aprovado, com regra | Ao clicar em Buscar, uma vez por sessão, só para reservas de 1 a 6 diárias. "Fique um dia a mais e pague menos por dia" / "Com 3 diárias, cada uma sai até 15% mais barata. A devolução passa para 08/10, no mesmo horário." / "Manter 2 diárias" e "Quero 3 diárias" com o mesmo peso. **O desconto vale só para o valor da diária, nunca para adicionais e proteções.** Ver D11 (pagamento antecipado). |
| Q25 | Parcelamento | Aprovado | Parcelas = total ÷ R$ 100, teto de 6 (R$ 380 → "em até 3x de R$ 126,67 sem juros"); abaixo de R$ 200 a linha não aparece. No resumo das etapas 2 e 3 e na escolha de pagamento. |
| Q26 | Documento completo nos pop-ups | Aprovado | Só "Regras de locação" e "Política de privacidade" levam, no fim do pop-up, "Ler o documento completo", em nova aba. |
| Q27 | Ordem de execução | Aprovada | **Fase 1:** componentes novos (botões e escolhas em vermelho, WhatsApp verde, calendário, ícones da faixa) aplicados à vitrine e à página de adicionais, com prints de computador e celular para aprovação. **Fase 2:** levar a todas as páginas, home com carrossel, pop-ups, upgrade e o resto; regenerar a versão offline, validar e subir no PR #17, sem merge. |

## Padrão de escolha (Q20)

Pesquisa de padrões atuais de UI/UX (05/10/2026): Material 3, Baymard, NN/g, WCAG 2.2, Salt e Carbon; ao vivo, só o Kayak foi conferido. A proposta foi mantida, com estes ajustes, já aplicados na fase 1:

- **Botão repetido em lista:** contorno vermelho em todos os cards, preenchido no hover e no toque. O preenchido em repouso fica só no "Continuar" das etapas. Como o contorno tem ênfase menor (botões "fantasma" convertem menos em testes), o **card inteiro é clicável** e, no hover, a borda do card e o botão ficam vermelhos ao mesmo tempo. No celular não há hover: o contorno funciona sozinho e preenche no toque.
- **Cards de escolha:** radio ou checkbox nativo dentro do card, com o card inteiro clicável. O controle preenchido em vermelho é o sinal que não depende só da cor da borda (WCAG 1.4.1). O anel do controle desmarcado tem 3:1 ou mais (WCAG 1.4.11; medido: 6,7:1).
- **Foco diferente da escolha:** contorno preto afastado 2px, para não se confundir com "escolhido".
- **Sem salto de layout:** borda de 2px em todos os estados; muda só a cor.
- **Destaque "Escolha popular":** etiqueta preta. Pré-marcar adicionais pagos está fora: só a proteção, que é obrigatória, vem marcada (Q23).
- **Animação:** só na borda e no controle, curta, respeitando `prefers-reduced-motion`.

## Fase 1: o que foi feito (05/10/2026, sem commit)

- **Vitrine:**
  - 3 colunas no desktop e 2 no tablet.
  - Filtros num painel em qualquer largura: lateral no desktop, embaixo no celular, aberto pelo botão "Filtros" na barra do topo.
  - Card: etiqueta preta com o tipo do carro, "Grupo X" em letra menor e foto recortada sobre cinza.
  - Preço: só a diária, com a linha "Proteção básica obrigatória e taxa de 12% entram no resumo".
  - Botão de contorno vermelho em todos os cards, com o card inteiro clicável. "Preferido do público" com borda preta.
  - Filtro e ordenação passam a usar a diária.
- **Etapa 2:**
  - Proteções com os valores e as franquias do site atual, marca verde onde cobre e "x" cinza onde não cobre.
  - Básica + Terceiros pré-marcada, com o argumento de cada proteção.
  - As três colunas passam a depender da largura do bloco, não da tela.
  - Proteção extra "Vidros, pneus e retrovisores" (copy da Q22), que entra na base da taxa.
  - Adicionais em cards, com a escolha em vermelho. O "+ R$ X no total" saiu: as proteções mostram só o valor por dia.
- **Calendário próprio** em todas as buscas (`site.js`, função `calendario`):
  - botão do dia e seletor de hora de 30 em 30 minutos;
  - popover com 2 meses, fixo sob a busca, no desktop;
  - tela cheia no celular;
  - 1 mês dentro da janela "Alterar busca";
  - linha "N diárias · devolva até HH:MM do dia DD/MM sem custo extra".
- **WhatsApp:** verde, com o logo e o texto em preto, no botão flutuante, no rodapé e no menu do celular (parciais, nas 48 páginas).
- **Faixa da home e da home com carrossel:** ícones de relógio, desfazer e alfinete.
- **Formulários de busca:** os textos de apoio saíram dos formulários de busca, 29 ocorrências em 28 páginas.
- **Validação:** 48 páginas, 0 falhas.

## Crítica de UX/UI da fase 1 (05/10/2026), decisões pendentes

Duas avaliações independentes: uma revisão de design (heurísticas de Nielsen, carga cognitiva, jornada, personas) e o detector automático do Impeccable com medições no navegador. O registro completo está em `.impeccable/critique/2026-10-05T22-07-24Z__site-reservas-online.md`.

**Nota:** 26/40 (aceitável, perto de "bom").

| # | Heurística | Nota | Problema principal |
|---|---|---|---|
| 1 | O site mostra o que está acontecendo | 3 | Na janela "Alterar busca", o calendário abre abaixo do "Atualizar carros" |
| 2 | Fala a língua do cliente | 3 | "Grupo B+" e "franquia" sem explicação |
| 3 | Controle e saída | 2 | Devolução antes da retirada descarta as datas sem aviso; links que saem do funil (fase 2) |
| 4 | Consistência | 2 | Checkbox com canto de 8px parece radio; os adicionais usam três controles diferentes |
| 5 | Prevenção de erros | 3 | Com mais de 30 diárias, sem aviso nem caminho para o aluguel mensal |
| 6 | Reconhecer em vez de lembrar | 2 | No celular, as três proteções empilhadas (cerca de 600px cada) exigem memória para comparar |
| 7 | Atalhos e eficiência | 3 | Calendário por teclado; atalhos de categoria |
| 8 | Visual enxuto | 2 | Vermelho em excesso; no celular, nenhum carro na primeira tela |
| 9 | Recuperação de erros | 3 | Título "Carros disponíveis" com 0 livres |
| 10 | Ajuda | 3 | Explicações fora do funil (pop-ups da Q15 na fase 2) |

**O que está funcionando:**
- A diária de 27h virou benefício calculado, com hora e dia, no resumo, no calendário e no banner.
- Os estados vazios são completos (esgotado, filtro sem resultado).
- O resumo da etapa 2 é transparente, com a taxa discriminada e o preço final fixo no celular.

**Detector automático:** 43 achados, a maioria falso alarme.
- **Falsos alarmes:**
  - contraste calculado sem o fundo escuro;
  - título de "448px" (no navegador, 58px);
  - pontinho do carregamento;
  - listras do marcador de foto;
  - borda do radio marcado.
- **Confirmados:**
  - data cortada no botão do calendário a cerca de 1024px;
  - coluna principal da etapa 2 com 5 vezes a altura da tela;
  - dias passados com 2,3:1 (isento por norma);
  - hover do "pular para o conteúdo", vermelho sobre preto, com 3,9:1.
- **Medições boas:**
  - contorno vermelho: 4,69:1;
  - WhatsApp: 9,2:1;
  - anel do radio: 6,7:1;
  - dias do calendário: 47×47;
  - sem rolagem horizontal em 375px;
  - nenhum erro de console.

### Problemas prioritários (aguardam decisão)

**C1. [P1] Choque de preço entre a vitrine e a etapa 2.**
- **O problema:**
  - O card mostra R$ 119/dia (R$ 357 em 3 dias) e o resumo mostra R$ 533,90, 49% a mais.
  - A nota sobre a proteção e a taxa tem 12px, ao lado de um preço vermelho de 34px.
  - A home ainda diz "o preço mostrado na busca é o preço final", o que contradiz a Q1.
- **Proposta:** sem voltar atrás na Q1.
  - Preço do card em preto.
  - Nota maior e colada ao valor ("+ proteção básica a partir de R$ 19,90/dia e taxa de 12%").
  - Linha de ponte no topo da etapa 2 ("Sua diária de R$ 119 + proteção + taxa = R$ 533,90 no período").
  - Corrigir a frase da home.

**C2. [P1] O painel de filtros não recebe o foco do teclado.**
- **O problema:** o primeiro elemento focável é "Limpar filtros", que está escondido (`reservas.js:391`). O Tab vai para a ordenação, atrás do véu.
- **Proposta:** levar o foco para o título ou para "Fechar" e travar o resto da página enquanto o painel estiver aberto.

**C3. [P1] Vitrine do celular sem carro na primeira tela.**
- **O problema:**
  - Etapas, card da busca, título de 3 linhas, contagem, nota e ordenação ocupam os 812px.
  - "Filtros" flutuante cobre os atalhos de categoria.
  - Na home, o WhatsApp cobre a ponta de "Ver carros disponíveis".
- **Proposta:**
  - Resumo da busca em uma linha ("REC · 10–13 out · 3 diárias · Alterar").
  - Ordenação e nota na mesma barra.
  - "Filtros" flutuante só quando os atalhos saem da tela.
  - Subir o WhatsApp quando houver um botão principal embaixo.

**C4. [P2] Calendário: leitor de tela e telas médias.**
- **O problema:**
  - O botão do dia é anunciado só como "Retirada", sem a data (`site.js:228`).
  - A estrutura de tabela declarada está incompleta (`site.js:311`).
  - O período e a linha "N diárias" não são anunciados.
  - A faixa do intervalo (amarelo a 12%) tem 1,05:1.
  - Em 1024px a data fica cortada.
  - Na janela "Alterar busca", o calendário abre abaixo do botão de atualizar.
- **Proposta:**
  - Nome acessível com rótulo e data.
  - Tabela completa ou sem a estrutura declarada.
  - Anúncio da linha de resumo.
  - Faixa com contraste mínimo de 3:1.
  - Data abreviada ou hora mais estreita abaixo de 1100px.
  - Na janela, o calendário entra antes do botão, sem o "Confirmar datas".

**C5. [P2] Vermelho sobrecarregado e sinais que concorrem.**
- **O problema:**
  - 14 preços vermelhos e 14 botões vermelhos na vitrine.
  - Foco vermelho-escuro igual ao do erro.
  - Na etapa 2, a borda preta de "Escolha popular" concorre com a vermelha da escolhida.
  - Negrito em 3 das 4 linhas de cobertura.
  - Checkbox parece radio.
- **Proposta:**
  - Preço e foco em preto.
  - "Popular" só com a etiqueta.
  - Negrito só no valor que muda.
  - Checkbox com canto menor.

### Alertas por perfil de cliente

- **Casey, no celular e com pressa:** sem carro na primeira tela; botões flutuantes sobre os atalhos e a busca; proteções de cerca de 600px.
- **Jordan, alugando pela primeira vez:** "Grupo B+" e "franquia"; salto de R$ 357 para R$ 533,90; upgrade antes da proteção obrigatória; nada indica o aluguel mensal acima de 30 dias.
- **Sam, com leitor de tela e teclado:**
  - foco fora do painel de filtros;
  - data não anunciada no botão;
  - radios sem o preço associado;
  - nome do botão do card ("Escolher o grupo B…") sem o texto visível "Escolher este carro", o que reprova o WCAG 2.5.3 (`reservas.js:166`);
  - foco vermelho igual ao erro.

### Observações menores

- O resumo da vitrine diz "devolve até as 13:00" sem o dia.
- "+ Adicionar" em vermelho repete o checkbox.
- "7 lugares" aparece em dois grupos de filtro.
- "Ver detalhes" tem 34px de altura (recomendado: 44px).
- A faixa "Diária de 27 horas" da vitrine usa uma borda lateral grossa, do componente de alerta do sistema.
- Ficou um trecho de código morto da antiga coluna de filtros (`reservas.js:446`).
- Os pop-ups da Q15 e a oferta da Completa (Q12) ainda não existem; ficam na fase 2.

### Perguntas para decidir

| # | Pergunta | Opções | Recomendação |
|---|---|---|---|
| C-Q1 | Por qual frente começar? | (a) preço e expectativa (C1); (b) celular primeiro (C3); (c) acessibilidade (C2, C4 e nomes dos botões) | (a) |
| C-Q2 | Como reequilibrar o vermelho? | (a) vermelho só em ação e escolha: preço e foco em preto, "popular" só com a etiqueta; (b) manter o preço vermelho e ajustar só o foco e as bordas | (a) |
| C-Q3 | Quanto fazer antes da fase 2? | (a) os 5 prioritários e as observações rápidas, depois prints e commit da fase 1; (b) só os 3 P1; (c) fechar a fase 1 como está e levar a crítica para o plano da fase 2 | (a) |
| C-Q4 | Para provocar | 14 cards em que B e B+ diferem R$ 6, ou "3 recomendados para a sua viagem + ver todos"? Se o jurídico vetar a pré-marcação, a etapa 2 se sustenta sem o "Escolha popular"? | Avaliar com a análise de concorrência |

## Próximo passo

Na próxima mensagem, o Deyvson decide C-Q1 a C-Q4. Depois da fase 1, ele traz uma análise da concorrência para ver se há melhorias além destes 27 itens.
