export const products = ['capi_apoio_1', 'capi_apoio_5', 'capi_apoio_10', 'capi_apoio_20', 'capi_apoio_50'];
export const receiptsKey = 'finance-quest-support-v1';
export function catalog(items) {
  return (items ?? [])
    .filter(
      (p) =>
        products.includes(p.id) &&
        p.type === 'in-app' &&
        p.displayPrice &&
        p.price > 0 &&
        p.currency === 'BRL' &&
        (!p.productStatusAndroid || p.productStatusAndroid.toLowerCase() === 'ok'),
    )
    .sort((a, b) => a.price - b.price);
}
export function matchAmount(list, amount) {
  if (!amount) return null;
  for (const offer of [...list].reverse()) {
    const count = Math.round(amount * 100) / Math.round(offer.price * 100);
    if (Number.isSafeInteger(count) && count >= 1 && count <= 99) return { offer, count };
  }
  return null;
}
// Serialize simultaneous foreground queries and Play callbacks, including re-deliveries after an interruption.
export function makeProcessor(store, finish, notify) {
  let queue = Promise.resolve();
  async function handle(p) {
    if (!products.includes(p?.productId)) return;
    if (
      p.storeId !== 'play' ||
      (p.packageNameAndroid && p.packageNameAndroid !== 'br.com.figueiredomotion.financequest')
    ) {
      notify('error');
      return;
    }
    if (p.purchaseState === 'pending') {
      notify('pending');
      return;
    }
    if (
      p.purchaseState !== 'purchased' ||
      !p.purchaseToken ||
      !p.id ||
      !Number.isSafeInteger(p.quantity) ||
      p.quantity < 1
    ) {
      notify('error');
      return;
    }
    const receipts = JSON.parse((await store.getItem(receiptsKey)) || '{}');
    if (Object.prototype.hasOwnProperty.call(receipts, p.id) && receipts[p.id].finished) return;
    if (!Object.prototype.hasOwnProperty.call(receipts, p.id)) {
      receipts[p.id] = { qty: p.quantity, finished: false };
      await store.setItem(receiptsKey, JSON.stringify(receipts));
    }
    await finish({ purchase: p, isConsumable: true });
    receipts[p.id].finished = true;
    await store.setItem(receiptsKey, JSON.stringify(receipts));
    notify(
      'success',
      Object.values(receipts).reduce((n, r) => n + r.qty, 0),
    );
  }
  return (p) => {
    queue = queue.then(() => handle(p)).catch(() => notify('retry'));
    return queue;
  };
}
