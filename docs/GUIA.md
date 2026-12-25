# Guia técnico

[Início](../README.md) · [English](GUIDE.md) · [Google Play](PUBLICACAO.md) · [Identidade visual](ARTE.md)

## Ambiente e testes

O app usa Expo SDK 55, React Native 0.83, React 19 e Node.js 22. A versão nativa precisa do JDK 17, SDK Android 36, Build Tools 36.0.0, NDK 27.1.12297006 e CMake 3.22.1. No Windows, use um caminho curto e sem espaços para o projeto que compilará o código C++.

```sh
npm ci
npm test
npx expo-doctor
npx expo install --check
npm run build:web
npx playwright install chromium --only-shell
npm run test:ui
npm run web
```

O teste de interface cria um servidor temporário em localhost para a pasta dist. Ele abre o Chromium em 320 × 640, 390 × 844 e 1280 × 860 e exercita lições, retorno após erro, simulação, registro, download de CSV, perfil, recuperação de estado, reinício edição e exclusão nos dois históricos, recompensas, temas e a indisponibilidade da loja na web. Use `npm run screenshots:mobile` para atualizar a galeria web em alta densidade. As imagens de Android para a ficha ficam em [play](../play).

## Como funciona

- [lessons.js](../src/lessons.js) organiza os 36 exercícios em oito trilhas, os textos de retorno e as leituras. Identificadores persistidos devem permanecer estáveis.
- [Journal.js](../src/Journal.js) e [investments.js](../src/investments.js) mantêm os aportes do diário em centavos, com a data local, objetivo e justificativa. A soma é histórica e não representa o patrimônio atual. A busca ignora acentos. A exportação inclui só o filtro atual e pede confirmação. Aportes não geram ordens de negociação.
- Cada data distinta vale 20 XP no diário. Os cinco troféus correspondem a 1, 3, 6, 10 e 15 datas. Editar ou remover recalcula o total. Os equipamentos de treino não multiplicam esses pontos. A sequência de estudos continua a depender das lições.
- O app sugere até três leituras com base em reserva, categoria mais recente, concentração acima de metade dos aportes, objetivo de aposentadoria e revisão de decisões. A prioridade determina a ordem. O limiar de concentração só escolhe uma aula. A distribuição histórica não mede a exposição atual.
- [journey.js](../src/journey.js) migra o estado anterior, reconhece dias locais, atribui 30 XP por lição inédita e calcula metas de estudo. Dias consecutivos contam respostas corretas, inclusive revisões. O cadastro inicial é opcional.
- [gameData.js](../src/gameData.js) e [mobileGameLogic.js](../src/mobileGameLogic.js) contêm guias, análise de texto fictício, equipamentos, missões, relatórios e CSV. A carteira de treino usa a cotação hipotética informada para converter dólares. Os valores não alteram bônus.
- [Practice.js](../src/Practice.js) oferece juros compostos, meta sem rendimento, comparação nominal de parcelas e carteira. A taxa mensal equivalente a uma taxa anual efetiva é calculada por `(1 + taxaAnual/100) ** (1/12) - 1`. Os aportes são no fim do mês. Não há cotações ao vivo.
- [mobileApp.js](../src/mobileApp.js) controla a navegação, o botão Voltar e a persistência pelo AsyncStorage. A chave `finance-quest-state-v4` preserva o armazenamento web no mesmo domínio. Não existe sincronização entre aparelhos ou entre web e Android.
- [support.js](../src/support.js) e [useStore.android.js](../src/useStore.android.js) tratam os produtos de compra única da Google Play, o estado pendente, o consumo e a entrega local. O módulo é nativo. O Expo Go não executa o fluxo de compra.
- [ui.js](../src/ui.js) fornece temas Claro, Escuro e AMOLED por contexto React. Usa o driver nativo de Animated para transformações e opacidade. O ajuste de movimento do sistema e o do app desativam os efeitos. Não há garantia de taxa de quadros por aparelho.

## Desempenho no Android

Na versão release, deixe a tela inicial em primeiro plano após a abertura e meça com o emulador ou aparelho de teste ocioso. Troque SERIAL pelo identificador retornado por `adb devices`.

```sh
adb -s SERIAL shell dumpsys gfxinfo br.com.figueiredomotion.financequest reset
# Aguarde pelo menos 10 segundos com a capa animada.
adb -s SERIAL shell dumpsys gfxinfo br.com.figueiredomotion.financequest framestats | node scripts/frame-report.mjs
```

O relatório calcula a cadência pelos intervalos de IntendedVsync na janela disponível. Ele não mede a apresentação física de cada quadro. Faça também um teste de rolagem e transições em um celular real. Uma tela parada ou a redução de movimento invalidam essa métrica.

## Referências

A escolha de exemplos segue a discussão da [CVM sobre a relação dos jovens com o dinheiro](https://www.gov.br/investidor/pt-br/penso-logo-invisto/muito-antes-de-investir-como-os-jovens-constroem-sua-relacao-com-o-dinheiro). O módulo de reserva considera a [entrevista com Rejane Tamoto](https://borainvestir.b3.com.br/educacao-financeira/reserva-de-emergencia-funciona-para-todo-mundo-veja-como-montar-a-sua/) e a análise de [Carol Stange sobre prazos de acesso](https://borainvestir.b3.com.br/colunistas/carol-stange/o-dia-em-que-a-reserva-de-emergencia-disse-nao/). O exemplo do 13º foi inspirado na [reportagem de Katherine Rivas](https://borainvestir.b3.com.br/objetivos-financeiros/organizar-as-contas/pagar-dividas-criar-reserva-ou-investir-especialistas-apontam-qual-o-melhor-uso-do-13o-atualmente/). A explicação de venda antecipada foi conferida nas [regras do Tesouro Direto](https://www.tesourodireto.com.br/pt/sobre-o-tesouro/regras-e-regulamento). As situações e números são originais e ilustrativos. Revise periodicamente prazos, tributação e fontes.

Os exercícios de investimento usam o material da CVM sobre [fundos](https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/fundos-de-investimentos), [riscos de ETFs](https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/etfs/riscos), [ações](https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/acoes), [receitas de FIIs](https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/fundos-de-investimentos-imobiliarios-fii/o-que-voce-ganha-por-ser-cotista) e [BDRs](https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/brazilian-depositary-receipts-bdrs). A comparação de previdência segue a [Susep](https://www.gov.br/susep/pt-br/assuntos/meu-futuro-seguro/seguros-previdencia-e-capitalizacao/providencia-complementar-aberta/pgbl-vgbl). As atividades de revisão consideram as colunas da planejadora financeira Carol Stange sobre [concentração em CDBs](https://borainvestir.b3.com.br/colunistas/carol-stange/o-colecionador-de-cdbs-e-a-ilusao-da-protecao-total/) e [frequência de consulta à carteira](https://borainvestir.b3.com.br/colunistas/carol-stange/seu-app-de-corretora-nao-precisa-de-voce-todo-dia-mas-voce-insiste/).
