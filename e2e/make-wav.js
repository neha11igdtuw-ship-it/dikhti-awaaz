// Writes the sound a phone's microphone would hear in the simulated hall. node e2e/make-wav.js out.wav
import { writeFileSync } from 'node:fs';
import { pack, minuteOfDay } from '../app/message.js';
import { encode } from '../app/modem.js';
import { hall, rng } from '../app/hall.js';
const rate = 48000, msg = { type: 'PLATFORM', number: 12622, platform: 14, from: 3, delay: 0, minute: minuteOfDay() };
const x = hall(encode(pack(msg), rate), rate, { snr: 0, rt60: 1.5, drr: -3, pad: 1.5, r: rng(3) });
const b = Buffer.alloc(44 + x.length * 2);
b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
x.forEach((v, i) => b.writeInt16LE(Math.round(v * 32000), 44 + i * 2));
writeFileSync(process.argv[2], b);
