// Fifteen minutes of crowd noise per seed; node runs the seed files in parallel, one hour in total.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Receiver } from '../app/modem.js';
import { crowd, rng } from '../app/hall.js';

export const quietDuringNoise = (seed) => test(`15 minutes of crowd noise, seed ${seed}: no false announcement`, () => {
  const r = rng(seed), got = [], rx = new Receiver(16000, (f) => got.push(f));
  for (let i = 0; i < 15; i++) rx.push(crowd(60 * 16000, 16000, r));
  assert.deepEqual(got, []);
});
