# Trabalhe conosco: contrato entre as páginas e o sistema de recrutamento

O site cuida das páginas do candidato. O sistema de recrutamento (painel do RH, etapas, banco de talentos, integração com Alterdata Departamento Pessoal e Flit Gestor) é **outro projeto**. Este arquivo diz o que um entrega ao outro. Tudo aqui é proposta até a TI e o RH confirmarem.

## 1. O sistema entrega as vagas

Formato de `vagas.json` (hoje com 21 vagas fictícias, uma por caso, `"exemplo": true`):

| Campo | Valores |
|---|---|
| `caso` | só no protótipo: diz o que a vaga testa; não aparece com `"exemplo": false` |
| `codigo`, `slug`, `titulo`, `resumo` | texto; o `slug` é o endereço da vaga e não muda depois de publicado |
| `area` | `atendimento`, `patio`, `administrativo`, `comercial` |
| `cidade`, `local` | `recife` ou `fortaleza`; nome do lugar |
| `tipo` | `clt`, `aprendiz`, `estagio`, `temporario` |
| `pcd` | `aberta` ou `reservada` |
| `quantidade`, `turno`, `periodo` | número; texto; `periodo` só em vaga temporária |
| `atividades`, `requisitos`, `desejaveis`, `beneficios` | listas de texto; os benefícios são definidos por vaga |
| `salario` | `{"min": 0, "max": 0}`, ou `null` para não mostrar. Em estágio, o rótulo vira "Bolsa" |
| `curriculo_obrigatorio` | `true` exige arquivo; `false` aceita arquivo ou texto |
| `perguntas` | até 3: `{"id", "texto", "tipo": "sim_nao"}` ou `"tipo": "opcoes"` com `opcoes` |
| `publicada_em`, `inscricoes_ate` | `AAAA-MM-DD`; a vaga sai da lista depois do prazo |
| `situacao` | `publicada`, `pausada` ou `encerrada` |

Quando uma vaga muda, o sistema atualiza o JSON e roda `python3 scripts/gerar_vagas.py`. Sem uma rotina diária, a vaga vencida continua na página até a próxima geração.

## 2. O site entrega a candidatura

`POST` em `multipart/form-data` para o endereço em `data-endpoint` do formulário (vazio = envio simulado). Cabeçalho `Idempotency-Key`: o mesmo valor em um reenvio não pode criar outra candidatura.

Sempre: `vaga_codigo` (vazio no banco de talentos), `nome`, `email`, `celular`, `cidade`, `adaptacao`, `experiencia`, `curriculo`, `banco_talentos` (`on` quando autorizado), `site` (armadilha para robô: preenchido, descartar).
Conforme o caso: uma resposta por `id` de pergunta; `area` e `praca` (banco de talentos); `curso` e `conclusao` (estágio); `periodo` (temporário); `maioridade`, `responsavel_nome`, `responsavel_celular` (aprendiz); `pcd` (vaga reservada).

| Resposta | O que a página faz |
|---|---|
| 2xx | Mostra a confirmação |
| 409 | Avisa que a vaga encerrou e oferece o banco de talentos |
| outra, ou sem rede | Avisa, mantém o que foi digitado e permite reenviar |

## 3. O que o sistema precisa garantir

- Validar tudo de novo no servidor, inclusive tipo real e tamanho do arquivo (PDF ou DOCX, até 5 MB). A validação da página é só ajuda.
- Limite de envios, antivírus e currículo em armazenamento privado.
- Guardar data e versão do texto da autorização; apagar o banco de talentos em 12 meses ou a pedido.
- `adaptacao` e `pcd` são dados sensíveis: só o RH vê.
- Nenhuma eliminação automática por resposta.
- Banco próprio; nunca gravar nos bancos originais da Asa.

## 4. Para publicar com vaga real

1. Trocar as vagas e pôr `"exemplo": false`: saem o aviso de rascunho e o noindex das vagas, e entra o JSON-LD `JobPosting`.
2. Na página `/trabalhe-conosco`, trocar `noindex` por `index` e tirar o aviso de rascunho à mão.
3. Preencher `data-endpoint` em `scripts/gerar_vagas.py` e resolver as pendências da seção 3l de `site/PENDENCIAS.md`.
