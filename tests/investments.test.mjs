import test from 'node:test';
import assert from 'node:assert/strict';
import { restore, register, progress } from '../src/journey.js';
import { lessons } from '../src/lessons.js';
import { RARITY_META } from '../src/gameData.js';
import {
  categories,
  goals,
  toBR,
  maskDate,
  draftFor,
  saveInvestment,
  removeInvestment,
  restoreInvestments,
  journalProgress,
  recommendations,
  searchEntries,
  summarize,
  journalCsv,
  rewards,
} from '../src/investments.js';

const now = new Date(2025, 2, 1, 12);
const sample = {
  asset: 'CDB diário',
  category: 'CDB',
  place: 'Banco Sol',
  goal: 'Reserva',
  why: 'Liquidez diária',
  date: '29/02/2024',
  input: '1.000,03',
};
function add(rows = [], patch = {}, id) {
  return saveInvestment(rows, { ...sample, ...patch }, id, now);
}
test('o diário guarda centavos, recebe datas locais e repete sem reutilizar o valor', () => {
  const { entry } = add();
  assert.equal(entry.cents, 100003);
  assert.deepEqual(draftFor(entry), { ...sample, input: '1000,03' });
  assert.deepEqual(draftFor(entry, true, now), { ...sample, input: '', date: '01/03/2025' });
  assert.equal(maskDate('29022024'), toBR(entry.date));
  assert.equal(maskDate('29/02/2024'), sample.date);
  assert.equal(add([], { input: '0,29' }).entry.cents, 29);
});
test('rejeita datas impossíveis ou futuras, valor inválido, dados em branco e categoria desconhecida', () => {
  for (const date of ['29/02/2025', '02/03/2025', '01/13/2024', '00/12/2023', '31/11/2023', '31/1/2024']) {
    assert.ok(add([], { date }).error, date);
  }
  for (const input of ['0', '-20', '1e3', '3,141', '1000000000']) assert.ok(add([], { input }).error);
  for (const key of Object.keys(sample)) assert.ok(add([], { [key]: '  ' }).error);
  assert.ok(add([], { category: 'constructor' }).error);
  assert.ok(add([], { goal: 'Indefinido' }).error);
  assert.ok(add([], {}, 'inexistente').error);
});
test('editar e remover atualiza totais, ordenação e XP sem duplicar', () => {
  const first = add();
  const second = add(first.rows, { date: '01/03/2025', input: '0,01', goal: 'Renda' });
  assert.equal(second.rows[0].date, '2025-03-01');
  assert.equal(journalProgress(second.rows).xp, 40);
  assert.equal(summarize(second.rows).total, 100004);
  const edited = add(second.rows, { input: '50,50' }, second.entry.id);
  assert.equal(edited.entry.id, second.entry.id);
  assert.equal(edited.rows.length, 2);
  assert.equal(journalProgress(edited.rows).xp, 20);
  assert.equal(summarize(edited.rows, 'goal').groups[0].cents, 105053);
  const after = removeInvestment(edited.rows, first.entry.id);
  assert.equal(journalProgress(after).xp, 20);
  assert.equal(journalProgress(removeInvestment(after, edited.entry.id)).xp, 0);
  assert.equal(second.rows[0].cents, 1);
});
test('a coleção vai de Comum até Magnata sem depender do tamanho do aporte', () => {
  for (const input of ['0,01', '999.999.999,99']) {
    let rows = [];
    for (let day = 1; day <= 15; day++) {
      const patch = { input, date: String(day).padStart(2, '0') + '/01/2024' };
      rows = add(rows, patch).rows;
      rows = add(rows, patch).rows;
      const p = journalProgress(rows);
      assert.equal(p.xp, day * 20);
      assert.equal(p.unlocked.length, [1, 3, 6, 10, 15].filter((n) => n <= day).length);
    }
    assert.equal(journalProgress(rows).next, undefined);
    assert.equal(new Set(rows.map((r) => r.id)).size, 30);
  }
  assert.deepEqual(
    rewards.map((r) => RARITY_META[r.rarity].label),
    ['Comum', 'Raro', 'Épico', 'Lendário', 'Magnata'],
  );
});
test('migração mantém treino, diário, privacidade e temas em espaços distintos', () => {
  const previous = register(restore(), { input: '50', currency: 'BRL', typeKey: 'cdb' }, now);
  const rows = add().rows;
  for (const theme of ['dark', 'amoled', 'light']) {
    const state = restore(JSON.stringify({ ...previous, theme, hideAmounts: true, investments: rows }));
    assert.equal(state.theme, theme);
    assert.equal(state.hideAmounts, true);
    assert.equal(progress(state).xp, 30);
    assert.equal(state.history[0].amount, 50);
    assert.deepEqual(state.investments, rows);
  }
  assert.deepEqual(restore(JSON.stringify(previous)).investments, []);
  assert.deepEqual(
    restoreInvestments([undefined, null, rows[0], rows[0], { ...rows[0], id: 'x', cents: 1.1 }]),
    rows,
  );
  assert.equal(restore('{"theme":"invalid"}').theme, 'light');
});
test('cada recomendação leva a uma aula existente e leva em conta o objetivo', () => {
  const ids = new Set(lessons.map((l) => l.id));
  assert.ok(ids.has(recommendations([])[0].id));
  for (const category of Object.keys(categories))
    for (const goal of goals) {
      const { rows } = add([], { category, goal });
      const tips = recommendations(rows);
      assert.ok(tips.length && tips.every((t) => ids.has(t.id) && t.reason));
      assert.ok(tips.some((t) => t.id === categories[category]));
      if (goal === 'Reserva') assert.equal(tips[0].id, 'acesso');
    }
  assert.ok(recommendations(add(add().rows).rows).some((t) => t.id === 'diversificar'));
});
test('busca combina objetivo, acentos, data e motivo. CSV preserva os campos sem ativar fórmulas', () => {
  const rows = add(add().rows, {
    asset: '=1+1',
    place: '"Teste";@',
    why: '  +texto\nnota',
    goal: 'Renda',
  }).rows;
  assert.equal(searchEntries(rows, 'diari', 'Reserva').length, 1);
  assert.equal(searchEntries(rows, 'liquidez', 'Renda').length, 0);
  assert.equal(searchEntries(rows, '29/02').length, 2);
  const csv = journalCsv(rows);
  assert.equal(csv.split('\r\n').length, 3);
  assert.ok(csv.includes('"\'+texto nota"'));
  assert.ok(csv.includes('"\'=1+1"'));
  assert.ok(csv.includes('"""Teste"";@"'));
});
test('editar um exemplo de treino conserva data, ID, inventário e XP', () => {
  const state = register(restore(), { input: '100', currency: 'BRL', typeKey: 'cdb' }, now);
  const entry = state.history[0];
  const changed = register(
    state,
    { input: '2,30', rate: '5,50', currency: 'USD', typeKey: 'etf' },
    new Date(2025, 3, 1),
    entry.id,
  );
  assert.equal(changed.history.length, 1);
  assert.equal(changed.history[0].id, entry.id);
  assert.equal(changed.history[0].createdAt, entry.createdAt);
  assert.equal(changed.history[0].amount, 12.65);
  assert.deepEqual(changed.inventory, state.inventory);
  assert.equal(progress(changed).xp, progress(state).xp);
});
