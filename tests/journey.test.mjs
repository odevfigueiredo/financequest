import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessons, tracks, sources, lessonXP } from '../src/lessons.js';
import { dayKey, learn, nextLesson, progress, restore, money, simulate, register } from '../src/journey.js';
import { INVESTMENT_TYPES, INVESTMENT_GUIDE, ITEM_LIBRARY } from '../src/gameData.js';
import {
  analyzeOcrText,
  buildCsv,
  buildPortfolioAnalytics,
  getLevelState,
  getOwnedItems,
  getQuestStatuses,
  getHistorySummary,
  equipItem,
} from '../src/mobileGameLogic.js';
const form = { currency: 'BRL', input: '10,50', typeKey: 'cdb' };
const first = lessons[0],
  date = new Date(2026, 11, 31, 23);
test('16 situações com alternativa correta, justificativa, ação e leitura', () => {
  assert.equal(tracks.length, 3);
  assert.equal(new Set(lessons.map((l) => l.id)).size, 16);
  for (const l of lessons) {
    assert.equal(new Set(l.options).size, 3);
    assert.ok(l.options[l.correct] && l.story && l.reason && l.action);
    assert.equal(new URL(sources[l.source][1]).protocol, 'https:');
  }
});
test('uma tentativa errada e uma revisão não duplicam XP', () => {
  const start = restore();
  assert.equal(learn(start, first.id, -1), start);
  const state = learn(start, first.id, first.correct, date);
  assert.equal(learn(state, first.id, first.correct, date), state);
  assert.equal(progress(state, date).xp, lessonXP);
  assert.equal(state.inventory.length, 1);
  assert.equal(nextLesson(state), lessons[1]);
});
test('as lições bastam para completar a coleção e o curso', () => {
  let state = restore();
  for (const lesson of lessons) state = learn(state, lesson.id, lesson.correct, date);
  assert.equal(progress(state).xp, lessons.length * lessonXP);
  assert.equal(getOwnedItems(state.inventory).length, ITEM_LIBRARY.length);
  assert.equal(nextLesson(state), undefined);
  assert.equal(progress(state).level.level, 2);
});
test('sequência por dia local atravessa a virada do ano', () => {
  const a = learn(restore(), first.id, first.correct, date);
  const b = learn(a, first.id, first.correct, new Date(2027, 0, 1, 0, 20));
  assert.equal(dayKey(date), '2026-12-31');
  assert.equal(progress(b, new Date(2027, 0, 2)).streak, 2);
  assert.equal(progress(b, new Date(2027, 0, 3)).streak, 0);
});
test('migração conserva o histórico, remove ids desconhecidos e mantém nome e pontos', () => {
  const saved = register(restore(), form, date);
  const item = ITEM_LIBRARY[0].id;
  const state = restore(
    JSON.stringify({
      ...saved,
      player: { name: 'Léo' },
      inventory: [item, item, 'outro'],
      equipment: { head: item, hands: 'inexistente' },
    }),
  );
  assert.equal(state.player.name, 'Léo');
  assert.deepEqual(state.history, saved.history);
  assert.deepEqual(state.inventory, [item]);
  assert.equal(state.equipment.hands, null);
  assert.equal(state.equipment.head, item);
  assert.equal(equipItem(state, ITEM_LIBRARY[1].id), state);
  assert.equal(progress(state).xp, 10);
  assert.throws(() => restore('{'));
});
test('valores brasileiros, decimais e entradas inválidas', () => {
  for (const [input, result] of [
    ['R$ 2.000,50', 2000.5],
    ['1.000', 1000],
    ['12,5', 12.5],
    ['1.05', 1.05],
    ['0,00', 0],
  ])
    assert.equal(money(input), result);
  for (const value of [
    '',
    '--1',
    '-1,50',
    '-4',
    '10,001',
    '1e5',
    'R$ -2',
    '3.4,5',
    'Infinity',
    '10,00.00',
    'abc12',
  ])
    assert.equal(money(value), null);
});
test('taxa anual efetiva e pagamentos no fim de cada mês', () => {
  const result = simulate({ initial: '100', monthly: '0', months: '24', rate: '10' });
  assert.equal(result.total.toFixed(2), '121.00');
  assert.equal(result.interest.toFixed(2), '21.00');
  assert.equal(simulate({ initial: '0', monthly: '100', months: '1', rate: '15' }).total, 100);
  const zero = simulate({ initial: '10', monthly: '12,50', rate: '0', months: '12' });
  assert.equal(zero.total, 160);
  assert.equal(zero.interest, 0);
});
test('simulador rejeita prazo fracionado, taxa fora do intervalo e excesso de prazo', () => {
  for (const patch of [
    { months: '0' },
    { months: '601' },
    { months: '1.5' },
    { rate: '51' },
    { initial: '-1' },
  ])
    assert.equal(simulate({ initial: '1', monthly: '0', months: '1', rate: '6', ...patch }), null);
});
test('sem câmbio fixo ou saldo negativo e sem bônus por valor', () => {
  const state = restore();
  assert.equal(register(state, { ...form, currency: 'USD' }), null);
  assert.equal(register(state, { ...form, input: '-10' }), null);
  assert.equal(register(state, { ...form, currency: 'USD', rate: '5,20' }).history[0].amount, 54.6);
  const amounts = ['0,01', '200000'].map((input) => register(state, { ...form, input }).history[0]);
  assert.equal(amounts[0].xpGranted, amounts[1].xpGranted);
});
test('a sugestão reconhece tipo e moeda, sem guardar o texto', () => {
  assert.equal(analyzeOcrText('CDB R$ 5,5').amount, 5.5);
  assert.equal(analyzeOcrText('ETF USD 125.00').currency, 'USD');
  assert.equal(analyzeOcrText('CDB R$ 5,50').typeKey, 'cdb');
  assert.equal(analyzeOcrText('sem valor').amount, 0);
});
test('nove guias e séries de evolução consistentes', () => {
  assert.equal(Object.keys(INVESTMENT_TYPES).length, 9);
  let state = restore();
  for (const key of Object.keys(INVESTMENT_TYPES)) {
    assert.ok(INVESTMENT_GUIDE[key].risks.length && INVESTMENT_GUIDE[key].liquidity);
    state = register(state, { ...form, typeKey: key }, date);
  }
  const data = buildPortfolioAnalytics(state.history);
  assert.equal(data.totalAmount, 94.5);
  assert.equal(data.timeline.at(-1).cumulativeAmount, data.totalAmount);
  assert.equal(data.monthly.length, 1);
  assert.equal(data.types.length, 9);
  assert.equal(getQuestStatuses({ ...state, summary: getHistorySummary(state.history) })[0].completed, true);
  assert.equal(getLevelState(139).level, 1);
  assert.equal(getLevelState(140).level, 2);
  assert.equal(buildCsv(state.history).split('\n').length, 10);
});
