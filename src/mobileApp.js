import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  ScrollView,
  StatusBar,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Nunito_600SemiBold as body } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_800ExtraBold as bold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black as black } from '@expo-google-fonts/nunito/900Black';
import { Theme, themeFor, useTheme, T, Body, Pic, Icon, Tap, Motion, Entrance, Button } from './ui';
import { Home, Track, Learn, Lesson, Guides, Guide, Sources } from './Study';
import { Practice, Simulation, Credit, Goal, Record, Wallet } from './Practice';
import { Profile, Collection, Settings, Privacy, Support } from './Account';
import { restore, progress, storageKey } from './journey';
import { Journal, EntryForm } from './Journal';
import useStore from './useStore';
const tabs = [
  ['home', 'Início', 'home-variant', 'home-variant-outline'],
  ['learn', 'Aprender', 'book-open-page-variant', 'book-open-page-variant-outline'],
  ['practice', 'Praticar', 'calculator-variant', 'calculator-variant-outline'],
  ['journal', 'Carteira', 'wallet', 'wallet-outline'],
  ['profile', 'Perfil', 'account', 'account-outline'],
];
const screens = {
  home: Home,
  learn: Learn,
  track: Track,
  lesson: Lesson,
  guides: Guides,
  guide: Guide,
  sources: Sources,
  practice: Practice,
  simulate: Simulation,
  goal: Goal,
  credit: Credit,
  record: Record,
  wallet: Wallet,
  journal: Journal,
  entry: EntryForm,
  collection: Collection,
  profile: Profile,
  settings: Settings,
  support: Support,
  privacy: Privacy,
};
const root = { id: 'home', params: {} };
function Nav({ active, go, wide }) {
  const { C, s } = useTheme();
  return (
    <View style={wide ? [s.row, { gap: 3 }] : s.nav}>
      {tabs.map(([id, label, icon, outline]) => {
        const selected = id === active,
          color = selected ? C.purple : C.quiet;
        return (
          <Tap
            key={id}
            testID={'nav-' + id}
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={[
              s.center,
              wide
                ? {
                    flexDirection: 'row',
                    gap: 6,
                    paddingHorizontal: 11,
                    minHeight: 45,
                    borderRadius: 16,
                    backgroundColor: selected ? C.soft : 'transparent',
                  }
                : { flex: 1, gap: 2, minHeight: 55 },
            ]}
            onPress={() => go(id)}
          >
            <View
              style={[
                s.center,
                !wide && {
                  borderRadius: 14,
                  width: 51,
                  height: 30,
                  backgroundColor: selected ? C.soft : 'transparent',
                },
              ]}
            >
              <Icon name={selected ? icon : outline} size={wide ? 21 : 25} color={color} />
            </View>
            <T weight={selected ? 'black' : 'bold'} size={wide ? 15 : 12} color={color}>
              {label}
            </T>
          </Tap>
        );
      })}
    </View>
  );
}
function Shell({ initial, canMove }) {
  const [state, setState] = useState(initial);
  const theme = themeFor(state.theme);
  const { C, s } = theme;
  const [stack, setStack] = useState([root]);
  const [failed, setFailed] = useState(false);
  const scroll = useRef(null),
    reveal = useRef(false);
  const queue = useRef(Promise.resolve());
  const store = useStore();
  const { width } = useWindowDimensions();
  const wide = width >= 980;
  const stats = useMemo(() => progress(state), [state]);
  const screen = stack[stack.length - 1];
  const Screen = screens[screen.id];
  const nested = stack.length > 1;
  const active = stack[0].id;
  function go(id, params = {}, replace = false) {
    reveal.current = false;
    const item = { id, params };
    setStack((old) => {
      if (tabs.some((t) => t[0] === id)) return [item];
      if (id === 'wallet' && old.some((s) => s.id === 'wallet'))
        return [
          ...old.slice(
            0,
            old.findIndex((s) => s.id === 'wallet'),
          ),
          item,
        ];
      return [...(replace ? old.slice(0, -1) : old), item];
    });
  }
  function back() {
    setStack((current) => (current.length > 1 ? current.slice(0, -1) : [root]));
  }
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!nested && active === 'home') return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [active, nested]);
  function commit(next) {
    const save = { ...next, meta: { ...next.meta, updatedAt: new Date().toISOString() } };
    setState(save);
    queue.current = queue.current
      .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(save)))
      .then(() => setFailed(false))
      .catch(() => setFailed(true));
  }
  const key = screen.id + (screen.params.lesson?.id ?? '');
  const pad = wide ? 32 : width < 370 ? 14 : 19;
  return (
    <Theme.Provider value={theme}>
      <Motion.Provider value={canMove && !state.reduceMotion}>
        <SafeAreaView style={{ flex: 1, backgroundColor: C.surface }}>
          <StatusBar barStyle={C.dark ? 'light-content' : 'dark-content'} />
          <View style={{ borderBottomWidth: 1, borderColor: C.line }}>
            <View
              style={[
                s.spread,
                {
                  width: '100%',
                  maxWidth: 1150,
                  alignSelf: 'center',
                  minHeight: wide ? 82 : 68,
                  paddingHorizontal: pad,
                },
              ]}
            >
              <View style={[s.row, { gap: 5 }]}>
                {nested && (
                  <Tap
                    testID="back"
                    accessibilityLabel="Voltar"
                    style={[s.center, { minHeight: 46, width: 36 }]}
                    onPress={back}
                  >
                    <Icon name="arrow-left" color={C.ink} size={25} />
                  </Tap>
                )}
                <Tap accessibilityLabel="FinanceQuest" onPress={() => go('home')} style={[s.row, { gap: 6 }]}>
                  {(!nested || width > 390) && <Pic name="capi" size={wide ? 46 : 39} />}
                  <T weight="black" size={wide ? 24 : width < 360 ? 19 : 21}>
                    Finance
                    <T weight="black" size={wide ? 24 : width < 360 ? 19 : 21} color={C.purple}>
                      Quest
                    </T>
                  </T>
                </Tap>
              </View>
              {wide && <Nav {...{ active, go, wide }} />}
              <View style={[s.row, { gap: 4 }]}>
                <Tap
                  accessibilityLabel={stats.streak === 1 ? '1 dia seguido' : stats.streak + ' dias seguidos'}
                  onPress={() => go('profile')}
                  style={[
                    s.row,
                    {
                      borderRadius: 18,
                      gap: 3,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      backgroundColor: C.warm,
                    },
                  ]}
                >
                  <Icon name="fire" size={22} color="#F56825" />
                  <T color={C.amber} weight="black">
                    {stats.streak}
                  </T>
                </Tap>
                <Tap
                  testID="settings"
                  accessibilityLabel="Configurações"
                  onPress={() => {
                    if (screen.id !== 'settings') go('settings');
                  }}
                  style={[s.center, { width: 42, height: 46 }]}
                >
                  <Icon name="cog-outline" size={26} color={C.ink} />
                </Tap>
              </View>
            </View>
          </View>
          {failed && (
            <Tap onPress={() => commit(state)}>
              <T color={C.red}>O progresso não foi salvo. Toque para tentar novamente.</T>
            </Tap>
          )}
          <ScrollView
            ref={scroll}
            onContentSizeChange={() => {
              if (reveal.current) {
                reveal.current = false;
                scroll.current?.scrollToEnd({ animated: canMove && !state.reduceMotion });
              }
            }}
            key={key}
            style={{ flex: 1, backgroundColor: C.paper }}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 34 }}
          >
            <Entrance
              style={{
                width: '100%',
                alignSelf: 'center',
                maxWidth: wide && screen.id === 'home' ? 1150 : 720,
                paddingHorizontal: pad,
                paddingTop: wide ? 28 : 18,
                gap: 16,
              }}
            >
              <Screen
                revealAnswer={() => {
                  reveal.current = true;
                }}
                {...{ state, stats, go, commit, wide, store }}
                {...screen.params}
              />
            </Entrance>
          </ScrollView>
          {!wide && <Nav {...{ active, go, wide }} />}
        </SafeAreaView>
      </Motion.Provider>
    </Theme.Provider>
  );
}
export default function MobileApp() {
  const [state, setState] = useState(null);
  const { C, s } = themeFor(state?.theme);
  const [ready, err] = useFonts({ body, bold, black, ...Icon.font });

  const [readError, showError] = useState(false);
  const [reduced, setReduced] = useState(false);
  function load() {
    showError(false);
    AsyncStorage.getItem(storageKey)
      .then((raw) => setState(restore(raw)))
      .catch(() => showError(true));
  }
  useEffect(() => {
    load();
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduced)
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => subscription?.remove();
  }, []);
  return (
    <SafeAreaProvider>
      {state && (ready || err) ? (
        <Shell initial={state} canMove={!reduced} />
      ) : (
        <View style={[s.center, { flex: 1, gap: 18, padding: 24, backgroundColor: C.paper }]}>
          <Pic name="capi" size={112} />
          {readError && (
            <>
              <Body>Não foi possível ler seus dados. Seu progresso não foi substituído.</Body>
              <Button onPress={load}>Tentar novamente</Button>
            </>
          )}
        </View>
      )}
    </SafeAreaProvider>
  );
}
