import { pack, unpack, minuteOfDay, isStale } from './message.js';
import { encode, Receiver } from './modem.js';
import { hall } from './hall.js';
import { fft } from './dsp.js';
import { LANGS, TRAINS, render } from './lang.js';

const $ = (id) => document.getElementById(id);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
let ctx, playing = null, mic = null, last = null;
const audio = async () => { ctx ??= new AudioContext(); if (ctx.state === 'suspended') await ctx.resume(); return ctx; };

/* ---------- Setup ---------- */
const station = new URLSearchParams(location.search).get('view') === 'station';
document.body.classList.toggle('station', station);
if (station) { $('swap').href = '?'; $('swap').textContent = 'Open the passenger phone'; }
for (const [no, [en]] of Object.entries(TRAINS)) $('train').add(new Option(`${no} ${en}`, no));
for (const [code, l] of Object.entries(LANGS)) $('lang').add(new Option(l.name, code));
$('lang').value = LANGS[store.get('lang')] ? store.get('lang') : 'hi';
$('mine').value = store.get('mine') ?? '';

function shape() {
  const t = $('type').value;
  const show = { train: t !== 'TOKEN', token: t === 'TOKEN', from: t === 'PLATFORM', platform: !['DELAYED', 'CANCELLED'].includes(t), delay: t === 'DELAYED' };
  document.querySelectorAll('[data-for]').forEach((l) => { const on = show[l.dataset.for]; l.hidden = !on; l.querySelector('input,select').disabled = !on; });
  $('platform-l').textContent = t === 'PLATFORM' ? 'New platform' : t === 'TOKEN' ? 'Counter' : 'Platform';
}
function sliders() {
  const s = +$('snr').value, e = +$('echo').value;
  $('snr-o').textContent = s === 0 ? 'as loud as the chirp' : `${Math.abs(s)} dB ${s > 0 ? 'quieter' : 'louder'}`;
  $('echo-o').textContent = e ? `${e} s` : 'none';
}
const sameCheck = () => $('platform').setCustomValidity($('type').value === 'PLATFORM' && $('platform').value === $('from').value ? 'Choose a different new platform.' : '');
$('type').onchange = () => { shape(); sameCheck(); }; $('from').oninput = $('platform').oninput = sameCheck; $('snr').oninput = $('echo').oninput = sliders; shape(); sliders();

/* ---------- Picture of the sound ---------- */
const cv = $('fall'), g = cv.getContext('2d'), N = 1024;
g.fillStyle = '#15130c'; g.fillRect(0, 0, cv.width, cv.height);
function draw(block, rate) {
  for (let o = 0; o + N <= block.length; o += N) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = block[o + i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    fft(re, im);
    const w = Math.max(1, Math.round((N / rate) * 130));
    g.drawImage(cv, -w, 0);
    for (let y = 0; y < cv.height; y += 4) {
      const k = Math.round(((800 + (1 - y / cv.height) * 4800) * N) / rate);
      const v = Math.min(1, Math.max(0, (Math.log10(re[k] ** 2 + im[k] ** 2 + 1e-9) + 0.6) / 3));
      g.fillStyle = `rgb(${21 + v * 234},${19 + v * 182},${12 + v * 2})`; g.fillRect(cv.width - w, y, w, 4);
    }
  }
}

/* ---------- Station desk ---------- */
function chime(rate) {
  const x = new Float32Array(Math.round(1.1 * rate));
  [[784, 0], [659, 0.4]].forEach(([hz, at]) => { for (let i = Math.round(at * rate), t = 0; i < x.length; i++, t += 1 / rate) x[i] += 0.35 * Math.min(1, t / 0.005) * Math.exp(-4 * t) * Math.sin(2 * Math.PI * hz * t); });
  return x;
}
const join = (...p) => { const x = new Float32Array(p.reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of p) { x.set(a, o); o += a.length; } return x; };

function readForm(minute) {
  const type = $('type').value, num = (id) => ($(id).disabled ? 0 : Number($(id).value));
  return { type, number: type === 'TOKEN' ? num('token') : num('train'), platform: num('platform'), from: num('from'), delay: num('delay'), minute };
}
async function announce(msg) {
  if (playing) return;
  playing = true; $('send').disabled = $('replay').disabled = true;
  try {
    const { sampleRate: rate } = await audio();
    const data = encode(pack(msg), rate), gap = new Float32Array(rate * 0.3);
    const clean = join(chime(rate), data, ...($('twice').checked ? [gap, data] : []));
    // With the microphone on, the real room is the channel. Otherwise the simulated hall is.
    const x = mic ? clean : hall(clean, rate, { snr: +$('snr').value, rt60: +$('echo').value, drr: -3 });
    const buf = ctx.createBuffer(1, x.length, rate); buf.copyToChannel(x, 0);
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start();
    await (mic ? new Promise((r) => { src.onended = r; }) : feed(x, rate));
    if ($('voice').checked) speak('यात्रीगण कृपया ध्यान दें। ' + render(msg, 'hi').spoken, 'hi-IN');
  } finally { playing = null; $('send').disabled = $('replay').disabled = false; }
}
/** Hands the simulated hall's sound to the phone at the speed it is heard. */
function feed(x, rate) {
  const rx = new Receiver(rate, received), t0 = performance.now(); let at = 0;
  return new Promise((done) => {
    const step = () => {
      const upto = Math.min(x.length, ((performance.now() - t0) / 1000) * rate);
      while (at + 2048 <= upto) { const b = x.subarray(at, at + 2048); at += 2048; draw(b, rate); if (!mic) rx.push(b); }
      if (at + 2048 > x.length) { if (!mic) rx.push(new Float32Array(rate)); done(); } else setTimeout(step, 30);
    };
    step();
  });
}
$('form').onsubmit = (e) => { e.preventDefault(); announce(readForm(minuteOfDay())); };
$('replay').onclick = () => { if ($('form').reportValidity()) announce(readForm((minuteOfDay() + 1380) % 1440)); };

/* ---------- Passenger's phone ---------- */
const seen = new Map();
function received(frame) {
  const msg = unpack(frame.payload);
  if (!msg) return;
  const key = JSON.stringify(msg), now = Date.now();
  if (now - (seen.get(key) ?? -Infinity) < 20000) return; // the same chirp played twice
  seen.set(key, now);
  const next = { msg, stale: isStale(msg) };
  // What the passenger relies on stays put: an old recording never replaces a live message,
  // and another train never replaces a fresh one about their own.
  if (last && !last.stale && !isStale(last.msg) && (next.stale || (isMine(last.msg) && !isMine(msg)))) {
    note(next); if (next.stale) $('note').textContent = LANGS[$('lang').value].old;
    return;
  }
  if (last) note(last);
  $('note').textContent = '';
  last = next; paint();
  if (last.stale) return;
  const mine = isMine(msg);
  navigator.vibrate?.(mine ? [400, 150, 400, 150, 800] : 200);
  $('board').classList.remove('flash'); void $('board').offsetWidth; $('board').classList.toggle('flash', mine);
}
const isMine = (msg) => msg.type !== 'TOKEN' && msg.number === Number($('mine').value);
const earlier = [];
function note(item) { earlier.unshift(item); earlier.length = Math.min(earlier.length, 5); listEarlier(); }
const listEarlier = () => $('log').replaceChildren(...earlier.map((i) => { const li = document.createElement('li'); li.textContent = summary(i); return li; }));
const clock = (m) => `${String((m / 60) | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const summary = ({ msg, stale }) => { const r = render(msg, $('lang').value); return `${clock(msg.minute)} ${r.who}: ${stale ? r.old : r.line}`; };
function paint() {
  const code = $('lang').value, ui = LANGS[code].ui;
  $('lang-l').textContent = ui.lang; $('mine-l').textContent = ui.mine; $('say').textContent = ui.read;
  $('mic').textContent = mic ? ui.stop : ui.listen; listEarlier();
  document.querySelector('.phone').lang = code;
  if (!last) { $('title').textContent = ui.wait; $('line').textContent = ui.hint; return; }
  const r = render(last.msg, code), b = $('board');
  b.classList.remove('idle'); b.classList.toggle('old', last.stale);
  b.classList.toggle('mine', !last.stale && isMine(last.msg));
  $('who').textContent = r.who; $('title').textContent = last.stale ? r.old : r.title;
  $('sign-l').textContent = r.sign.label; $('sign-v').textContent = r.sign.value;
  $('line').textContent = last.stale ? '' : r.line;
  $('meta').textContent = `${clock(last.msg.minute)} · ${r.check}`;
  $('say').disabled = last.stale;
}
$('lang').onchange = () => { store.set('lang', $('lang').value); paint(); };
$('mine').oninput = () => { $('mine').value = $('mine').value.replace(/\D/g, ''); store.set('mine', $('mine').value); paint(); };
function speak(text, lang) {
  if (!('speechSynthesis' in window)) return false;
  const base = lang.slice(0, 2), voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith(base));
  if (!voice) return false;
  const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.voice = voice; speechSynthesis.cancel(); speechSynthesis.speak(u);
  return true;
}
$('say').onclick = () => { const r = render(last.msg, $('lang').value); $('note').textContent = speak(r.spoken, r.voice) ? '' : 'This phone has no voice installed for this language.'; };

paint();

let lock = null;
const keepAwake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* optional */ } };
document.addEventListener('visibilitychange', () => { if (mic && document.visibilityState === 'visible') { ctx.resume(); keepAwake(); } });

function stopMic() {
  mic?.stream.getTracks().forEach((t) => t.stop()); mic?.node.disconnect(); mic?.source.disconnect(); mic = null; lock?.release(); lock = null;
  paint(); $('mic').setAttribute('aria-pressed', 'false');
  $('link').textContent = 'Simulated station hall'; $('sliders').hidden = false;
}
$('mic').onclick = async () => {
  if (mic) return stopMic();
  $('note').textContent = ''; $('mic').disabled = true;
  const hint = setTimeout(() => { $('note').textContent = 'Waiting for permission. Allow the microphone if your phone asks.'; }, 2500);
  let stream;
  try {
    if (!navigator.mediaDevices) throw new Error('insecure');
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
    clearTimeout(hint); $('note').textContent = '';
    await audio(); await ctx.audioWorklet.addModule('mic-worklet.js');
    const source = ctx.createMediaStreamSource(stream), node = new AudioWorkletNode(ctx, 'tap', { numberOfOutputs: 0 });
    const rx = new Receiver(ctx.sampleRate, received);
    node.port.onmessage = ({ data }) => { draw(data, ctx.sampleRate); rx.push(data); };
    source.connect(node); mic = { stream, source, node }; keepAwake();
    stream.getAudioTracks()[0].onended = () => { stopMic(); $('note').textContent = 'The microphone stopped. Tap to listen again.'; };
    paint(); $('mic').setAttribute('aria-pressed', 'true');
    $('link').textContent = 'Real sound from this device\'s microphone'; $('sliders').hidden = true;
  } catch (e) {
    stream?.getTracks().forEach((t) => t.stop());
    $('note').textContent = e.message === 'insecure' ? 'The microphone needs a secure (https) address.'
      : e.name === 'NotAllowedError' ? 'Allow the microphone for this page, then tap again.' : 'No microphone could be opened on this device.';
  } finally { clearTimeout(hint); $('mic').disabled = false; }
};
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
