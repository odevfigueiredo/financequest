import React, { useState } from 'react';
import { Switch, View } from 'react-native';
import { useTheme, T, H, Body, Pic, Row, Button, Chip, Field, Tap, Bar, Icon, Float } from './ui';
import { JournalTrophies } from './Journal';
import { Level, SourceLink } from './Study';
import { money, restore } from './journey';
import { matchAmount } from './support';
import { CHARACTER_RACES, CHARACTER_CLASSES, ITEM_LIBRARY } from './gameData';
import {
  getAchievementStatuses,
  getQuestStatuses,
  getOwnedItems,
  equipItem,
  calculateProfilePower,
  getEquipmentMultipliers,
  getRarityMeta,
} from './mobileGameLogic';
export function Profile({ state, stats, go }) {
  const { C, s } = useTheme();
  const power = calculateProfilePower(state.equipment, state.history);
  const ctx = { ...state, summary: stats.summary, power, exportCount: state.meta.exportCount };
  const marks = [...getQuestStatuses(ctx), ...getAchievementStatuses(ctx)];
  return (
    <>
      <View style={s.spread}>
        <H size={28}>{state.player.name || 'Meu perfil'}</H>
        <Tap onPress={() => go('settings')}>
          <T color={C.purple} weight="black">
            Editar
          </T>
        </Tap>
      </View>
      <Level stats={stats} state={state} />
      <View style={s.card}>
        {[
          ['Lições concluídas', stats.count],
          ['Dias seguidos', stats.streak],
          ['XP do diário', stats.journal.xp],
          ['Poder dos itens e registros', power.total],
          ['Conquistas', marks.filter((m) => m.completed).length + ' / ' + marks.length],
        ].map(([label, n]) => (
          <View key={label} style={s.spread}>
            <Body>{label}</Body>
            <T weight="black" color={C.purple}>
              {n}
            </T>
          </View>
        ))}
      </View>
      <Row
        testID="open-collection"
        image="chest"
        label="Minha coleção"
        description={state.inventory.length + ' equipamentos • ' + stats.journal.unlocked.length + ' troféus'}
        onPress={() => go('collection')}
      />
      <Row icon="cog-outline" label="Configurações" onPress={() => go('settings')} />
      <H>Missões e conquistas</H>
      {marks.map((m) => (
        <View key={m.id} style={s.card}>
          <View style={s.row}>
            <Icon
              name={m.completed ? 'check-decagram' : 'medal-outline'}
              color={m.completed ? C.green : C.purple}
              size={26}
            />
            <T weight="black" style={s.fill}>
              {m.title}
            </T>
          </View>
          <Body>{m.description}</Body>
          <Bar value={m.progress} color={m.completed ? C.green : C.purple} />
        </View>
      ))}
    </>
  );
}
export function Collection({ state, go, commit, stats }) {
  const { C, s } = useTheme();
  const items = getOwnedItems(state.inventory);
  const mult = getEquipmentMultipliers(state.equipment);
  return (
    <>
      <H size={28}>Minha coleção</H>
      <JournalTrophies progress={stats.journal} />
      <H>Equipamentos</H>
      <View style={[s.card, s.row, { backgroundColor: C.soft }]}>
        <Float>
          <Pic name="chest" size={86} />
        </Float>
        <View style={s.fill}>
          <H size={20}>
            {items.length} de {ITEM_LIBRARY.length} itens
          </H>
          <Body size={14}>Ganhe itens nas lições e na carteira de treino. Os bônus valem só no jogo.</Body>
        </View>
      </View>
      {items.length === 0 ? (
        <Button onPress={() => go('learn')}>Explorar trilhas</Button>
      ) : (
        <T weight="bold">Bônus de XP no treino • {Math.round((mult.xpMultiplier - 1) * 100)}%</T>
      )}
      {items.map((item) => {
        const active = Object.values(state.equipment).includes(item.id);
        return (
          <View key={item.id} style={s.card}>
            <View style={s.row}>
              <Icon name={item.icon} size={36} color={C.purple} />
              <View style={s.fill}>
                <H size={18}>{item.name}</H>
                <T size={14} weight="bold" color={C.deep}>
                  {getRarityMeta(item.rarity).label} • {item.power} de poder
                </T>
              </View>
            </View>
            <Body>{item.lore}</Body>
            <T weight="bold" size={14}>
              {item.bonusLabel}
            </T>
            <Button
              tone="light"
              icon={active ? 'check' : 'plus'}
              disabled={active}
              onPress={() => commit(equipItem(state, item.id))}
            >
              {active ? 'Equipado' : 'Equipar'}
            </Button>
          </View>
        );
      })}
    </>
  );
}
export function Settings({ state, go, commit }) {
  const { C, s } = useTheme();
  const [name, setName] = useState(state.player.name),
    [confirm, setConfirm] = useState(false),
    [edited, setEdited] = useState(false);
  function edit(patch) {
    commit({ ...state, player: { ...state.player, ...patch } });
  }
  return (
    <>
      <H size={28}>Configurações</H>
      <View style={s.card}>
        <H size={18}>Aparência</H>
        <View style={s.wrap}>
          {[
            ['light', 'Claro'],
            ['dark', 'Escuro'],
            ['amoled', 'AMOLED'],
          ].map(([id, label]) => (
            <Chip
              key={id}
              testID={'theme-' + id}
              label={label}
              active={state.theme === id}
              onPress={() => commit({ ...state, theme: id })}
            />
          ))}
        </View>
        <Body size={14}>
          {state.theme === 'amoled'
            ? 'Fundo e cartões em preto puro.'
            : state.theme === 'dark'
              ? 'Tons escuros com cartões em grafite.'
              : 'Fundo claro com detalhes em lilás.'}
        </Body>
      </View>
      <View style={s.card}>
        <Field
          label="Apelido opcional"
          value={name}
          placeholder="Como quer ser chamado?"
          keyboardType="default"
          maxLength={24}
          testID="nickname"
          onChangeText={(v) => {
            setName(v);
            setEdited(false);
          }}
        />
        <Button
          tone="light"
          testID="save-name"
          onPress={() => {
            edit({ name: name.trim() });
            setEdited(true);
          }}
        >
          {edited ? 'Apelido salvo' : 'Salvar apelido'}
        </Button>
        <View style={s.spread}>
          <View style={s.fill}>
            <T weight="black">Reduzir movimento</T>
            <Body size={14}>O app também respeita o ajuste do sistema.</Body>
          </View>
          <Switch
            accessibilityLabel="Reduzir movimento"
            value={!!state.reduceMotion}
            onValueChange={(value) => commit({ ...state, reduceMotion: value })}
            trackColor={{ true: C.purple }}
          />
        </View>
      </View>
      <Row
        testID="support"
        label="Apoie o criador"
        icon="heart-outline"
        color="#AC2759"
        light="#FFE5F0"
        description="Figueiredo Motion • Compra opcional"
        onPress={() => go('support')}
      />
      <Row label="Fontes e leituras" icon="book-open-outline" onPress={() => go('sources')} />
      <Row label="Privacidade e dados" icon="shield-lock-outline" onPress={() => go('privacy')} />
      <View style={s.card}>
        <H size={18}>Personalizar perfil</H>
        <Body size={14}>Preferências para o seu personagem.</Body>
        {[
          [CHARACTER_RACES, 'race'],
          [CHARACTER_CLASSES, 'classKey'],
        ].map(([choices, key]) => (
          <View key={key} style={{ gap: 8 }}>
            <View style={s.wrap}>
              {choices.map((c) => (
                <Chip
                  key={c.key}
                  label={c.label}
                  active={state.player[key] === c.key}
                  onPress={() => edit({ [key]: c.key })}
                />
              ))}
            </View>
            <Body size={14}>{choices.find((c) => c.key === state.player[key])?.bonus}</Body>
          </View>
        ))}
      </View>
      {confirm ? (
        <View style={s.card}>
          <H size={18}>Apagar o progresso local?</H>
          <Body>
            Isso apaga seu apelido, lições, itens, carteira de treino e todos os investimentos do diário neste
            aparelho. O histórico de compras da loja permanece. Não é possível desfazer.
          </Body>
          <Button
            tone="red"
            onPress={() => {
              commit(restore());
              go('home');
            }}
          >
            Sim, apagar progresso
          </Button>
          <Button tone="light" onPress={() => setConfirm(false)}>
            Cancelar
          </Button>
        </View>
      ) : (
        <Button tone="red" onPress={() => setConfirm(true)}>
          Reiniciar progresso
        </Button>
      )}
      <Body size={14}>FinanceQuest 1.0.0 • Figueiredo Motion</Body>
    </>
  );
}
const messages = {
  loading: 'Consultando a Google Play…',
  unavailable:
    'A loja não retornou preços. Confira a conexão e se o app foi instalado pela Google Play no Brasil.',
  unsupported: 'As compras ficam disponíveis na versão Android instalada pela Google Play no Brasil.',
  cancel: 'Compra cancelada.',
  pending: 'Pagamento pendente. Aguarde a confirmação da Google Play antes de tentar outra vez.',
  success: 'Obrigado pelo apoio! Sua coleção de figurinhas foi atualizada.',
  busy: 'Aguardando a Google Play…',
  error: 'Não foi possível confirmar a compra. Consulte o histórico da loja antes de tentar de novo.',
  retry: 'Não foi possível finalizar a confirmação. Reconecte a loja para conferir as compras pendentes.',
};
export function Support({ store }) {
  const { C, s } = useTheme();
  const [value, setValue] = useState(''),
    [adult, setAdult] = useState(false);
  const { items, status, total } = store;
  const match = matchAmount(items, money(value));
  const locked = ['busy', 'pending', 'retry', 'loading', 'error'].includes(status);
  return (
    <>
      <H size={27}>Apoie o criador</H>
      <View style={[s.card, { backgroundColor: C.soft }]}>
        <View style={s.row}>
          <Float>
            <Pic name="apoio" size={76} />
          </Float>
          <View style={s.fill}>
            <H size={19}>Figurinha da Capi</H>
            <Body size={14}>Figueiredo Motion</Body>
          </View>
        </View>
        <Body>
          Compre figurinhas digitais para apoiar o desenvolvimento do FinanceQuest. Você escolhe o valor. Cada
          unidade adiciona uma figurinha ao álbum local.
        </Body>
        <T weight="bold" size={15}>
          Compra única e opcional. Sem assinatura, XP ou vantagens. Todas as lições são gratuitas.
        </T>
        <Body size={14}>
          Somente para maiores de 18 anos. A Google Play processa a compra e pode descontar taxas e impostos. As
          figurinhas são consumíveis e ficam neste aparelho.
        </Body>
      </View>
      {total > 0 && (
        <View style={s.card}>
          <H size={18}>Meu álbum • {total}</H>
          <View style={s.wrap}>
            {Array.from({ length: Math.min(total, 12) }, (_, i) => (
              <Pic key={i} name="apoio" size={42} />
            ))}
            {total > 12 && <T>+{total - 12}</T>}
          </View>
        </View>
      )}
      {messages[status] && <Body accessibilityLiveRegion="polite">{messages[status]}</Body>}
      {store.refresh && status !== 'loading' && status !== 'busy' && (
        <Tap onPress={store.refresh}>
          <T weight="bold" color={C.purple}>
            Atualizar loja
          </T>
        </Tap>
      )}
      {items.length > 0 && (
        <View style={s.card}>
          <Field
            label="Quanto quer gastar? (R$)"
            value={value}
            onChangeText={setValue}
            placeholder="Escolha ou digite um valor"
          />
          <View style={s.wrap}>
            {items.map((p) => (
              <Chip
                key={p.id}
                label={p.displayPrice}
                active={money(value) === p.price}
                onPress={() => setValue(p.price.toFixed(2).replace('.', ','))}
              />
            ))}
          </View>
          {match ? (
            <Body>
              {match.count === 1
                ? '1 figurinha por ' + match.offer.displayPrice
                : 'No carrinho da Google Play, altere a quantidade para ' +
                  match.count +
                  ' unidades de ' +
                  match.offer.displayPrice +
                  '. A loja começa com 1 unidade.'}{' '}
              Confira a quantidade e o total antes de confirmar.
            </Body>
          ) : (
            <Body>
              Escolha um preço da loja ou um múltiplo disponível, até 99 unidades. A loja define o limite final.
            </Body>
          )}
          <Tap
            accessibilityRole="checkbox"
            accessibilityState={{ checked: adult }}
            style={s.row}
            onPress={() => setAdult(!adult)}
          >
            <Icon name={adult ? 'checkbox-marked' : 'checkbox-blank-outline'} size={26} color={C.purple} />
            <T weight="bold" style={s.fill}>
              Tenho 18 anos ou mais.
            </T>
          </Tap>
          <Button
            icon="google-play"
            disabled={!adult || !match || locked}
            onPress={() => {
              setAdult(false);
              store.buy(match.offer.id);
            }}
          >
            Continuar na Google Play
          </Button>
        </View>
      )}
    </>
  );
}
export function Privacy() {
  return (
    <>
      <H size={27}>Privacidade e dados</H>
      <Body>
        O FinanceQuest, da Figueiredo Motion, funciona sem cadastro. Seu apelido, preferências, lições e
        registros de treino e do diário ficam neste dispositivo. O diário usa armazenamento local sem senha
        própria. Use apelidos para as instituições e evite dados sensíveis. A carteira de treino aceita apenas
        exemplos fictícios. O assistente lê o texto localmente e não guarda a frase original.
      </Body>
      <Body>
        Não usamos anúncios ou rastreadores de análise. A Google Play gerencia os pagamentos e pode tratar dados
        de compras e do aparelho. Armazenamos no aparelho o identificador do pedido, a quantidade e o estado de
        entrega das figurinhas. Não recebemos dados do cartão.
      </Body>
      <Body>
        Remova registros no histórico ou reinicie o progresso nas configurações para apagar também o diário.
        Limpar os dados do aplicativo também remove as figurinhas locais. Arquivos CSV que você compartilhar e o
        histórico da Google Play ficam fora do aplicativo.
      </Body>
      <Body>
        Links externos usam o navegador. Para dúvidas, fale com a Figueiredo Motion pelo contato de suporte da
        ficha do aplicativo.
      </Body>
      <SourceLink
        source={[
          'Política de privacidade completa',
          'https://github.com/odevfigueiredo/financequest/blob/main/docs/PRIVACIDADE.md',
        ]}
      />
      <SourceLink source={['Privacidade do Google', 'https://policies.google.com/privacy?hl=pt-BR']} />
    </>
  );
}
