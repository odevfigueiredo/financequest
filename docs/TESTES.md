# Validação da versão 2.0.0

**22 de dezembro de 2026 · código 2 · br.com.figueiredomotion.financequest**

| Verificação local | Resultado |
| --- | --- |
| Instalação limpa pelo arquivo de lock, Expo Doctor e compatibilidade | Dependências instaladas, 20 de 20 verificações do Expo, versões compatíveis |
| Lógica em Node.js 22 | Teste de fumaça original e 15 testes adicionais aprovados |
| Interface Chromium | Aprovada em 320 × 640, 390 × 844 e 1280 × 860. O percurso de 390 px concluiu as 16 lições |
| Gradle com JDK 17 | APK, AAB e Lint release concluídos. A tarefa nativa de testes unitários não encontrou classes de teste Kotlin ou Java. A suíte do aplicativo é JavaScript |
| Android Lint | 0 erros, 27 avisos na árvore nativa gerada. Incluem ícones legados, tema monocromático ausente, recursos do modelo, bibliotecas, orientação e regras de backup |
| Bundletool 1.18.3 | Validação aprovada. API mínima 24, alvo 36, Play Billing 9.1.0, PAGE_ALIGNMENT_16K |
| Assinatura | AAB verificado por jarsigner, APK por apksigner e zipalign com páginas de 16 KB. Certificado de upload autoassinado. Chave privada fora do repositório |
| Emulador Android 15, API 35, x86_64 | Instalação e atualização do APK, abertura, lição, gravação de progresso após encerramento forçado, coleção, simuladores, carteira, seletor de compartilhamento CSV e suporte sem loja. Corrigida e conferida a exibição do nome Tesouro Selic |
| Catálogo e entrega | Testes locais com respostas simuladas para preços, quantidades, cancelamento, pendência, origem inválida, repetição de eventos e recuperação de falha no consumo |

## Animações

No emulador com aceleração da GPU NVIDIA, em 1080 × 1920, as cinco janelas de 120 quadros da versão final mediram 60 fps cada na tela inicial animada em primeiro plano. O intervalo mediano e o percentil 95 foram de 16,67 ms nas cinco janelas. O relatório geral do Android registrou 1 quadro atrasado em 873. O tempo mediano de conclusão dos quadros foi 20 ms, com sobreposição de trabalho entre quadros. A medição usa os instantes de sincronização da renderização e não mede a latência de toque até a tela.

Em uma rodada anterior, as amostras variaram entre 54,92 e 60 fps. Com compilação simultânea ou renderização por software, o desempenho caiu mais. Isso não garante 60 fps em outros dispositivos, durante rolagem ou em todas as transições. Repita conforme o [guia de medição](GUIA.md) em hardware real.

## Limites

O emulador usado não possuía a Play Store. Não houve cobrança, publicação ou teste de um pedido real no Google Play. A faixa interna, a configuração da conta, a validação do recebimento e o teste de pagamentos permanecem pendentes. Consulte a [lista de publicação](PUBLICACAO.md).
