// An announcement is sent as meaning, not words: 56 bits that each phone turns into its own language.
export const TYPES = ['ARRIVING', 'PLATFORM', 'DELAYED', 'DEPARTING', 'CANCELLED', 'TOKEN'];
const VERSION = 1;
const FIELDS = [['version', 3], ['type', 4], ['number', 17], ['platform', 5], ['from', 5], ['delay', 9], ['minute', 11], ['spare', 2]];
export const PAYLOAD_BYTES = 7;

/** Minute of the day in India, whatever time zone the phone is set to. */
export const minuteOfDay = (ms = Date.now()) => (Math.floor(ms / 60000) + 330) % 1440;

export function pack(msg) {
  const type = TYPES.indexOf(msg.type);
  if (type < 0) throw new RangeError(`unknown type ${msg.type}`);
  const v = { platform: 0, from: 0, delay: 0, spare: 0, ...msg, version: VERSION, type };
  let bits = 0n;
  for (const [name, size] of FIELDS) {
    if (!Number.isInteger(v[name]) || v[name] < 0 || v[name] >= 2 ** size) throw new RangeError(`${name} out of range`);
    bits = (bits << BigInt(size)) | BigInt(v[name]);
  }
  return Uint8Array.from({ length: PAYLOAD_BYTES }, (_, i) => Number((bits >> BigInt(8 * (PAYLOAD_BYTES - 1 - i))) & 255n));
}

/** Returns null for anything that is not a well-formed announcement. */
export function unpack(bytes) {
  let bits = 0n;
  for (const b of bytes) bits = (bits << 8n) | BigInt(b);
  const m = {};
  for (const [name, size] of [...FIELDS].reverse()) { m[name] = Number(bits & ((1n << BigInt(size)) - 1n)); bits >>= BigInt(size); }
  if (m.version !== VERSION || m.type >= TYPES.length || m.minute >= 1440 || m.spare !== 0) return null;
  const { number, platform, from, delay, minute } = m;
  return { type: TYPES[m.type], number, platform, from, delay, minute };
}

/** Minutes between the announcement's own time stamp and now, wrapping at midnight. Negative means the future. */
export function ageMinutes(msg, now = minuteOfDay()) {
  const d = (((now - msg.minute) % 1440) + 1440) % 1440;
  return d > 720 ? d - 1440 : d;
}
export const isStale = (msg, now) => Math.abs(ageMinutes(msg, now)) > 10;
