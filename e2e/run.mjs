// Browser checks, run side by side. Needs Playwright and installed Chrome. PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const root = new URL('..', import.meta.url).pathname, wav = `${tmpdir()}/dikhti-hall.wav`, url = 'http://localhost:8791/';
execFileSync('node', [`${root}e2e/make-wav.js`, wav]);
const srv = spawn('python3', ['-m', 'http.server', '8791', '--bind', '127.0.0.1', '-d', `${root}app`], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const open = async (args = [], ctxOpts = {}) => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', ...args] });
  const c = await b.newContext({ viewport: { width: 1360, height: 860 }, ...ctxOpts }), p = await c.newPage(), errors = [];
  p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url); return { b, c, p, errors };
};
const text = (p, id) => p.locator(id).textContent();
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const checks = {
  async 'announce in a simulated hall, change language, reject an old recording'() {
    const { b, p, errors } = await open();
    await p.fill('#mine', '12002'); await p.click('#send');
    await p.locator('#board.mine').waitFor({ timeout: 15000 });
    assert.equal(await text(p, '#sign-v'), '9'); assert.match(await text(p, '#title'), /बदला/);
    await p.waitForTimeout(2500); await p.screenshot({ path: `${root}shots/desk.png` });
    for (const l of ['en', 'pa', 'bn', 'ta', 'hi']) { await p.selectOption('#lang', l); await p.locator('.screen').screenshot({ path: `${root}shots/lang-${l}.png` }); }
    await p.locator('#replay:enabled').waitFor(); await p.click('#replay'); await p.waitForFunction(() => /पुरानी/.test(document.querySelector('#note').textContent), null, { timeout: 15000 });
    assert.equal(await text(p, '#sign-v'), '9', 'an old recording must not hide a live message');
    await p.locator('#send:enabled').waitFor(); await p.selectOption('#train', '12952'); await p.fill('#platform', '3'); await p.click('#send'); await p.waitForFunction(() => document.querySelectorAll('#log li').length === 2, null, { timeout: 15000 });
    assert.match(await text(p, '#who'), /12002/, 'another train must not replace my train');
    await p.fill('#platform', '1'); assert.equal(await p.locator('#form').evaluate((f) => f.checkValidity()), false, 'same platform twice');
    assert.deepEqual(errors, []); await b.close();
  },
  async 'a permission prompt left open explains itself'() {
    const { b, p } = await open([], phone); await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => new Promise(() => {}); });
    await p.click('#mic'); await p.waitForTimeout(3000); assert.match(await text(p, '#note'), /Waiting for permission/); await b.close();
  },
  async 'old recording on a fresh phone shows only a warning, in the chosen language'() {
    const { b, p } = await open(); assert.match(await text(p, '#title'), /इंतज़ार/); await p.click('#replay'); await p.locator('#board.old').waitFor({ timeout: 15000 });
    await p.locator('.screen').screenshot({ path: `${root}shots/old.png` }); await b.close();
  },
  async 'hospital token'() {
    const { b, p } = await open(); await p.selectOption('#type', 'TOKEN'); await p.selectOption('#lang', 'en'); await p.fill('#platform', '4'); await p.click('#send');
    await p.locator('#board:not(.idle)').waitFor({ timeout: 15000 }); assert.equal(await text(p, '#line'), 'Token 47, please go to counter 4.'); await b.close();
  },
  async 'microphone path on a phone, with noisy hall audio'() {
    const { b, p, errors } = await open([], phone);
    await p.screenshot({ path: `${root}shots/phone-idle.png` });
    // Stands in for the device only: the recording becomes a live stream, then takes the app's real path.
    await p.evaluate((b64) => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = new AudioContext(), src = c.createBufferSource(), out = c.createMediaStreamDestination();
        src.buffer = await c.decodeAudioData(Uint8Array.from(atob(b64), (x) => x.charCodeAt(0)).buffer); src.connect(out); src.start(c.currentTime + 1); return out.stream;
      };
    }, readFileSync(wav).toString('base64'));
    await p.click('#mic'); await p.locator('#board:not(.idle)').waitFor({ timeout: 25000 });
    assert.equal(await text(p, '#sign-v'), '14'); assert.match(await text(p, '#who'), /12622/);
    await p.screenshot({ path: `${root}shots/phone.png` });
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); assert.deepEqual(errors, []); await b.close();
  },
  async 'microphone refused gives a clear message'() {
    const { b, p } = await open([], phone); await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('', 'NotAllowedError')); });
    await p.click('#mic'); await p.waitForFunction(() => document.querySelector('#note').textContent); assert.match(await text(p, '#note'), /Allow the microphone/); await b.close();
  },
  async 'opens and works with the network off'() {
    const { b, c, p } = await open(); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);
    await c.setOffline(true); await p.goto(`${url}?view=station`); await p.goto(url); await p.click('#send'); await p.locator('#board:not(.idle)').waitFor({ timeout: 15000 }); await b.close();
  },
};
let failed = 0;
await Promise.all(Object.entries(checks).map(async ([name, fn]) => { try { await fn(); console.log('PASS', name); } catch (e) { failed++; console.log('FAIL', name, e.message.slice(0, 600)); } }));
srv.kill(); process.exit(failed ? 1 : 0);
