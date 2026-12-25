# FinanceQuest na Google Play

**Figueiredo Motion · Android · versão 1.0.0 · código 3**

O identificador escolhido é `br.com.figueiredomotion.financequest`. A versão pública 1.0.0 mantém a chave de upload da compilação de desenvolvimento e usa um [código Android](https://developer.android.com/studio/publish/versioning?hl=pt-br) superior ao código 2 já testado. Confirme no [Play Console](https://play.google.com/console/) se existe uma ficha anterior antes do primeiro envio. Nesse caso, preserve o pacote e a chave já registrados e use um código de versão maior que os enviados. Um pacote diferente cria outro aplicativo.

## Compilação e assinatura

Use um diretório curto no Windows e o ambiente do [guia técnico](GUIA.md). As pastas nativas são geradas pelo Expo. A integração contínua testa sem acessar a chave de upload.

```powershell
npm ci
npm test
npm run android:prepare
Push-Location android
./gradlew.bat --max-workers=4 :app:lintRelease :app:testReleaseUnitTest :app:bundleRelease :app:assembleRelease
Pop-Location
./scripts/sign-windows.ps1 -Outputs android/app/build/outputs
```

O script procura a chave privada de upload e a senha protegida pelo Windows em `%LOCALAPPDATA%\FigueiredoMotion\FinanceQuest`. A opção `-CreateUploadKey` só serve para a criação inicial. O script não sobrescreve a chave existente. O arquivo `upload.dpapi` é vinculado ao perfil Windows. Faça um backup seguro e recuperável da chave PKCS12 e de sua senha em um cofre antes de trocar de computador. Não anexe a chave, o arquivo DPAPI ou senhas ao Git, à loja ou a pedidos de suporte.

O diretório local `release` recebe o AAB de envio, APK de teste, certificado público e hashes SHA-256. O certificado de upload autoassinado é separado da chave de assinatura gerenciada pela [Assinatura de apps do Google Play](https://developer.android.com/studio/publish/app-signing). Para uma nova ficha, configure a assinatura no Console. Use o AAB para teste interno. O APK serve para instalação local. Instalações assinadas com chaves diferentes podem exigir aparelhos ou perfis de teste separados. Remover o app apaga o progresso local.

O arquivo de envio é `FinanceQuest-1.0.0-3.aab`. Confira o [nível de API exigido](https://support.google.com/googleplay/android-developer/answer/11926878?hl=pt-BR) e o código disponível no Console antes de enviar. Use as [notas da versão](../play/pt-BR/changelogs/3.txt).

## Ficha e dados

1. Use o nome FinanceQuest, pt-BR e a categoria Educação. Os [textos](../play/pt-BR/), [ícone 512 × 512](../play/icon.png), [destaque 1024 × 500](../play/destaque.png) e [oito telas do Android 1080 × 1920](../play/pt-BR/images/phoneScreenshots) seguem as [orientações de recursos gráficos](https://support.google.com/googleplay/android-developer/answer/9866151?hl=pt-BR). O idioma do sistema do emulador é inglês, o conteúdo do app é português.
2. Informe o e-mail de suporte verificado do desenvolvedor. Confirme que a [política de privacidade](https://github.com/odevfigueiredo/financequest/blob/main/docs/PRIVACIDADE.md) abre sem login em janela anônima, sem edição pública. Mantenha esse endereço público e consistente com o link no app.
3. Preencha [conteúdo do app](https://support.google.com/googleplay/android-developer/answer/9859455?hl=pt-BR), classificação etária, público, acesso sem cadastro, ausência de anúncios, compras opcionais, [declaração de recursos financeiros](https://support.google.com/googleplay/android-developer/answer/13849271?hl=pt-BR) e segurança dos dados. Declare a educação financeira, os simuladores e o diário manual de aportes reais. O diário recomenda aulas. O app não intermedeia ordens, indica operações nem concede crédito. Revise as escolhas de faixa etária e as obrigações relacionadas ao público jovem de acordo com a distribuição efetiva. A confirmação de maioridade do apoio é declaratória.
4. Revise o formulário de segurança dos dados com base na versão final, nos SDKs e nas práticas efetivas da conta. O app não envia o perfil, os valores simulados ou os lançamentos do diário para um servidor próprio. A loja processa os pagamentos. Há dados de pedidos disponíveis ao desenvolvedor pelo Console. Não faça declarações automáticas sobre coleta sem revisar o escopo exigido pelo Google.

## Apoie o criador

A venda é de uma figurinha digital consumível, repetível e sem benefício de aprendizado ou sorteio. O preço representa o valor de apoio escolhido. Cada unidade entrega uma figurinha igual, qualquer que seja a faixa. A loja credita as vendas ao perfil de pagamentos vinculado à conta, sujeito às condições comerciais do Google. Não há transferência direta, Pix ou assinatura.

1. Confirme o perfil de pagamentos e recebimentos da **Figueiredo Motion**. Faça o primeiro envio ao teste interno do app com a permissão BILLING.
2. Crie os cinco produtos de compra única da [tabela de referência](../play/produtos.csv). Essa tabela é para conferência, não é um arquivo de importação automática. Ative um preço-base e uma opção de compra por produto no Brasil, com a opção padrão compatível e quantidade múltipla. Use a descrição “Uma figurinha digital da Capi para o álbum local. Compra opcional, sem bônus no jogo.” Ajuste os valores se o Console exigir outro preço mínimo.
3. O app busca os preços reais em BRL. Não há cobrança de qualquer número arbitrário de centavos. Se existir uma oferta exata, o app abre essa oferta. Para múltiplos, a pessoa informa o montante no app e ajusta a quantidade no carrinho do Google, que começa em uma unidade. Exemplo com preços da tabela — para R$ 15, selecione três unidades de R$ 5 no carrinho. A loja determina o limite e o total. A entrega considera a quantidade confirmada pela loja. Veja [compras com quantidade múltipla](https://developer.android.com/google/play/billing/integrate?hl=pt-br) e a [política de pagamentos](https://support.google.com/googleplay/android-developer/answer/10281818?hl=pt-BR).
4. Adicione testadores de licença e instale pela faixa interna. Use os [meios de pagamento de teste](https://developer.android.com/google/play/billing/test?hl=pt-br). Confira confirmação, cancelamento, recusa, pendência seguida de aprovação e de recusa, retorno após encerrar o app, quantidade múltipla e recompra. Verifique a entrega uma única vez por pedido, o consumo na loja e a ausência de XP. Confira as mensagens de indisponibilidade fora da loja.
5. A implementação é local e confia no cliente da Google Play. Não há servidor de validação independente ou conciliação automática de estornos. Considere a [verificação no servidor](https://developer.android.com/google/play/billing/security?hl=pt-br) para reforçar o controle. A limpeza dos dados do aparelho apaga figurinhas já consumidas.

## Antes da produção

Confirme os resultados na faixa interna, execute o relatório de pré-lançamento do Google, teste um celular físico e atenda eventuais requisitos de teste fechado apresentados para a conta. Só depois envie para revisão. A aprovação da conta de desenvolvedor não substitui a análise do aplicativo.
