import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { catalog, makeProcessor, products, receiptsKey } from './support';
export default function useStore() {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState('loading'),
    [total, setTotal] = useState(0);
  const shop = useRef(null),
    busy = useRef(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let alive = true,
      api,
      subscription;
    const listeners = [];
    function publish(value, count) {
      if (!alive) return;
      busy.current = false;
      setStatus(value);
      if (count) setTotal(count);
    }
    const onError = (error) => publish(error?.code === 'user-cancelled' ? 'cancel' : 'error');
    async function connect() {
      try {
        const saved = JSON.parse((await AsyncStorage.getItem(receiptsKey)) || '{}');
        if (!alive) return;
        setTotal(Object.values(saved).reduce((n, r) => n + r.qty, 0));
        api = require('expo-iap');
        const receive = makeProcessor(AsyncStorage, api.finishTransaction, publish);
        listeners.push(api.purchaseUpdatedListener(receive), api.purchaseErrorListener(onError));
        if (!(await api.initConnection())) throw Error();
        if (!alive) return;
        shop.current = api;
        async function recover() {
          try {
            const purchases = await api.getAvailablePurchases();
            for (const p of purchases) if (alive) await receive(p);
          } catch {
            publish('retry');
          }
        }
        subscription = AppState.addEventListener('change', (s) => {
          if (s === 'active') recover();
        });
        await recover();
        const list = catalog(await api.fetchProducts({ skus: products, type: 'in-app' }));
        if (!alive) return;
        setItems(list);
        setStatus((prev) => (prev === 'loading' ? (list.length ? 'ready' : 'unavailable') : prev));
      } catch {
        if (alive) setStatus((s) => (s === 'loading' ? 'unavailable' : s));
      }
    }
    connect();
    return () => {
      alive = false;
      shop.current = null;
      subscription?.remove();
      listeners.forEach((s) => s.remove());
      api?.endConnection?.().catch(() => {});
    };
  }, [attempt]);
  async function buy(id) {
    if (!shop.current || busy.current || !items.some((p) => p.id === id)) return;
    busy.current = true;
    setStatus('busy');
    try {
      await shop.current.requestPurchase({ type: 'in-app', request: { google: { skus: [id] } } });
    } catch (error) {
      busy.current = false;
      setStatus(error?.code === 'user-cancelled' ? 'cancel' : 'error');
    }
  }
  return {
    items,
    status,
    total,
    buy,
    refresh: () => {
      busy.current = false;
      setStatus('loading');
      setItems([]);
      retry((n) => n + 1);
    },
  };
}
