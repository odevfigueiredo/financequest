import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalog, matchAmount, makeProcessor, products } from '../src/support.js';
const purchase = {
  productId: products[0],
  purchaseToken: 'sample-only',
  storeId: 'play',
  id: 'sample-order',
  purchaseState: 'purchased',
  quantity: 3,
};
function setup(fail = false) {
  const events = [];
  let raw,
    attempts = 0;
  const receive = makeProcessor(
    {
      getItem: async () => raw,
      setItem: async (k, v) => {
        raw = v;
      },
    },
    async (p) => {
      attempts++;
      assert.equal(p.isConsumable, true);
      if (fail && attempts === 1) throw Error();
    },
    (...e) => events.push(e),
  );
  return { events, receive, count: () => attempts, raw: () => raw };
}
test('somente produtos válidos do catálogo em reais e preços fornecidos pela loja', () => {
  const standard = { id: products[0], type: 'in-app', price: 1, displayPrice: 'R$ 1', currency: 'BRL' };
  const list = catalog([
    standard,
    { ...standard, id: products[1], price: 5, displayPrice: 'R$ 5' },
    { ...standard, price: 0 },
    { ...standard, productStatusAndroid: 'no-offers-available' },
    { ...standard, currency: 'USD' },
    { ...standard, id: 'unknown' },
  ]);
  assert.equal(list.length, 2);
  assert.equal(matchAmount(list, 5).count, 1);
  assert.equal(matchAmount(list, 15).count, 3);
  assert.equal(matchAmount(list, 7).count, 7);
  for (const v of [0, null, 1.5, 501]) assert.equal(matchAmount(list, v), null);
});
test('cancelada, pendente, desconhecida ou de outra loja nunca é consumida', async () => {
  const s = setup();
  for (const change of [
    { purchaseState: 'pending' },
    { purchaseState: 'cancelled' },
    { productId: 'other' },
    { storeId: 'other' },
    { purchaseToken: null },
    { quantity: 0 },
    { packageNameAndroid: 'example.app' },
  ])
    await s.receive({ ...purchase, ...change });
  assert.equal(s.raw(), undefined);
  assert.equal(s.events[0][0], 'pending');
  assert.equal(s.count(), 0);
});
test('notificações concorrentes e repetidas entregam uma única vez e somam as unidades', async () => {
  const s = setup();
  await Promise.all([
    s.receive(purchase),
    s.receive(purchase),
    s.receive({ ...purchase, id: 'second', quantity: 2 }),
  ]);
  assert.deepEqual(s.events, [
    ['success', 3],
    ['success', 5],
  ]);
  assert.equal(s.count(), 2);
  assert.doesNotMatch(s.raw(), /sample-only/);
});
test('interrupção no consumo permite retomar sem duplicar a entrega', async () => {
  const s = setup(true);
  await s.receive(purchase);
  await s.receive(purchase);
  assert.deepEqual(s.events, [['retry'], ['success', 3]]);
  assert.equal(s.count(), 2);
});
