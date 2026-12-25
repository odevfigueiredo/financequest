# Validação do FinanceQuest 1.0.0

**23 a 25 de dezembro de 2026 · código 3 · br.com.figueiredomotion.financequest**

| Verificação local | Resultado |
| --- | --- |
| Node.js 22 | Teste de fumaça e 25 testes aprovados. Cobrem as 36 lições, migração, simuladores, diário, catálogo de compras e materiais da ficha |
| Expo SDK 55 | Expo Doctor 20 de 20 e dependências compatíveis |
| Interface Chromium | 320 × 640, 390 × 844 e 1280 × 860. Conclusão das 36 lições em 390 px, busca por ETF, cadastro, repetição, edição, exclusão com cancelamento, filtro por data e motivo, exportação CSV filtrada, privacidade dos valores, temas e persistência após recarregar |
| Diário | Valores em centavos, datas inválidas e futuras, ano bissexto, ordem cronológica, edição sem duplicar, recomendações com destino válido, exclusão, recuperação e soma separada da carteira de treino |
| Recompensas | Mesmos marcos de 20, 60, 120, 200 e 300 XP com R$ 0,01 ou R$ 999.999.999,99. Datas repetidas contam uma vez. Editar um treino preserva ID, data, XP e inventário |
| Catálogo e entrega | Respostas simuladas para preços, quantidade, cancelamento, pendência, origem inválida, eventos repetidos e recuperação de falha no consumo |
| Gradle com JDK 17 | APK, AAB e lint release concluídos. A tarefa de testes nativos não encontrou classes de teste Kotlin ou Java. A suíte do app é JavaScript |
| Android Lint | 0 erros, 25 avisos. Incluem ícones legados, dependências, recursos do modelo e regras de backup. O manifesto final exclui câmera e permissões de armazenamento externo |
| Bundletool e assinatura | Bundle validado com API mínima 24, alvo 36, Play Billing 9.1.0 e PAGE_ALIGNMENT_16K. AAB verificado por jarsigner e APK por apksigner e zipalign. Certificado de upload autoassinado igual ao do código 2 |
| Android 15 no emulador x86_64 | Atualização sobre o código 2 com o mesmo certificado, preservação da lição concluída e dos R$ 150 de treino. Registro de exemplo de R$ 250 no diário, tema escuro, AMOLED, troféu, histórico e sugestões de aulas. Depois da correção visual e da reinstalação, conferidos o rótulo do total, o valor salvo após reiniciar, os temas e o seletor de compartilhamento CSV. A loja sem catálogo não permite cobrar |

## Animações

Emulador com GPU do computador, tela de 1080 × 1920 e versão assinada. Cada amostra reúne 120 quadros da tela aberta em primeiro plano.

| Tela | Cadência por amostra em fps | Intervalo mediano e p95 | Quadros atrasados na medição geral do Android |
| --- | --- | --- | --- |
| Início AMOLED | 60, 60 e 60 | 16,67 ms | 41 de 845 (4,85%) |
| Diário AMOLED | 59,5, 59,5 e 58,05 | 16,67 ms | 10 de 939 (1,06%) |

A medição de cadência usa os intervalos entre os instantes de sincronização solicitados pelo Android em janelas de 120 quadros. O relatório geral inclui quadros fora dessas janelas. A mediana do tempo até concluir cada quadro foi de 23 ms no início e 17 ms no diário. A cadência não mede latência entre toque e apresentação nem garante 60 fps em dispositivos físicos, rolagem ou transições. Veja o [guia de medição](GUIA.md).

## Limites

O emulador não possui Play Store. Não houve cobrança, publicação ou teste de transação no Google Play. Antes da produção, verifique no Play Console da Figueiredo Motion o código de versão disponível, o perfil de pagamentos, os produtos, as declarações e a faixa de teste. Repita os testes em um celular físico e confira o relatório de pré-lançamento. Consulte a [lista de publicação](PUBLICACAO.md).
