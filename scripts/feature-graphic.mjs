import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  const image = await readFile('assets/jornada.jpg', 'base64');
  const font = await readFile('node_modules/@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf', 'base64');
  await page.setContent(`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><style>
 @font-face{font-family:Nunito;src:url(data:font/ttf;base64,${font})}
 body{margin:0;background:linear-gradient(90deg,#310A6CBD 0%,#4410803D 37%,transparent 59%),url(data:image/jpeg;base64,${image}) center/cover;height:100vh;color:white;display:flex;align-items:center}
 h1{margin:0 0 0 86px;font:96px/.92 Nunito;letter-spacing:-5px;text-shadow:0 7px 0 #2D0B67}
 span{display:block;color:#FFDD45}</style><h1>Finance<span>Quest</span></h1></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'play/destaque.png' });
} finally {
  await browser.close();
}
