// Data over sound for public-address speakers.
// Audible band (1.2-5.2 kHz), because horn speakers cannot reproduce ultrasound.
// One symbol = one byte = two tones. Symbols hop across three band pairs, so the echo
// of one symbol has died down before the same frequencies are used again.
import { rsEncode, rsDecode } from './rs.js';
import { convolve } from './dsp.js';
import { PAYLOAD_BYTES } from './message.js';

export const PARITY = 8;
export const SYMBOLS = PAYLOAD_BYTES + 2 + PARITY;
export const SYMBOL_S = 0.1, CHIRP_S = 0.25, GAP_S = 0.05;
export const FRAME_S = CHIRP_S + GAP_S + SYMBOLS * SYMBOL_S;
const BASE = 1400, SPACING = 40, F0 = 1200, F1 = 5200;
const toneHz = (band, nibble) => BASE + (band * 16 + nibble) * SPACING;
const bandsFor = (i, hop) => (hop ? [i % 3, (i % 3) + 3] : [0, 3]);

function crc16(bytes) {
  let c = 0xffff;
  for (const b of bytes) { c ^= b << 8; for (let k = 0; k < 8; k++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; }
  return c;
}

function chirp(rate) {
  const n = Math.round(CHIRP_S * rate);
  return Float32Array.from({ length: n }, (_, i) => {
    const t = i / rate, w = Math.min(1, t / 0.01, (CHIRP_S - t) / 0.01);
    return 0.8 * w * Math.sin(2 * Math.PI * (F0 * t + ((F1 - F0) * t * t) / (2 * CHIRP_S)));
  });
}

export function encode(payload, rate, { hop = true } = {}) {
  const crc = crc16(payload);
  const code = rsEncode([...payload, crc >> 8, crc & 255], PARITY);
  const out = new Float32Array(Math.ceil(FRAME_S * rate));
  out.set(chirp(rate));
  code.forEach((byte, i) => {
    const [a, b] = bandsFor(i, hop), f1 = toneHz(a, byte >> 4), f2 = toneHz(b, byte & 15);
    const start = Math.round((CHIRP_S + GAP_S + i * SYMBOL_S) * rate), n = Math.round(SYMBOL_S * rate);
    for (let k = 0; k < n && start + k < out.length; k++) {
      const t = k / rate, w = Math.min(1, t / 0.006, (SYMBOL_S - t) / 0.006);
      out[start + k] = 0.4 * w * (Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t));
    }
  });
  return out;
}

function goertzel(x, start, n, hz, rate) {
  const c = 2 * Math.cos((2 * Math.PI * hz) / rate);
  let a = 0, b = 0;
  for (let i = start; i < start + n; i++) { const s = x[i] + c * a - b; b = a; a = s; }
  return a * a + b * b - c * a * b;
}

/** Decode a frame whose chirp starts at sample `at`. */
export function decodeAt(x, at, rate, opts = {}) {
  const { hop = true } = opts;
  const skip = Math.round(0.008 * rate), n = Math.round(0.086 * rate);
  const first = at + Math.round((CHIRP_S + GAP_S) * rate);
  if (at < 0 || first + SYMBOLS * SYMBOL_S * rate > x.length) return null;
  const energy = Array.from({ length: SYMBOLS }, (_, i) => {
    const s = first + Math.round(i * SYMBOL_S * rate) + skip;
    return Float64Array.from({ length: 96 }, (_, t) => goertzel(x, s, n, BASE + t * SPACING, rate));
  });
  // Divide each tone by its typical level, so a steady hum or an uneven speaker does not win.
  // The floor stops a nearly silent tone from being blown up in a quiet hall.
  const middle = (v) => v.sort((p, q) => p - q)[v.length >> 1];
  const usual = Array.from({ length: 96 }, (_, t) => middle(energy.map((e) => e[t])));
  const floor = (opts.floor ?? 4) * middle([...usual]) + 1e-12;
  // A new tone was silent one symbol ago; an echo was louder then. So subtract the previous symbol.
  const fade = opts.fade ?? 1;
  const raw = energy.map((e) => e.slice());
  energy.forEach((e, i) => { for (let t = 0; t < 96; t++) e[t] = Math.max(0, e[t] - (i ? fade * raw[i - 1][t] : 0)) / (usual[t] + floor); });
  const pick = (e, band) => {
    let best = 0, second = 0, arg = 0;
    for (let k = 0; k < 16; k++) { const v = e[band * 16 + k]; if (v > best) { second = best; best = v; arg = k; } else if (v > second) second = v; }
    return [arg, best / (second + 1e-12)];
  };
  const bytes = [], trust = [];
  energy.forEach((e, i) => {
    const [a, b] = bandsFor(i, hop), [hi, th] = pick(e, a), [lo, tl] = pick(e, b);
    bytes.push((hi << 4) | lo); trust.push(Math.min(th, tl));
  });
  const doubtful = trust.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  for (const count of [0, 2, 4, 6]) {
    const fixed = rsDecode(bytes, PARITY, doubtful.slice(0, count));
    if (!fixed) continue;
    const payload = fixed.slice(0, PAYLOAD_BYTES);
    if (crc16(payload) === ((fixed[PAYLOAD_BYTES] << 8) | fixed[PAYLOAD_BYTES + 1])) {
      return { payload, repaired: fixed.reduce((s, b, i) => s + (b !== bytes[i] ? 1 : 0), 0) };
    }
  }
  return null;
}

/** Streaming receiver: push microphone blocks, get a callback for each frame that passes every check. */
export class Receiver {
  constructor(rate, onFrame, opts = {}) {
    this.rate = rate; this.onFrame = onFrame; this.opts = opts;
    this.ref = chirp(rate); this.hop = Math.round(0.5 * rate);
    this.buf = new Float32Array(Math.ceil((FRAME_S + 3) * rate)); // recent audio
    this.len = 0; this.base = 0; this.scan = 0; this.pending = []; this.doneUntil = -1;
  }
  push(block) {
    for (let i = 0; i < block.length; i += this.hop) this.#push(block.subarray(i, i + this.hop));
  }
  #push(block) {
    const over = this.len + block.length - this.buf.length;
    if (over > 0) { this.buf.copyWithin(0, over, this.len); this.len -= over; this.base += over; }
    this.buf.set(block, this.len); this.len += block.length;
    const end = this.base + this.len;
    while (this.scan + this.hop + this.ref.length <= end) { this.#findChirps(); this.scan += this.hop; }
    this.pending = this.pending.filter((at) => {
      if (at <= this.doneUntil) return false;
      if (at + Math.ceil((FRAME_S + 0.02) * this.rate) > end) return true;
      const frame = decodeAt(this.buf.subarray(0, this.len), at - this.base, this.rate, this.opts);
      if (frame) { this.doneUntil = at + this.rate * 0.5; this.onFrame({ ...frame, at }); }
      return false;
    });
  }
  #findChirps() {
    const from = this.scan - this.base;
    const c = convolve(this.buf.subarray(from, from + this.hop + this.ref.length), this.ref, true).subarray(0, this.hop);
    const mag = c.map(Math.abs), typical = Float64Array.from(mag).sort()[mag.length >> 1] + 1e-9;
    for (let k = 0; k < 3; k++) {
      let best = 0;
      for (let i = 1; i < mag.length; i++) if (mag[i] > mag[best]) best = i;
      if (mag[best] < 7 * typical) break;
      this.pending.push(this.scan + best);
      mag.fill(0, Math.max(0, best - 0.012 * this.rate | 0), best + 0.012 * this.rate | 0);
    }
    this.pending.sort((a, b) => a - b);
  }
}
