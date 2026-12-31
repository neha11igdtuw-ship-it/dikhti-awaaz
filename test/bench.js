// Delivery rate in the simulated hall. Work is shared across processes; each trial has its own seed.
// node test/bench.js [trials]
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { pack, unpack } from '../app/message.js';
import { encode, Receiver } from '../app/modem.js';
import { hall, rng } from '../app/hall.js';

const TRIALS = Number(process.argv[2]) || 200, RATE = 16000;
const cells = [];
const OPTS = JSON.parse(process.env.OPTS ?? '{}'), OFFSET = Number(process.env.OFFSET ?? 0); // for tuning on other seeds
for (const hop of process.env.NOHOP ? [false] : [true]) for (const [rt60, drr] of [[1, 0], [2, -3], [3, -6]]) for (const snr of [10, 5, 0, -5, -10]) cells.push({ hop, rt60, drr, snr });

function trial(cell, seed) {
  const r = rng((seed + OFFSET) * 7919 + 17);
  const msg = { type: 'PLATFORM', number: (r() * 99999) | 0, platform: 1 + ((r() * 16) | 0), from: 1 + ((r() * 16) | 0), delay: 0, minute: (r() * 1440) | 0 };
  let ok = 0, wrong = 0;
  const rx = new Receiver(RATE, (f) => { JSON.stringify(unpack(f.payload)) === JSON.stringify(msg) ? ok = 1 : wrong++; }, { ...OPTS, hop: cell.hop });
  rx.push(hall(encode(pack(msg), RATE, { hop: cell.hop }), RATE, { ...cell, r }));
  rx.push(new Float32Array(RATE));
  return [ok, wrong];
}
if (process.send) {
  process.on('message', ({ c, from, to }) => {
    let ok = 0, wrong = 0;
    for (let s = from; s < to; s++) { const [a, b] = trial(cells[c], s); ok += a; wrong += b; }
    process.send({ c, ok, wrong });
  });
} else {
  const jobs = cells.flatMap((_, c) => Array.from({ length: Math.ceil(TRIALS / 25) }, (_, k) => ({ c, from: k * 25, to: Math.min(TRIALS, (k + 1) * 25) })));
  const res = cells.map(() => ({ ok: 0, wrong: 0 })); let left = jobs.length;
  const n = Math.max(1, (Number(process.env.WORKERS) || availableParallelism() - 2));
  for (let i = 0; i < n; i++) {
    const w = fork(new URL(import.meta.url), [String(TRIALS)]);
    const next = () => { const j = jobs.shift(); j ? w.send(j) : w.kill(); };
    w.on('message', (m) => { res[m.c].ok += m.ok; res[m.c].wrong += m.wrong; left--; next(); if (!left) report(); });
    next();
  }
  const report = () => {
    console.log(`${TRIALS} trials per cell. Delivered %, single play. Columns: SNR dB`);
    for (let i = 0; i < cells.length; i += 5) {
      const { hop, rt60, drr } = cells[i];
      console.log(`${hop ? 'hopping   ' : 'no hopping'} echo ${rt60}s drr ${drr}`.padEnd(30), cells.slice(i, i + 5).map((c, k) => `${c.snr}:${(100 * res[i + k].ok / TRIALS).toFixed(0)}%`.padEnd(9)).join(''));
    }
    console.log('wrong messages accepted:', res.reduce((s, r) => s + r.wrong, 0), 'of', cells.length * TRIALS);
  };
}
