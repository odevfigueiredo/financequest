import React, { useMemo, useState } from 'react';
import { View, Keyboard } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Body,
  H,
  T,
  Icon,
  Float,
  Pic,
  Button,
  Bar,
  Field,
  Tap,
  Chip,
  Confetti,
  Entrance,
  useTheme,
} from './ui';
import {
  categories,
  goals,
  rewards,
  draftFor,
  maskDate,
  toBR,
  saveInvestment,
  removeInvestment,
  journalProgress,
  searchEntries,
  summarize,
  recommendations,
  journalCsv,
} from './investments';
import { formatCurrency } from './mobileGameLogic';
import { RARITY_META } from './gameData';
import { lessons } from './lessons';
import { share } from './share';

function Choice({ label, values, value, onPick, prefix }) {
  const { s } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <T weight="black">{label}</T>
      <View style={s.wrap}>
        {values.map((v) => (
          <Chip key={v} testID={prefix + '-' + v} label={v} active={value === v} onPress={() => onPick(v)} />
        ))}
      </View>
    </View>
  );
}
export function EntryForm({ state, go, commit, entry, repeat = false, revealAnswer }) {
  const { C, s } = useTheme();
  const [form, setForm] = useState(() => draftFor(entry, repeat));
  const [error, setError] = useState('');
  const id = repeat ? undefined : entry?.id;
  function change(key, value) {
    setForm((old) => ({ ...old, [key]: value }));
    setError('');
  }
  const field = (key, label, placeholder, length, extra = {}) => (
    <Field
      testID={'entry-' + key}
      label={label}
      placeholder={placeholder}
      keyboardType="default"
      maxLength={length}
      value={form[key]}
      onChangeText={(v) => change(key, v)}
      {...extra}
    />
  );
  function save() {
    Keyboard.dismiss();
    const result = saveInvestment(state.investments, form, id);
    if (result.error) {
      setError(result.error);
      revealAnswer();
      return;
    }
    commit({ ...state, investments: result.rows });
    go('journal', {
      action: id ? 'Investimento atualizado' : 'Investimento registrado',
      before: journalProgress(state.investments).xp,
    });
  }
  return (
    <>
      <H size={27}>{id ? 'Editar investimento' : repeat ? 'Repetir aporte' : 'Registrar investimento'}</H>
      <Body size={15}>Anote um aporte já realizado. O diário fica no aparelho e não movimenta dinheiro.</Body>
      <View style={s.card}>
        {field('asset', 'O que você comprou?', 'Ex. CDB com liquidez diária', 60)}
        <Choice
          prefix="type"
          label="Tipo de investimento"
          values={Object.keys(categories)}
          value={form.category}
          onPick={(v) => change('category', v)}
        />
        {field('input', 'Quanto investiu em reais?', '0,00', 14, { keyboardType: 'decimal-pad' })}
        {field('place', 'Onde investiu?', 'Apelido do banco ou corretora', 50)}
        <Body size={13}>Evite CPF, números de conta e senhas.</Body>
        {field('date', 'Data do aporte', 'DD/MM/AAAA', 10, {
          keyboardType: 'number-pad',
          onChangeText: (v) => change('date', maskDate(v)),
        })}
      </View>
      <View style={s.card}>
        <Choice
          prefix="goal"
          label="Qual era o objetivo?"
          values={goals}
          value={form.goal}
          onPick={(v) => change('goal', v)}
        />
        {field(
          'why',
          'Por que escolheu esse investimento?',
          'Ex. Quero poder resgatar se a bicicleta quebrar.',
          240,
          { multiline: true, numberOfLines: 3 },
        )}
      </View>
      {!!error && (
        <T weight="bold" color={C.red} accessibilityLiveRegion="polite">
          {error}
        </T>
      )}
      <Button testID="entry-save" icon="check" onPress={save}>
        {id ? 'Salvar alterações' : 'Salvar no diário'}
      </Button>
      <Button tone="light" onPress={() => go('journal')}>
        Cancelar
      </Button>
    </>
  );
}

export function JournalTrophies({ progress }) {
  const { s, C } = useTheme();
  return (
    <View style={s.card}>
      <View style={s.spread}>
        <H size={19}>Troféus do diário</H>
        <T weight="black" color={C.purple}>
          {progress.xp} XP
        </T>
      </View>
      <Body size={14}>
        Cada data de aporte vale 20 XP, seja qual for o valor. Registros da mesma data contam uma vez. Ao
        corrigir ou excluir datas, os pontos e troféus acompanham o histórico.
      </Body>
      {rewards.map((r) => {
        const earned = r.xp <= progress.xp;
        return (
          <View key={r.image} style={s.row}>
            <View style={{ opacity: earned ? 1 : 0.5 }}>
              <Pic name={r.image} size={55} />
            </View>
            <View style={s.fill}>
              <T weight="black">{r.name}</T>
              <T size={14} weight="bold" color={earned ? C.green : C.text}>
                {RARITY_META[r.rarity].label} · {r.xp} XP
              </T>
            </View>
            <Icon
              accessibilityLabel={earned ? 'Conquistado' : 'Bloqueado'}
              name={earned ? 'check-circle' : 'lock-outline'}
              color={earned ? C.green : C.quiet}
              size={23}
            />
          </View>
        );
      })}
    </View>
  );
}

function Milestone({ progress, go, action, before }) {
  const { C, s } = useTheme();
  const { xp, unlocked, next } = progress;
  const diff = action ? xp - before : 0;
  const won = diff > 0 && unlocked.some((r) => r.xp > before);
  const item = won || !next ? unlocked[unlocked.length - 1] : next;
  const last = unlocked.length ? unlocked[unlocked.length - 1].xp : 0;
  return (
    <Tap
      accessibilityLabel="Ver troféus do diário"
      testID="trophies"
      onPress={() => go('collection')}
      style={[s.card, s.row, { backgroundColor: C.soft, borderColor: C.softLine }]}
    >
      <Float>
        <Pic name={item.image} size={65} />
      </Float>
      <View style={[s.fill, { gap: 5 }]}>
        <T color={C.deep} size={13} weight="black">
          {won ? 'TROFÉU CONQUISTADO' : 'XP DO DIÁRIO'} · {xp} XP
        </T>
        <H size={17}>{item.name}</H>
        <Bar value={next ? (xp - last) / (next.xp - last) : 1} />
        <Body size={13}>
          {won || !next
            ? RARITY_META[item.rarity].label + ' · Ver coleção'
            : 'Faltam ' + (next.xp - xp) + ' XP · ' + RARITY_META[item.rarity].label}
        </Body>
      </View>
      <Icon name="chevron-right" size={22} color={C.deep} />
      {won && <Confetti />}
    </Tap>
  );
}

function Insights({ rows, go }) {
  const { C, s } = useTheme();
  const tips = recommendations(rows);
  return (
    <View style={s.card}>
      <View style={s.row}>
        <Pic name="capi" size={40} />
        <H size={19} style={s.fill}>
          Recomendações de estudo
        </H>
      </View>
      {tips.map(({ id, reason }) => {
        const lesson = lessons.find((l) => l.id === id);
        return (
          <View key={id} style={{ gap: 4 }}>
            <Body size={15}>{reason}</Body>
            <Tap
              testID={'review-' + id}
              style={[s.row, { minHeight: 44 }]}
              onPress={() => go('lesson', { lesson })}
            >
              <Icon name="book-open-page-variant" size={20} color={C.purple} />
              <T weight="black" style={s.fill} color={C.purple}>
                {lesson.title}
              </T>
              <Icon name="arrow-right" size={19} color={C.purple} />
            </Tap>
          </View>
        );
      })}
      <Body size={13}>Sugestões educativas com base no diário. Sem indicação de compra ou venda.</Body>
    </View>
  );
}
function Distribution({ rows, amount }) {
  const { s, C } = useTheme();
  const [by, setBy] = useState('category');
  const { groups } = useMemo(() => summarize(rows, by), [rows, by]);
  return (
    <View style={s.card}>
      <H size={19}>Distribuição dos aportes</H>
      <View style={s.wrap}>
        {[
          ['category', 'Por tipo'],
          ['goal', 'Por objetivo'],
        ].map(([key, label]) => (
          <Chip key={key} label={label} active={by === key} onPress={() => setBy(key)} />
        ))}
      </View>
      {groups.map(({ name, cents, share }, i) => (
        <View key={name} style={{ gap: 5 }}>
          <View style={s.wrap}>
            <T size={15} weight="black">
              {name}
            </T>
            <Body size={14}>
              {amount(cents)} · {(share * 100).toFixed(1).replace('.', ',')}%
            </Body>
          </View>
          <Bar value={share} color={[C.purple, C.green, '#E59021', '#F36C89'][i % 4]} />
        </View>
      ))}
    </View>
  );
}
function History({ rows, go, amount, onDelete, hidden }) {
  const { C, s } = useTheme();
  const [query, setQuery] = useState(''),
    [goal, setGoal] = useState(''),
    [limit, setLimit] = useState(10);
  const [remove, setRemove] = useState(null),
    [exporting, setExporting] = useState(false),
    [message, setMessage] = useState('');
  const filtered = useMemo(() => searchEntries(rows, query, goal), [rows, query, goal]);
  const options = [...new Set(rows.map((r) => r.goal))];
  async function download() {
    try {
      await share(journalCsv(filtered));
      setMessage('CSV preparado.');
    } catch {
      setMessage('Não foi possível exportar. Confira o espaço disponível.');
    }
    setExporting(false);
  }
  return (
    <>
      <H>Histórico de investimentos</H>
      <Field
        label="Buscar no histórico"
        testID="entry-search"
        keyboardType="default"
        placeholder="Nome, data, instituição ou motivo"
        value={query}
        maxLength={100}
        onChangeText={(v) => {
          setQuery(v);
          setLimit(10);
          setRemove(null);
        }}
      />
      {options.length > 1 && (
        <View style={s.wrap}>
          {['', ...options].map((v) => (
            <Chip
              key={v}
              label={v || 'Todos'}
              active={v === goal}
              onPress={() => {
                setGoal(v);
                setLimit(10);
                setRemove(null);
                setExporting(false);
              }}
            />
          ))}
        </View>
      )}
      <Body size={14}>
        {filtered.length
          ? filtered.length + ' de ' + rows.length + ' · ' + amount(summarize(filtered).total)
          : 'Nenhum aporte encontrado.'}
      </Body>
      {filtered.slice(0, limit).map((r, i) => (
        <View key={r.id} style={s.card} testID={'recorded-' + i}>
          <View style={{ gap: 4 }}>
            <T size={14} color={C.purple} weight="black">
              {toBR(r.date)} · {r.category}
            </T>
            <H size={20}>{r.asset}</H>
            <T weight="black" color={C.green} size={19}>
              {amount(r.cents)}
            </T>
            <Body>
              {r.place} · {r.goal}
            </Body>
          </View>
          <View style={{ borderLeftWidth: 3, borderColor: C.softLine, paddingLeft: 10 }}>
            <Body size={15}>{r.why}</Body>
          </View>
          {remove === r.id ? (
            <Entrance style={{ gap: 10 }}>
              <T weight="bold">
                Remover este investimento? Os pontos e troféus serão recalculados. Não é possível desfazer.
              </T>
              <Button
                testID="confirm-delete"
                tone="red"
                onPress={() => {
                  onDelete(r.id);
                  setRemove(null);
                  setGoal('');
                  setQuery('');
                }}
              >
                Sim, remover
              </Button>
              <Button tone="light" testID="cancel-delete" onPress={() => setRemove(null)}>
                Cancelar
              </Button>
            </Entrance>
          ) : (
            <View style={s.wrap}>
              <Chip label="Editar" testID={'edit-' + i} onPress={() => go('entry', { entry: r })} />
              <Chip
                label="Repetir"
                testID={'repeat-' + i}
                onPress={() => go('entry', { entry: r, repeat: true })}
              />
              <Tap
                testID={'delete-' + i}
                accessibilityLabel="Remover investimento"
                style={[s.center, { borderRadius: 14, backgroundColor: C.danger, width: 44, height: 44 }]}
                onPress={() => setRemove(r.id)}
              >
                <Icon name="trash-can-outline" size={22} color={C.red} />
              </Tap>
            </View>
          )}
        </View>
      ))}
      {limit < filtered.length && (
        <Button tone="light" onPress={() => setLimit(limit + 10)}>
          Ver mais
        </Button>
      )}
      {!!filtered.length &&
        !hidden &&
        (exporting ? (
          <View style={s.card}>
            <Body>
              O CSV inclui valores, instituições e motivos de todos os registros filtrados. Guarde o arquivo em
              local seguro.
            </Body>
            <Button testID="confirm-export" onPress={download}>
              Exportar {filtered.length} {filtered.length === 1 ? 'registro' : 'registros'}
            </Button>
            <Button tone="light" onPress={() => setExporting(false)}>
              Cancelar
            </Button>
          </View>
        ) : (
          <Button
            testID="export-journal"
            tone="light"
            icon="download-outline"
            onPress={() => {
              setMessage('');
              setExporting(true);
            }}
          >
            Exportar histórico em CSV
          </Button>
        ))}
      {!!message && <Body>{message}</Body>}
    </>
  );
}

export function Journal({ state, stats, commit, go, action, before }) {
  const { C, s } = useTheme();
  const rows = state.investments;
  const { total } = useMemo(() => summarize(rows), [rows]);
  const hidden = state.hideAmounts;
  const amount = (cents) => (hidden ? 'R$ ••••' : formatCurrency(cents / 100));
  const [tab, setTab] = useState('summary');
  const [removed, setRemoved] = useState(false);
  const delta = action ? stats.journal.xp - before : 0;
  return (
    <>
      <H size={27}>Meus investimentos</H>
      {(removed || action) && (
        <T weight="bold" color={C.green} accessibilityLiveRegion="polite">
          {removed
            ? 'Registro removido'
            : action + (delta ? ' · ' + (delta > 0 ? '+' : '') + delta + ' XP' : '')}
        </T>
      )}
      <LinearGradient
        colors={C.dark ? ['#382177', '#1A1242'] : ['#7440EC', '#4621AB']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 24, padding: 18, gap: 12 }}
      >
        <View style={s.row}>
          <View style={[s.fill, { gap: 4 }]}>
            <Tap
              testID="toggle-amounts"
              accessibilityLabel={hidden ? 'Mostrar valores' : 'Ocultar valores'}
              onPress={() => commit({ ...state, hideAmounts: !hidden })}
              style={[s.row, { minHeight: 42, gap: 6 }]}
            >
              <T numberOfLines={1} weight="bold" size={15} color="#EFEAFF" style={{ flexShrink: 1 }}>
                {'Total\u00a0aportado'}
              </T>
              <Icon name={hidden ? 'eye-off-outline' : 'eye-outline'} color="white" size={22} />
            </Tap>
            <H testID="journal-total" numberOfLines={1} adjustsFontSizeToFit size={29} color="white">
              {amount(total)}
            </H>
          </View>
          <Float>
            <Pic name="journal" size={74} />
          </Float>
        </View>
        <T color="#F4EEFF" size={14}>
          Soma dos aportes em reais, sem descontar resgates ou incluir rendimentos.
        </T>
        <Button testID="new-entry" tone="yellow" icon="plus" onPress={() => go('entry')}>
          Registrar investimento
        </Button>
      </LinearGradient>
      {rows.length > 0 ? (
        <View style={s.row}>
          <Chip
            style={s.fill}
            label="Visão geral"
            active={tab === 'summary'}
            onPress={() => setTab('summary')}
          />
          <Chip
            style={s.fill}
            testID="journal-history"
            label={'Histórico (' + rows.length + ')'}
            active={tab === 'history'}
            onPress={() => setTab('history')}
          />
        </View>
      ) : (
        <Body>
          Aqui ficam seus aportes reais. Para experimentar com valores fictícios, use a carteira de treino em
          Praticar.
        </Body>
      )}
      {tab === 'history' && rows.length > 0 ? (
        <History
          rows={rows}
          amount={amount}
          hidden={hidden}
          go={go}
          onDelete={(id) => {
            commit({ ...state, investments: removeInvestment(rows, id) });
            setRemoved(true);
            if (rows.length === 1) setTab('summary');
          }}
        />
      ) : (
        <>
          <Milestone progress={stats.journal} go={go} action={!removed && action} before={before} />
          {!rows.length && (
            <Body size={14}>
              Cada data registrada rende 20 XP, independentemente do valor. Você também pode evoluir só com as
              lições.
            </Body>
          )}
          {rows.length > 0 && <Distribution rows={rows} amount={amount} />}
          <Insights rows={rows} go={go} />
        </>
      )}
    </>
  );
}
