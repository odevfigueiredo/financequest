import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
export { Icon };
const light = {
  dark: false,
  surface: '#FFFFFF',
  button: '#6935DF',
  soft: '#F0EAFF',
  softLine: '#DBCEF9',
  danger: '#FFE9ED',
  dangerLine: '#FCCDD7',
  ok: '#E4FAF1',
  okLine: '#A5E6D0',
  warm: '#FFF2DD',
  warmLine: '#F9D9AC',
  amber: '#89470C',
  chip: '#F1EEFB',
  muted: '#ECEAF5',
  fieldLine: '#D8D1EC',
  ink: '#231B42',
  text: '#554E72',
  quiet: '#716989',
  paper: '#F8F7FE',
  line: '#E7E3F2',
  purple: '#6935DF',
  deep: '#4A20B1',
  lime: '#78EED0',
  yellow: '#FFDA44',
  green: '#08755F',
  red: '#AB304E',
};
export const art = {
  seed: require('../assets/seed.png'),
  compass: require('../assets/compass.png'),
  ledger: require('../assets/ledger.png'),
  aegis: require('../assets/aegis.png'),
  crown: require('../assets/crown.png'),
  journal: require('../assets/journal.png'),
  apoio: require('../assets/apoio.png'),
  capi: require('../assets/capi.png'),
  wallet: require('../assets/wallet.png'),
  shield: require('../assets/shield.png'),
  growth: require('../assets/growth.png'),
  pig: require('../assets/pig.png'),
  trophy: require('../assets/trophy.png'),
  chest: require('../assets/chest.png'),
  hero: require('../assets/jornada.jpg'),
};
export const Motion = createContext(true);
const driver = Platform.OS !== 'web';
function makeTheme(C) {
  const s = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
    stack: { gap: 16 },
    fill: { flex: 1, minWidth: 0 },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, alignItems: 'center' },
    card: {
      backgroundColor: C.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderBottomWidth: 3,
      borderColor: C.line,
      padding: 17,
      gap: 12,
    },
    input: {
      minHeight: 51,
      backgroundColor: C.surface,
      borderWidth: 1.5,
      borderColor: C.fieldLine,
      borderRadius: 15,
      paddingHorizontal: 14,
      paddingVertical: 10,
      color: C.ink,
      fontSize: 17,
      fontFamily: 'bold',
    },
    nav: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: C.surface,
      borderTopWidth: 1,
      borderColor: C.line,
      paddingVertical: 6,
      paddingHorizontal: 6,
    },
    bar: { backgroundColor: C.muted, overflow: 'hidden', borderRadius: 12, height: 9 },
    center: { alignItems: 'center', justifyContent: 'center' },
  });
  return { C, s };
}
const dark = {
  ...light,
  dark: true,
  ink: '#F7F4FF',
  text: '#D6D1E6',
  quiet: '#B7B0CD',
  paper: '#141321',
  surface: '#211F32',
  line: '#3A3750',
  fieldLine: '#575170',
  purple: '#B99AFF',
  deep: '#D3BCFF',
  green: '#57E8BE',
  red: '#FF92AA',
  button: '#7240DF',
  soft: '#322554',
  softLine: '#513978',
  chip: '#312D47',
  muted: '#433E58',
  warm: '#36261E',
  warmLine: '#664528',
  amber: '#FFBC71',
  ok: '#10372E',
  okLine: '#296653',
  danger: '#441F33',
  dangerLine: '#7B3852',
};
const themes = {
  light: makeTheme(light),
  dark: makeTheme(dark),
  amoled: makeTheme({
    ...dark,
    paper: '#000000',
    surface: '#000000',
    line: '#33313D',
    soft: '#1F1432',
    chip: '#191820',
    warm: '#22170C',
    muted: '#2D2938',
  }),
};
export const themeFor = (mode) => themes[mode] ?? themes.light;
export const Theme = createContext(themes.light);
export const useTheme = () => useContext(Theme);
export function T({ size = 16, color, weight = 'body', style, children, ...props }) {
  const { C } = useTheme();
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: weight,
          fontSize: size,
          color: color ?? C.ink,
          lineHeight: Math.ceil(size * (weight === 'black' ? 1.16 : 1.38)),
          letterSpacing: size > 21 ? -0.65 : 0,
        },
        style,
      ]}
    >
      {Platform.OS === 'android' && typeof children === 'string'
        ? children.replace(/Tesouro (Selic|IPCA\+)/g, 'Tesouro\u00a0$1')
        : children}
    </Text>
  );
}
export const H = ({ children, size = 23, ...props }) => (
  <T accessibilityRole="header" size={size} weight="black" {...props}>
    {children}
  </T>
);
export const Body = ({ children, ...props }) => (
  <T color={useTheme().C.text} {...props}>
    {children}
  </T>
);
export const Pic = ({ name, size = 64, style }) => (
  <Image
    accessible={false}
    source={art[name]}
    resizeMode="contain"
    style={[{ width: size, height: size }, style]}
  />
);
const Active = Animated.createAnimatedComponent(Pressable);
export function Tap({ onPress, children, style, disabled = false, ...props }) {
  const scale = useRef(new Animated.Value(1)).current;
  const motion = useContext(Motion);
  function press(toValue) {
    if (motion) Animated.spring(scale, { toValue, speed: 42, bounciness: 3, useNativeDriver: driver }).start();
  }
  return (
    <Active
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPressIn={() => press(0.966)}
      onPressOut={() => press(1)}
      onPress={onPress}
      style={[style, { opacity: disabled ? 0.53 : 1, transform: [{ scale: motion ? scale : 1 }] }]}
      {...props}
    >
      {children}
    </Active>
  );
}
export function Button({ children, icon, onPress, tone = 'purple', style, disabled, ...props }) {
  const { C, s } = useTheme();
  const [backgroundColor, borderColor, color] = {
    purple: [C.button, '#481AA4', '#FFF'],
    yellow: [C.yellow, '#E99B15', '#321758'],
    light: [C.soft, C.softLine, C.deep],
    red: [C.danger, C.dangerLine, C.red],
  }[tone];
  return (
    <Tap
      {...props}
      onPress={onPress}
      disabled={disabled}
      style={[
        s.row,
        s.center,
        {
          alignSelf: 'stretch',
          minHeight: 52,
          borderRadius: 16,
          backgroundColor,
          borderColor,
          borderBottomWidth: 4,
          paddingHorizontal: 14,
          paddingVertical: 9,
          gap: 7,
        },
        style,
      ]}
    >
      <T weight="black" color={color} size={17} style={{ flexShrink: 1, textAlign: 'center' }}>
        {children}
      </T>
      {icon && <Icon name={icon} size={21} color={color} />}
    </Tap>
  );
}
export function Chip({ label, active, onPress, style, ...props }) {
  const { C, s } = useTheme();
  return (
    <Tap
      onPress={onPress}
      accessibilityState={{ selected: !!active }}
      style={[
        s.center,
        {
          paddingHorizontal: 14,
          paddingVertical: 9,
          minHeight: 43,
          borderRadius: 14,
          backgroundColor: active ? C.button : C.chip,
        },
        style,
      ]}
      {...props}
    >
      <T numberOfLines={1} adjustsFontSizeToFit size={14} color={active ? '#FFF' : C.text} weight="bold">
        {label}
      </T>
    </Tap>
  );
}
export function Field({ label, style, ...props }) {
  const { C, s } = useTheme();
  return (
    <View style={[{ gap: 6 }, style]}>
      <T weight="bold" size={15}>
        {label}
      </T>
      <TextInput
        keyboardAppearance={C.dark ? 'dark' : 'light'}
        accessibilityLabel={label}
        style={s.input}
        keyboardType="decimal-pad"
        placeholderTextColor={C.quiet}
        maxLength={14}
        {...props}
      />
    </View>
  );
}
export function Bar({ value, color, height = 9, track }) {
  const { C, s } = useTheme();
  const fraction = Math.max(0, Math.min(1, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
      style={[s.bar, { height, backgroundColor: track ?? C.muted }]}
    >
      <View
        style={{ height, backgroundColor: color ?? C.purple, width: fraction * 100 + '%', borderRadius: 10 }}
      />
    </View>
  );
}
export function Row({ label, description, icon, image, light, color, onPress, right, style, ...props }) {
  const { C, s } = useTheme();
  return (
    <Tap style={[s.card, s.row, { padding: 14, gap: 13 }, style]} onPress={onPress} {...props}>
      {image ? (
        <Pic name={image} size={52} />
      ) : icon ? (
        <View
          style={[
            s.center,
            { width: 44, height: 44, borderRadius: 14, backgroundColor: C.dark ? C.soft : (light ?? C.soft) },
          ]}
        >
          <Icon name={icon} size={24} color={C.dark ? C.purple : (color ?? C.purple)} />
        </View>
      ) : null}
      <View style={[s.fill, { gap: 3 }]}>
        <T size={17} weight="black">
          {label}
        </T>
        {description && <Body size={14}>{description}</Body>}
      </View>
      {right ?? <Icon name="chevron-right" color={C.quiet} size={24} />}
    </Tap>
  );
}
export function Entrance({ children, style }) {
  const enabled = useContext(Motion);
  const anim = useRef(new Animated.Value(enabled ? 0 : 1)).current;
  useEffect(() => {
    if (!enabled) {
      anim.setValue(1);
      return;
    }
    const running = Animated.timing(anim, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: driver,
    });
    running.start();
    return () => running.stop();
  }, [enabled]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [13, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Float({ children, style, zoom = false }) {
  const motion = useContext(Motion);
  const wave = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!motion) return;
    const move = (toValue) =>
      Animated.timing(wave, {
        toValue,
        duration: zoom ? 4400 : 1850,
        easing: Easing.inOut(Easing.sin),
        isInteraction: false,
        useNativeDriver: driver,
      });
    const loop = Animated.loop(Animated.sequence([move(1), move(0)]));
    loop.start();
    return () => loop.stop();
  }, [motion]);
  const interpolate = (a, b) => wave.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  return (
    <Animated.View
      renderToHardwareTextureAndroid={motion}
      pointerEvents="none"
      style={[
        style,
        motion && {
          transform: zoom
            ? [{ scale: interpolate(1, 1.035) }]
            : [{ translateY: interpolate(2, -4) }, { rotate: interpolate('-3deg', '3deg') }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Sparkles() {
  const enabled = useContext(Motion);
  const wave = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) return;
    const loop = Animated.loop(
      Animated.timing(wave, {
        toValue: 1,
        duration: 3500,
        isInteraction: false,
        easing: Easing.linear,
        useNativeDriver: driver,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled]);
  if (!enabled) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {[
        [39, 27, 13],
        [89, 72, 19],
        [57, 14, 14],
        [72, 80, 12],
        [93, 25, 12],
        [44, 89, 16],
      ].map(([x, y, size], i) => {
        const inputRange = [0, 0.1 + 0.1 * i, 0.36 + 0.1 * i, 1];
        const mix = (outputRange) => wave.interpolate({ inputRange, outputRange });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: x + '%',
              top: y + '%',
              opacity: mix([0, 0.2, 1, 0]),
              transform: [
                { translateY: mix([0, -3, -12, -24]) },
                { scale: mix([0.2, 0.6, 1.15, 0.15]) },
                { rotate: mix(['0deg', '14deg', '48deg', '90deg']) },
              ],
            }}
          >
            <Icon name="star-four-points" size={size} color="#FFE37A" />
          </Animated.View>
        );
      })}
    </View>
  );
}
export function Confetti() {
  const { C, s } = useTheme();
  const enabled = useContext(Motion);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) return;
    const run = Animated.timing(anim, {
      toValue: 1,
      duration: 1150,
      easing: Easing.out(Easing.quad),
      useNativeDriver: driver,
    });
    run.start();
    return () => run.stop();
  }, [enabled]);
  if (!enabled) return null;
  const step = (outputRange) => anim.interpolate({ inputRange: [0, 0.5, 1], outputRange });
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.center]}>
      {Array.from({ length: 20 }, (_, i) => {
        const x = Math.cos(i * 2.39) * (110 + i * 5),
          y = 70 + Math.sin(i * 2.39) * 64;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              backgroundColor: [C.yellow, '#38D9B7', '#A680FF', '#FF7F87'][i % 4],
              height: 12,
              width: 7,
              borderRadius: 2,
              opacity: step([1, 1, 0]),
              transform: [
                { translateX: step([0, x * 0.65, x]) },
                { translateY: step([0, -y, y * 0.7]) },
                { rotate: step(['0deg', '160deg', '370deg']) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
