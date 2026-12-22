// adb -s SERIAL shell dumpsys gfxinfo br.com.figueiredomotion.financequest framestats | node scripts/frame-report.mjs
import { readFileSync } from 'node:fs';
const dump = readFileSync(0, 'utf8').replaceAll('\r', '');
const block = dump.split('---PROFILEDATA---').find((v) => v.includes('IntendedVsync'));
if (!block) throw Error('Sem quadros. Abra a tela inicial e aguarde a animação.');
const [header, ...rows] = block.trim().split('\n');
const columns = header.split(',');
const values = rows
  .map((row) => row.split(',').map(Number))
  .filter((row) => row[0] === 0 && row[columns.indexOf('FrameCompleted')] > 0);
const stamps = values.map((row) => row[columns.indexOf('IntendedVsync')]);
if (stamps.length < 10) throw Error('Poucos quadros medidos.');
const delta = (stamps.at(-1) - stamps[0]) / 1e9;
const intervals = stamps
  .slice(1)
  .map((stamp, i) => (stamp - stamps[i]) / 1e6)
  .sort((a, b) => a - b);
const percentile = (p) => intervals[Math.floor((intervals.length - 1) * p)].toFixed(2);
console.log(
  JSON.stringify({
    frames: stamps.length,
    seconds: +delta.toFixed(3),
    fps: +((stamps.length - 1) / delta).toFixed(2),
    intervalMedianMs: +percentile(0.5),
    intervalP95Ms: +percentile(0.95),
    over25ms: intervals.filter((i) => i > 25).length,
  }),
);
