// A simulated station: speaker response, echo and crowd noise. Shared by the demo and the benchmark.
import { convolve } from './dsp.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

function bandpass(x, rate, lo, hi) {
  const a = Math.exp((-2 * Math.PI * lo) / rate), b = 1 - Math.exp((-2 * Math.PI * hi) / rate);
  const y = new Float32Array(x.length);
  for (let pass = 0, src = x; pass < 2; pass++, src = y) {
    let px = 0, h = 0, l = 0;
    for (let i = 0; i < x.length; i++) { const v = src[i]; h = a * (h + v - px); px = v; l += b * (h - l); y[i] = l; }
  }
  return y;
}
const power = (x) => x.reduce((s, v) => s + v * v, 0) / x.length;

/** Speech-shaped noise whose loudness wanders like many overlapping voices. */
export function crowd(n, rate, r) {
  const x = Float32Array.from({ length: n }, () => gauss(r));
  const y = bandpass(x, rate, 250, 1800);
  let env = 1, target = 1;
  for (let i = 0; i < n; i++) { if (i % (rate >> 3) === 0) target = 0.4 + 1.2 * r(); env += (target - env) * (20 / rate); y[i] *= env; }
  const g = 1 / Math.sqrt(power(y) + 1e-12);
  return y.map((v) => v * g);
}

/**
 * snr: signal power over noise power in dB, over the whole band. Negative means the crowd is louder.
 * rt60: seconds for echo to fade by 60 dB. drr: direct sound relative to echo in dB.
 */
export function hall(signal, rate, { snr = 10, rt60 = 1, drr = 0, pad = 0.6, r = Math.random } = {}) {
  const lead = Math.round(pad * rate), n = signal.length + 2 * lead;
  let x = bandpass(signal, rate, 400, 5000);
  if (rt60 > 0) {
    const m = Math.round(Math.min(rt60, 3) * rate), ir = new Float32Array(m);
    for (let i = 1; i < m; i++) ir[i] = gauss(r) * Math.exp((-6.908 * i) / (rt60 * rate));
    const g = Math.sqrt(10 ** (-drr / 10) / ir.reduce((s, v) => s + v * v, 0));
    for (let i = 0; i < m; i++) ir[i] *= g;
    ir[0] = 1;
    x = convolve(x, ir);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n - lead && i < x.length; i++) out[lead + i] = x[i];
  const noise = crowd(n, rate, r), g = Math.sqrt(power(out.subarray(lead, lead + signal.length)) / 10 ** (snr / 10));
  let peak = 0;
  for (let i = 0; i < n; i++) { out[i] += noise[i] * g; peak = Math.max(peak, Math.abs(out[i])); }
  return out.map((v) => (v / peak) * 0.8);
}
