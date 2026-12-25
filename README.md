<p align="center"><img src="play/destaque.png" width="720" alt="FinanceQuest e Capi" /></p>

# FinanceQuest

Um jogo de educação financeira para quem está começando. Experimente decisões do dia a dia em reais, aprenda com cada resposta e acompanhe seu progresso sem precisar informar dados bancários.

[Guia técnico](docs/GUIA.md) · [Preparação para a Google Play](docs/PUBLICACAO.md) · [Privacidade](docs/PRIVACIDADE.md) · [English](README.en.md)

[![Verificações](https://github.com/odevfigueiredo/financequest/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/odevfigueiredo/financequest/actions/workflows/ci.yml)

- **Primeiros passos** aborda o primeiro salário, os gastos que se repetem e as metas possíveis.
- **Escolhas seguras** trabalha juros do cartão, custo do crédito e proteção contra golpes.
- **Investir com calma** explora liquidez, inflação, diversificação e o risco de vender antes do vencimento.
- **Renda fixa**, **Fundos e ETFs** e **Ações e FIIs** trazem exercícios de marcação a mercado, custos, dividendos e vacância.
- **Mercado global** e **Plano de futuro** tratam de exposição cambial, aposentadoria e revisão de objetivos.

Na aba **Carteira**, registre o investimento, valor em reais, instituição, data, objetivo e motivo. O diário separa aportes reais da carteira de treino, permite editar e remover, filtrar, ocultar valores e exportar CSV. As recomendações abrem aulas ligadas ao histórico local.

Cada data de aporte vale 20 XP, com cinco troféus de Comum a Magnata. A aparência pode ser clara, escura ou AMOLED.

As 36 lições, os simuladores e a carteira de treino são gratuitos. As compras opcionais para adultos no Android adicionam figurinhas digitais ao álbum local. O app não executa investimentos, promete resultados ou indica ativos.

<p align="center">
  <img src="screenshots/mobile/02-inicio.png" width="30%" alt="Início" />
  <img src="screenshots/mobile/04-licao.png" width="30%" alt="Exercício de orçamento" />
  <img src="screenshots/mobile/01-simulador.png" width="30%" alt="Simulador de juros" />
</p>

<p align="center"><img src="screenshots/mobile/10-amoled.png" width="30%" alt="Carteira em AMOLED" /> <img src="screenshots/mobile/09-colecao.png" width="30%" alt="Troféus do diário" /> <img src="screenshots/mobile/03-aprender.png" width="30%" alt="Busca de lições" /></p>

## Executar

Com Node.js 22, rode `npm ci`, `npm test` e `npm run web`. Para Android, use uma compilação nativa com o SDK 36 e JDK 17. A loja precisa de uma versão instalada pelo Google Play com os produtos configurados.
