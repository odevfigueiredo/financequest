import React, { useState } from 'react';
import { normalizeSearch } from './inputs';
import { Image, StyleSheet, View, Linking, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  useTheme,
  art,
  Field,
  T,
  H,
  Body,
  Icon,
  Tap,
  Bar,
  Button,
  Pic,
  Row,
  Float,
  Entrance,
  Confetti,
  Sparkles,
} from './ui';
import { tracks, lessons, sources, lessonXP } from './lessons';
import { getTrack, learn, dayKey, nextLesson } from './journey';
import { INVESTMENT_GUIDE, INVESTMENT_TYPES, SOURCE_REFERENCES } from './gameData';
export function SourceLink({ source }) {
  const { C } = useTheme();
  const [error, setError] = useState(false);
  return (
    <Tap
      accessibilityRole="link"
      style={{ paddingVertical: 9, gap: 4 }}
      onPress={() => Linking.openURL(source[1]).catch(() => setError(true))}
    >
      <T color={C.deep} size={14} weight="bold">
        {source[0]} <Icon name="open-in-new" size={15} />
      </T>
      {error && (
        <Body selectable size={14}>
          {source[1]}
        </Body>
      )}
    </Tap>
  );
}
export function Level({ stats, state }) {
  const { C, s } = useTheme();
  const { level, xp } = stats;
  return (
    <View style={[s.card, { flexGrow: 1, justifyContent: 'center' }]}>
      <View style={s.row}>
        <Pic name="trophy" size={53} />
        <View style={s.fill}>
          <Body size={14}>{state.player.name || 'Meu progresso'}</Body>
          <H size={21}>Nível {level.level}</H>
        </View>
        <T weight="black" color={C.purple}>
          {xp} XP
        </T>
      </View>
      <Bar value={level.progress} />
      <Body size={14}>
        Faltam {level.nextLevelXp - xp} XP para o nível {level.level + 1}
      </Body>
    </View>
  );
}
function Daily({ state, go }) {
  const { C } = useTheme();
  const today = dayKey();
  const daily = lessons[Math.floor(Date.parse(today) / 86400000) % lessons.length];
  const done = state.daily === today;
  return (
    <Row
      testID="daily"
      image={done ? 'chest' : 'pig'}
      label={done ? 'Desafio concluído!' : 'Desafio do dia'}
      description={done ? 'Volte amanhã para outra pergunta.' : daily.title}
      style={{ backgroundColor: C.warm, borderColor: C.warmLine, flexGrow: 1 }}
      onPress={() => go('lesson', { lesson: daily, daily: true })}
      right={<Icon size={26} name={done ? 'check-circle' : 'arrow-right-circle'} color={C.amber} />}
    />
  );
}
function Trail({ track, state, go }) {
  const { C, s } = useTheme();
  const n = track.lessons.length;
  const done = track.lessons.filter((l) => state.completed[l.id]).length;
  return (
    <Tap
      testID={'track-' + track.image}
      style={[s.row, s.card, { padding: 14, gap: 13, minHeight: 99 }]}
      onPress={() => go('track', { track })}
    >
      <View
        style={[
          s.center,
          { backgroundColor: C.dark ? C.soft : track.light, width: 63, height: 65, borderRadius: 18 },
        ]}
      >
        <Pic name={track.image} size={56} />
      </View>
      <View style={[s.fill, { gap: 6 }]}>
        <T weight="black" size={18}>
          {track.title}
        </T>
        <View style={s.row}>
          <View style={s.fill}>
            <Bar value={done / n} color={track.color} height={8} />
          </View>
          <T weight="bold" size={13} color={C.text}>
            {done}/{n}
          </T>
        </View>
      </View>
      <Icon
        name={done === n ? 'check-circle' : 'chevron-right'}
        size={25}
        color={done === n ? C.green : C.quiet}
      />
    </Tap>
  );
}
export function Home({ state, go, wide, stats }) {
  const { C, s } = useTheme();
  const { width } = useWindowDimensions();
  const preferred = tracks.find((t) => t.lessons.some((l) => l.id === state.lastLesson));
  const current = (preferred && nextLesson(state, preferred.lessons)) || nextLesson(state);
  const lesson = current ?? lessons[0];
  const track = getTrack(lesson);
  const index = track.lessons.indexOf(lesson) + 1;
  const big = wide || width > 510;
  const tiny = width < 370;
  return (
    <View style={{ gap: 21 }}>
      <View style={wide ? { flexDirection: 'row', gap: 20 } : null}>
        <View
          style={[
            {
              backgroundColor: '#4C1C8F',
              borderRadius: 26,
              overflow: 'hidden',
              minHeight: big ? 325 : tiny ? 192 : 211,
              justifyContent: 'center',
            },
            wide && { flex: 2.04 },
          ]}
        >
          <Float zoom style={[StyleSheet.absoluteFill, !big && { left: '-6%', right: '-8%' }]}>
            <Image style={{ width: '100%', height: '100%' }} resizeMode="cover" source={art.hero} />
          </Float>
          <LinearGradient
            style={StyleSheet.absoluteFill}
            colors={['#321062F5', '#461384B0', '#56188800']}
            locations={[0, 0.39, 0.62]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
          />
          <Sparkles />
          <View style={{ padding: big ? 29 : tiny ? 15 : 20, alignItems: 'flex-start', gap: big ? 13 : 10 }}>
            <View style={[s.row, { gap: 5 }]}>
              <Icon name="map-marker-path" size={18} color={C.yellow} />
              <T size={big ? 15 : 12} weight="black" style={{ letterSpacing: 1.2 }} color="#FFE576">
                {current ? 'TRILHA 0' + (tracks.indexOf(track) + 1) : 'REVISÃO'}
              </T>
            </View>
            <H size={big ? 42 : tiny ? 24 : 29} color="white" style={{ maxWidth: '72%' }}>
              {track.title.replace(' ', '\n')}
            </H>
            <T color="#F5EDFF" size={big ? 17 : 14} weight="bold">
              {current ? 'Lição ' + index + ' de ' + track.lessons.length : 'Tudo concluído!'}
            </T>
            <Button
              testID="start"
              tone="yellow"
              icon="arrow-right"
              style={{
                marginTop: 3,
                minHeight: big ? 53 : 46,
                paddingHorizontal: tiny ? 11 : 18,
                alignSelf: 'flex-start',
              }}
              onPress={() => go('lesson', { lesson })}
            >
              {current ? (stats.count ? 'Continuar' : 'Começar') : 'Revisar'}
            </Button>
          </View>
        </View>
        {wide && (
          <View style={[s.stack, { flex: 1 }]}>
            <Level stats={stats} state={state} />
            <Daily state={state} go={go} />
          </View>
        )}
      </View>
      <View style={{ gap: 12 }}>
        <View style={s.spread}>
          <H>Trilhas de estudo</H>
          <Tap onPress={() => go('learn')} style={{ paddingVertical: 6 }}>
            <T size={15} color={C.purple} weight="black">
              Ver todas <Icon name="arrow-right" size={16} />
            </T>
          </Tap>
        </View>
        <View style={wide ? { flexDirection: 'row', gap: 14 } : { gap: 11 }}>
          {[track, ...tracks.filter((t) => t !== track)].slice(0, 3).map((t) => (
            <View key={t.image} style={wide ? s.fill : null}>
              <Trail state={state} go={go} track={t} />
            </View>
          ))}
        </View>
      </View>
      {!wide && <Daily state={state} go={go} />}
      <View style={{ gap: 13 }}>
        <H>Na prática</H>
        <Row
          image="journal"
          label="Meu diário de investimentos"
          description="Organize seus aportes e relembre suas decisões"
          onPress={() => go('journal')}
        />
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
          <Row
            style={wide ? s.fill : null}
            icon="calculator-variant-outline"
            label="Juros compostos"
            description="Veja quanto o tempo faz diferença"
            onPress={() => go('simulate')}
          />
          <Row
            style={wide ? s.fill : null}
            icon="book-open-outline"
            label="Guia de investimentos"
            description="Compare prazos, custos e riscos"
            onPress={() => go('guides')}
          />
        </View>
      </View>
    </View>
  );
}
export function Learn({ state, go, stats }) {
  const [query, setQuery] = useState('');
  const term = normalizeSearch(query.trim());
  const results = term
    ? lessons.filter((l) => normalizeSearch([l.title, l.story, getTrack(l).title].join(' ')).includes(term))
    : [];
  const { C, s } = useTheme();
  return (
    <>
      <H size={29}>Aprender</H>
      <View style={s.card}>
        <View style={s.spread}>
          <H size={18}>Sua jornada</H>
          <T weight="bold" color={C.deep}>
            {stats.count} de {lessons.length} lições
          </T>
        </View>
        <Bar value={stats.count / lessons.length} />
      </View>
      <Field
        label="Buscar lição"
        testID="lesson-search"
        keyboardType="default"
        maxLength={60}
        placeholder="Ex. CDB, ETF ou inflação"
        value={query}
        onChangeText={setQuery}
      />
      {term && !results.length && <Body>Nenhuma lição encontrada. Tente outra palavra.</Body>}
      {term
        ? results.map((l) => (
            <Row
              key={l.id}
              label={l.title}
              image={getTrack(l).image}
              description={getTrack(l).title}
              onPress={() => go('lesson', { lesson: l })}
            />
          ))
        : tracks.map((track) => <Trail key={track.image} {...{ track, state, go }} />)}
      <H>Para consultar</H>
      <Row
        label="Guia de investimentos"
        icon="book-open-variant"
        description="9 tipos de investimento"
        onPress={() => go('guides')}
      />
      <Row label="Fontes e leituras" icon="bookmark-multiple-outline" onPress={() => go('sources')} />
    </>
  );
}
export function Track({ track, state, go }) {
  const { C, s } = useTheme();
  return (
    <>
      <View style={[s.card, s.row, { backgroundColor: C.dark ? C.soft : track.light }]}>
        <Pic name={track.image} size={77} />
        <View style={s.fill}>
          <H>{track.title}</H>
          <Body size={15}>{track.description}</Body>
        </View>
      </View>
      {track.lessons.map((l, i) => (
        <Row
          key={l.id}
          icon={state.completed[l.id] ? 'check-circle' : 'numeric-' + (i + 1) + '-circle'}
          color={state.completed[l.id] ? C.green : track.color}
          light={track.light}
          label={l.title}
          description={state.completed[l.id] ? 'Concluída  •  Revisar' : '2 min  •  +' + lessonXP + ' XP'}
          onPress={() => go('lesson', { lesson: l })}
        />
      ))}
    </>
  );
}
export function Lesson({ state, commit, go, lesson, daily, revealAnswer }) {
  const { C, s } = useTheme();
  const [choice, choose] = useState(null),
    [won, setWon] = useState(false);
  const answered = choice !== null,
    correct = choice === lesson.correct;
  const track = getTrack(lesson);
  const next = nextLesson(state, track.lessons) ?? nextLesson(state);
  function answer(index) {
    if (answered) return;
    choose(index);
    revealAnswer();
    if (index === lesson.correct) {
      setWon(!state.completed[lesson.id]);
      const result = learn(state, lesson.id, index);
      commit(daily ? { ...result, daily: dayKey() } : { ...result, lastLesson: lesson.id });
    }
  }
  return (
    <>
      <View style={s.row}>
        <Pic name={track.image} size={46} />
        <View style={s.fill}>
          <T weight="black" color={C.dark ? C.purple : track.color} size={15}>
            {daily ? 'Desafio do dia' : track.title}
          </T>
          <Body size={14}>
            Lição {track.lessons.indexOf(lesson) + 1} de {track.lessons.length}
          </Body>
        </View>
        <T color={C.purple} weight="black">
          {won ? '+30 XP' : state.completed[lesson.id] ? 'Revisão' : '+30 XP'}
        </T>
      </View>
      <H size={27}>{lesson.title}</H>
      <Body size={17}>{lesson.story}</Body>
      <H size={19}>{lesson.question}</H>
      <View style={{ gap: 10 }}>
        {lesson.options.map((text, i) => {
          const selected = i === choice,
            color = selected ? (correct ? C.green : C.red) : C.ink;
          return (
            <Tap
              key={i}
              testID={'answer-' + i}
              accessibilityState={{ selected, disabled: answered }}
              onPress={() => answer(i)}
              style={[
                s.card,
                s.row,
                { padding: 13 },
                selected && { borderColor: color, backgroundColor: correct ? C.ok : C.danger },
              ]}
            >
              <View
                style={[
                  s.center,
                  { width: 32, height: 32, borderRadius: 11, backgroundColor: selected ? color : C.soft },
                ]}
              >
                <T weight="black" color={selected ? (C.dark ? '#121221' : '#FFF') : C.deep}>
                  {selected ? (correct ? '✓' : '×') : 'ABC'[i]}
                </T>
              </View>
              <T weight="bold" style={s.fill} color={color}>
                {text}
              </T>
            </Tap>
          );
        })}
      </View>
      {answered && (
        <Entrance
          style={[
            s.card,
            { backgroundColor: correct ? C.ok : C.warm, borderColor: correct ? C.okLine : C.warmLine },
          ]}
        >
          {correct && (
            <Float style={{ alignSelf: 'center' }}>
              <Pic name={won ? 'chest' : 'trophy'} size={66} />
            </Float>
          )}
          <H accessibilityLiveRegion="polite" size={20} color={correct ? C.green : C.amber}>
            {correct ? (won ? 'Acertou! +30 XP' : 'Acertou de novo!') : 'Quase! Vamos rever?'}
          </H>
          <Body>{lesson.reason}</Body>
          {correct && (
            <>
              <T weight="black">Experimente hoje</T>
              <Body>{lesson.action}</Body>
            </>
          )}
          <Button
            testID="advance"
            icon={correct ? 'arrow-right' : 'refresh'}
            onPress={() =>
              correct ? (!daily && next ? go('lesson', { lesson: next }, true) : go('home')) : choose(null)
            }
          >
            {correct ? (!daily && next ? 'Próxima lição' : 'Voltar ao início') : 'Tentar de novo'}
          </Button>
          {correct && <Confetti />}
        </Entrance>
      )}
      <SourceLink source={sources[lesson.source]} />
    </>
  );
}
export function Guides({ go }) {
  return (
    <>
      <H size={28}>Guia de investimentos</H>
      <Body>
        Compare o prazo com a sua meta. Os riscos são exemplos gerais e variam conforme o produto e o emissor.
      </Body>
      {Object.entries(INVESTMENT_TYPES).map(([key, item]) => (
        <Row
          key={key}
          label={item.title}
          description={INVESTMENT_GUIDE[key].objective}
          icon={item.icon}
          onPress={() => go('guide', { typeKey: key })}
        />
      ))}
    </>
  );
}
export function Guide({ typeKey, go }) {
  const { s } = useTheme();
  const guide = INVESTMENT_GUIDE[typeKey];
  return (
    <>
      <H size={28}>{INVESTMENT_TYPES[typeKey].title}</H>
      <Body>{guide.summary}</Body>
      {Object.entries({
        objective: 'Objetivo',
        liquidity: 'Quando posso resgatar?',
        guarantee: 'Garantias',
        costs: 'Custos e impostos',
        risks: 'Riscos',
        checklist: 'O que conferir',
      }).map(([k, title]) => (
        <View key={k} style={s.card}>
          <H size={18}>{title}</H>
          {Array.isArray(guide[k]) ? guide[k].map((t) => <Body key={t}>• {t}</Body>) : <Body>{guide[k]}</Body>}
        </View>
      ))}
      <Button onPress={() => go('record', { typeKey })} icon="plus">
        Experimentar um aporte fictício
      </Button>
      <Button tone="light" onPress={() => go('sources')}>
        Consultar fontes
      </Button>
    </>
  );
}
export function Sources() {
  const { s } = useTheme();
  return (
    <>
      <H size={27}>Fontes e leituras</H>
      <Body>
        Conteúdo educativo revisado em dezembro de 2026. Exemplos fictícios, sem indicação de compra ou venda.
        As leituras abrem no navegador.
      </Body>
      <View style={s.card}>
        {Object.values(sources).map((source) => (
          <SourceLink key={source[0]} source={source} />
        ))}
      </View>
      <H>Referências dos guias</H>
      {SOURCE_REFERENCES.map(({ label, focus, url }) => (
        <View key={label} style={s.card}>
          <Body>{focus}</Body>
          <SourceLink source={[label, url]} />
        </View>
      ))}
    </>
  );
}
