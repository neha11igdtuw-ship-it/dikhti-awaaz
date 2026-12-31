import test from 'node:test';
import assert from 'node:assert/strict';
import { rsEncode, rsDecode } from '../app/rs.js';
import { pack, unpack, ageMinutes, isStale } from '../app/message.js';
import { encode, Receiver } from '../app/modem.js';
import { hall, rng } from '../app/hall.js';

const MSG = { type: 'PLATFORM', number: 12002, platform: 9, from: 1, delay: 0, minute: 615 };
const listen = (audio, rate, block = 2048) => {
  const got = []; const rx = new Receiver(rate, (f) => got.push(unpack(f.payload)));
  for (let i = 0; i < audio.length; i += block) rx.push(audio.subarray(i, i + block));
  rx.push(new Float32Array(rate)); return got;
};

test('Reed-Solomon repairs every mix of errors and erasures within its limit', () => {
  const r = rng(1);
  for (let k = 0; k < 3000; k++) {
    const data = Array.from({ length: 9 }, () => (r() * 256) | 0), good = rsEncode(data, 8), bad = good.slice();
    const er = (r() * 9) | 0, errs = (r() * (((8 - er) >> 1) + 1)) | 0;
    const pos = [...Array(17).keys()].sort(() => r() - 0.5);
    for (const p of pos.slice(0, er)) bad[p] = (r() * 256) | 0;
    for (const p of pos.slice(er, er + errs)) bad[p] ^= 1 + ((r() * 255) | 0);
    assert.deepEqual(rsDecode(bad, 8, pos.slice(0, er)), good, `erasures ${er} errors ${errs}`);
  }
});
test('messages survive packing, and bad values are refused', () => {
  assert.deepEqual(unpack(pack(MSG)), MSG);
  assert.throws(() => pack({ ...MSG, platform: 40 }), RangeError);
  assert.throws(() => pack({ ...MSG, type: 'NOPE' }), RangeError);
  assert.equal(unpack(new Uint8Array(7)), null);
});
test('old recordings are recognised, including across midnight', () => {
  assert.equal(ageMinutes({ minute: 1438 }, 3), 5);
  assert.equal(isStale({ minute: 1438 }, 3), false);
  assert.equal(isStale({ minute: 600 }, 615), true);
});
for (const rate of [44100, 48000, 16000]) test(`clean round trip at ${rate} Hz`, () => {
  const x = encode(pack(MSG), rate), padded = new Float32Array(x.length + rate); padded.set(x, rate / 3 | 0);
  assert.deepEqual(listen(padded, rate), [MSG]);
});
test('decodes in a noisy, echoing hall', () => {
  assert.deepEqual(listen(hall(encode(pack(MSG), 48000), 48000, { snr: 0, rt60: 1.5, drr: 0, r: rng(5) }), 48000), [MSG]);
});
test('two announcements in a row are both received once', () => {
  const a = encode(pack(MSG), 48000), b = encode(pack({ ...MSG, number: 12951 }), 48000);
  const x = new Float32Array(a.length + b.length + 48000); x.set(a, 9000); x.set(b, 9000 + a.length + 9000);
  assert.deepEqual(listen(x, 48000).map((m) => m.number), [12002, 12951]);
});
