import { lessons, lessonXP, tracks } from './lessons.js';
import { INVESTMENT_TYPES, ITEM_LIBRARY } from './gameData.js';
import {
  createInitialGameState,
  analyzeInvestmentPayload,
  shortHash,
  getHistorySummary,
  getLevelState,
  autoEquipBestDrops,
  rollItemDrops,
} from './mobileGameLogic.js';

export const storageKey = 'finance-quest-state-v4';
export const dayKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
export function restore(raw) {
  const state = createInitialGameState(raw ? JSON.parse(raw) : {});
  const completed = {};
  for (const { id } of lessons)
    if (typeof state.completed?.[id] === 'string') completed[id] = state.completed[id];
  return {
    ...state,
    completed,
    activity: [
      ...new Set(
        Array.isArray(state.activity) ? state.activity.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)) : [],
      ),
    ],
    player: { ...state.player, name: typeof state.player.name === 'string' ? state.player.name : '' },
    meta: { ...state.meta, characterCreated: true },
    history: state.history.filter(
      (e) =>
        Object.prototype.hasOwnProperty.call(INVESTMENT_TYPES, e.typeKey) &&
        e.amount > 0 &&
        Number.isFinite(+e.amount) &&
        Number.isFinite(Date.parse(e.createdAt)),
    ),
  };
}
export const nextLesson = (state, list = lessons) => list.find((l) => !state.completed[l.id]);
export const getTrack = (lesson) => tracks.find((t) => t.lessons.includes(lesson));
export function learn(state, id, choice, now = new Date()) {
  const lesson = lessons.find((l) => l.id === id);
  if (!lesson || choice !== lesson.correct) return state;
  const today = dayKey(now);
  const active = state.activity.includes(today) ? state : { ...state, activity: [...state.activity, today] };
  if (state.completed[id]) return active;
  const count = Object.keys(state.completed).length;
  const earned = ITEM_LIBRARY[count];
  const result = { ...active, completed: { ...state.completed, [id]: today } };
  if (!earned || state.inventory.includes(earned.id)) return result;
  return autoEquipBestDrops({ ...result, inventory: [...state.inventory, earned.id] }, [earned]);
}
export function progress(state, now = new Date()) {
  const count = Object.keys(state.completed).length;
  const summary = getHistorySummary(state.history);
  const xp = summary.totalXp + count * lessonXP;
  const days = new Set(state.activity);
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { count, summary, xp, streak, level: getLevelState(xp) };
}
// Accept Brazilian grouping or an ungrouped decimal value. Reject signs, stray text and ambiguous decimals.
export function money(text) {
  const value = String(text ?? '')
    .trim()
    .replace(/^R\$\s*/, '');
  if (!/^(?:\d{1,9}(?:[,.]\d{1,2})?|\d{1,3}(?:\.\d{3}){1,2}(?:,\d{1,2})?)$/.test(value)) return null;
  return Number((/\.\d{3}/.test(value) ? value.replace(/\./g, '') : value).replace(',', '.'));
}
export function simulate({ initial, monthly, rate, months }) {
  const capital = money(initial),
    payment = money(monthly),
    annual = money(rate),
    n = Number(months);
  if (
    [capital, payment, annual].includes(null) ||
    annual > 50 ||
    !/^\d{1,3}$/.test(months) ||
    n < 1 ||
    n > 600 ||
    capital + payment === 0
  )
    return null;
  const factor = (1 + annual / 100) ** (1 / 12);
  let total = capital;
  const points = [total];
  for (let i = 1; i <= n; i++) {
    total = total * factor + payment;
    if (i % Math.ceil(n / 12) === 0 || i === n) points.push(total);
  }
  const paid = capital + n * payment;
  return { paid, total, interest: Math.max(0, total - paid), points };
}
export function register(state, { input, currency, rate, typeKey }, now = new Date()) {
  const amount = money(input),
    exchange = currency === 'USD' ? money(rate) : 1;
  if (
    !amount ||
    !exchange ||
    amount * exchange > 999999999 ||
    amount * exchange < 0.01 ||
    !Object.prototype.hasOwnProperty.call(INVESTMENT_TYPES, typeKey)
  )
    return null;
  const analysis = analyzeInvestmentPayload({
    manualAmount: amount.toFixed(2),
    typeKey,
    currency,
    equipment: state.equipment,
    exchangeRates: { usdBrl: exchange },
    now,
  });
  const hash = shortHash([typeKey, amount, now.getTime(), state.history.length].join('-'));
  // Progress rewards participation. The size of a fictitious deposit never improves the reward.
  const roll = rollItemDrops({
    typeKey,
    amount: 1000,
    inventory: state.inventory,
    equipment: state.equipment,
    seed: hash,
  });
  const entry = {
    ...analysis,
    id: 'registro-' + hash,
    hash,
    xpGranted: Math.round(10 * analysis.xpMultiplier),
    powerGranted: 8,
    droppedItems: roll.drops.map(({ id, name }) => ({ id, name })),
  };
  return autoEquipBestDrops(
    {
      ...state,
      history: [entry, ...state.history],
      inventory: [...new Set([...state.inventory, ...roll.drops.map((i) => i.id)])],
    },
    roll.drops,
  );
}
