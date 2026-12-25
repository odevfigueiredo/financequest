import { dayKey, money, normalizeSearch } from './inputs.js';

export const categories = {
  Tesouro: 'marcacao',
  CDB: 'cdb-prazo',
  'LCI e LCA': 'emissor',
  Poupança: 'acesso',
  Fundo: 'taxas',
  ETF: 'indice',
  Ação: 'socio',
  FII: 'vacancia',
  BDR: 'cambio',
  Previdência: 'planos',
  Cripto: 'fraude',
  Outro: 'tese',
};
export const goals = ['Reserva', 'Compra futura', 'Estudos', 'Renda', 'Aposentadoria', 'Outro'];
export const rewards = [
  { image: 'seed', name: 'Moeda da semente', rarity: 'comum', xp: 20 },
  { image: 'compass', name: 'Bússola dos planos', rarity: 'raro', xp: 60 },
  { image: 'ledger', name: 'Livro da estratégia', rarity: 'epico', xp: 120 },
  { image: 'aegis', name: 'Escudo da prudência', rarity: 'lendario', xp: 200 },
  { image: 'crown', name: 'Coroa do tempo', rarity: 'magnata', xp: 300 },
];
export const toBR = (date) => date.split('-').reverse().join('/');
export const maskDate = (value) =>
  value
    .replace(/\D/g, '')
    .slice(0, 8)
    .replace(/^(\d{2})(\d)/, '$1/$2')
    .replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2');
const validDate = (value) => {
  if (!/^(?:19|20)\d{2}-\d\d-\d\d$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0, 10) === value;
};
const textOk = (s, n) => typeof s === 'string' && s.trim().length > 0 && s.length <= n;
const validType = (t) => typeof t === 'string' && Object.prototype.hasOwnProperty.call(categories, t);
const recentFirst = (a, b) => b.date.localeCompare(a.date);
export function restoreInvestments(rows) {
  const ids = new Set();
  return Array.isArray(rows)
    ? rows
        .filter((r) => {
          if (
            !r ||
            !textOk(r.id, 80) ||
            ids.has(r.id) ||
            !validDate(r.date) ||
            !validType(r.category) ||
            !goals.includes(r.goal) ||
            !textOk(r.asset, 60) ||
            !textOk(r.place, 50) ||
            !textOk(r.why, 240) ||
            !Number.isSafeInteger(r.cents) ||
            r.cents < 1 ||
            r.cents > 99999999999
          )
            return false;
          ids.add(r.id);
          return true;
        })
        .sort(recentFirst)
    : [];
}
export function draftFor(entry, repeat = false, now = new Date()) {
  return {
    asset: entry?.asset ?? '',
    category: entry?.category ?? '',
    place: entry?.place ?? '',
    goal: entry?.goal ?? '',
    why: entry?.why ?? '',
    date: toBR(!repeat && entry ? entry.date : dayKey(now)),
    input: entry && !repeat ? (entry.cents / 100).toFixed(2).replace('.', ',') : '',
  };
}
export function saveInvestment(rows, draft, id, now = new Date()) {
  const { category, goal } = draft;
  const asset = draft.asset.trim(),
    place = draft.place.trim(),
    why = draft.why.trim();
  const date = draft.date.split('/').reverse().join('-');
  const amount = money(draft.input);
  if (!textOk(asset, 60)) return { error: 'Informe o nome do investimento.' };
  if (!validType(category)) return { error: 'Escolha o tipo de investimento.' };
  if (!amount) return { error: 'Digite um valor positivo em reais, como 50,25.' };
  if (!textOk(place, 50)) return { error: 'Dê um apelido ao banco ou à corretora.' };
  if (!validDate(date) || date > dayKey(now))
    return { error: 'Use uma data válida até hoje no formato DD/MM/AAAA.' };
  if (!goals.includes(goal) || !textOk(why, 240))
    return { error: 'Escolha o objetivo e conte o motivo da decisão.' };
  if (id && !rows.some((r) => r.id === id)) return { error: 'Registro não encontrado.' };
  const cents = Math.round(amount * 100);
  let key = id;
  if (!id) {
    let suffix = rows.length;
    do {
      key = 'aporte-' + now.getTime() + '-' + suffix++;
    } while (rows.some((r) => r.id === key));
  }
  const entry = { id: key, category, asset, place, goal, why, date, cents };
  const updated = id ? rows.map((r) => (r.id === id ? entry : r)) : [entry, ...rows];
  return { rows: updated.sort(recentFirst), entry };
}
export const removeInvestment = (rows, id) => rows.filter((r) => r.id !== id);
export function journalProgress(rows = []) {
  const days = new Set(rows.map((r) => r.date)).size;
  const xp = days * 20;
  const unlocked = rewards.filter((r) => r.xp <= xp);
  return { days, xp, unlocked, next: rewards[unlocked.length] };
}
export function searchEntries(rows, query, goal) {
  const term = normalizeSearch(query.trim());
  return rows.filter(
    (r) =>
      (!goal || r.goal === goal) &&
      normalizeSearch([r.asset, r.category, r.place, r.goal, r.why, toBR(r.date)].join(' ')).includes(term),
  );
}
export function summarize(rows, by = 'category') {
  const totals = new Map();
  let total = 0;
  for (const row of rows) {
    total += row.cents;
    totals.set(row[by], (totals.get(row[by]) ?? 0) + row.cents);
  }
  const groups = Array.from(totals, ([name, cents]) => ({ name, cents, share: cents / total })).sort(
    (a, b) => b.cents - a.cents,
  );
  return { total, groups };
}
// Each suggestion explains the triggering observation and opens a sourced lesson.
export function recommendations(rows) {
  const tips = [];
  if (!rows.length)
    return [
      {
        id: 'tese',
        reason: 'Antes de começar, pense em qual objetivo motivou a escolha e quando você vai usar o dinheiro.',
      },
    ];
  const reserve = rows.find((r) => r.goal === 'Reserva');
  if (reserve)
    tips.push({
      id: 'acesso',
      reason:
        'Há um registro para reserva. Confira os horários de resgate e quanto tempo leva até o dinheiro estar disponível.',
    });
  const latest = rows[0];
  tips.push({
    id: categories[latest.category],
    reason:
      'Seu registro mais recente é de ' +
      latest.category +
      '. Revise como esse tipo de decisão pode afetar sua meta.',
  });
  const top = summarize(rows).groups[0];
  if (rows.length > 1 && top.share > 0.5)
    tips.push({
      id: 'diversificar',
      reason:
        'Mais da metade do valor registrado está em ' +
        top.name +
        '. Investigue se os ativos têm emissores ou riscos em comum. Uma categoria pode conter investimentos bem diferentes.',
    });
  if (rows.some((r) => r.goal === 'Aposentadoria'))
    tips.push({
      id: 'poder-compra',
      reason: 'Para a aposentadoria, estime o que a quantia futura compraria com os preços de hoje.',
    });
  if (rows.length > 1)
    tips.push({
      id: 'revisao',
      reason: 'Releia seus motivos em datas diferentes. Veja se a meta ou o prazo mudou.',
    });
  return tips.filter((t, i) => tips.findIndex((s) => s.id === t.id) === i).slice(0, 3);
}
const cell = (value) => {
  const str = String(value).replace(/[\r\n\t]/g, ' ');
  return '"' + (/^\s*[=+\-@]/.test(str) ? "'" : '') + str.replace(/"/g, '""') + '"';
};
export function journalCsv(rows) {
  return [
    'Data;Investimento;Tipo;Aporte (BRL);Instituição;Objetivo;Motivo',
    ...rows.map((r) =>
      [toBR(r.date), r.asset, r.category, (r.cents / 100).toFixed(2).replace('.', ','), r.place, r.goal, r.why]
        .map(cell)
        .join(';'),
    ),
  ].join('\r\n');
}
