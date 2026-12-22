import { chromium } from 'playwright';
import { createServer } from 'node:http';
import path from 'node:path';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { lessons } from '../src/lessons.js';
import { storageKey } from '../src/journey.js';

const shots = process.argv.includes('--screenshots');
const root = path.resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  try {
    if (!file.startsWith(root + path.sep)) throw Error();
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ executablePath: process.env.FQ_CHROME });
const errors = [];
const folder = shots ? 'screenshots/mobile' : 'test-results';
await mkdir(folder, { recursive: true });
const url = 'http://127.0.0.1:' + server.address().port;
try {
  for (const [width, height] of [
    [390, 844],
    [320, 640],
    [1280, 860],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: 'reduce',
      deviceScaleFactor: shots && width === 390 ? 3 : 1,
      locale: 'pt-BR',
    });
    page.setDefaultTimeout(12000);
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    const id = (k) => page.getByTestId(k),
      tap = (k) => id(k).click(),
      text = (t) => page.getByText(t, { exact: true }).first();
    async function capture(name) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(320);
      if (!shots || width === 390)
        await page.screenshot({ path: folder + '/' + (shots ? '' : width + '-') + name + '.png' });
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('[role="button"],input,[role="tab"]')]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.x < -2 || box.right > innerWidth + 2;
          })
          .map((e) => e.innerText),
      );
      assert.deepEqual(overflow, []);
    }
    await page.goto(url);
    await id('start').waitFor();
    await capture('02-inicio');
    await tap('start');
    await capture('04-licao');
    await tap('answer-0');
    await text('Quase! Vamos rever?').waitFor();
    await tap('advance');
    await tap('answer-1');
    await text('Acertou! +30 XP').waitFor();
    await tap('advance');
    await text(lessons[1].title).waitFor();
    await tap('nav-learn');
    await text('1 de 16 lições').waitFor();
    await capture('03-aprender');
    await tap('nav-practice');
    await tap('sim');
    await id('sim-rate').fill('0');
    assert.match(await id('total').innerText(), /1\.300,00/);
    await id('sim-rate').fill('6');
    await text('Juros compostos').click();
    await capture('01-simulador');
    await tap('back');
    await tap('wallet');
    await tap('record');
    await id('amount').fill('-10');
    await tap('save-record');
    await page.getByText(/Use um valor positivo/).waitFor();
    await id('amount').fill('150,40');
    await tap('save-record');
    await text('Carteira de treino').waitFor();
    const [file] = await Promise.all([page.waitForEvent('download'), tap('csv')]);
    assert.match(await readFile(await file.path(), 'utf8'), /150.4/);
    await tap('nav-collection');
    await capture('05-itens');
    await tap('nav-profile');
    await capture('06-perfil');
    await tap('settings');
    await id('nickname').fill('Luana');
    await tap('save-name');
    await tap('support');
    await page.getByText(/As compras ficam/).waitFor();
    await capture('07-apoio');
    await page.reload();
    await tap('nav-profile');
    await text('Luana').waitFor();
    await tap('nav-learn');
    await text('1 de 16 lições').waitFor();
    if (width === 390) {
      await tap('nav-home');
      await tap('start');
      for (const l of lessons.slice(1)) {
        await text(l.title).waitFor();
        await tap('answer-' + l.correct);
        await tap('advance');
      }
      await text('Tudo concluído!').waitFor();
      await tap('settings');
      await text('Reiniciar progresso').click();
      await text('Sim, apagar progresso').click();
      await text('Começar').waitFor();
      await page.evaluate(
        (k) =>
          localStorage.setItem(
            k,
            JSON.stringify({
              player: { name: 'Bia' },
              meta: { characterCreated: true },
              inventory: ['elmo-reserva-inicial'],
            }),
          ),
        storageKey,
      );
      await page.reload();
      await tap('nav-profile');
      await text('Bia').waitFor();
    }
    console.log('OK', width, height);
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
