import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { products } from '../src/support.js';
import { rewards } from '../src/investments.js';
import { tracks } from '../src/lessons.js';

const file = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const { expo } = JSON.parse(file('app.json'));
test('versão, pacote e textos da ficha de publicação correspondem ao app', () => {
  assert.equal(expo.version, JSON.parse(file('package.json')).version);
  assert.ok(file('src/Account.js').includes('FinanceQuest ' + expo.version + ' • Figueiredo Motion'));
  assert.equal(expo.android.package, 'br.com.figueiredomotion.financequest');
  assert.ok(file('src/support.js').includes(expo.android.package));
  assert.equal(expo.android.allowBackup, false);
  const texts = [
    ['title', 30],
    ['short_description', 80],
    ['full_description', 4000],
    ['changelogs/' + expo.android.versionCode, 500],
  ];
  for (const [name, max] of texts) {
    const content = file('play/pt-BR/' + name + '.txt').trim();
    assert.ok(content.length > 0 && content.length <= max, name);
  }
  assert.equal(file('play/pt-BR/title.txt').trim(), expo.name);
  const inventory = file('play/produtos.csv');
  for (const id of products) assert.ok(inventory.includes(id));
});
test('imagens PNG da ficha, ícones, trilhas e troféus têm os tamanhos esperados', () => {
  function size(path) {
    const data = readFileSync(new URL('../' + path, import.meta.url));
    assert.equal(data.subarray(1, 4).toString(), 'PNG', path);
    return [data.readUInt32BE(16), data.readUInt32BE(20)];
  }
  assert.deepEqual(size('play/icon.png'), [512, 512]);
  assert.deepEqual(size('play/destaque.png'), [1024, 500]);
  assert.deepEqual(size(expo.android.adaptiveIcon.monochromeImage), [1024, 1024]);
  assert.equal(new Set(tracks.map((t) => t.image)).size, tracks.length);
  for (const { image } of [...rewards, { image: 'journal' }])
    assert.deepEqual(size('assets/' + image + '.png'), [240, 240]);
  for (let i = 1; i <= 8; i++)
    assert.deepEqual(size('play/pt-BR/images/phoneScreenshots/' + i + '.png'), [1080, 1920]);
});
