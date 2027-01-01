// Builds the Round 1 PDF. PLAYWRIGHT=/path/to/playwright/index.mjs [DEMO_URL=https://...] node deck/make.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright');
const root = new URL('..', import.meta.url).pathname, demo = process.env.DEMO_URL;
const img = (f) => `data:image/png;base64,${readFileSync(`${root}shots/${f}.png`).toString('base64')}`;
const A = (u, t) => `<a href="${u}">${t}</a>`;
const nav = [['problem', 'Problem'], ['users', 'Users'], ['solution', 'Solution'], ['prototype', 'Prototype'], ['new', 'Innovation'], ['stack', 'Technology'], ['plan', 'Approach'], ['impact', 'Impact']];
const slides = [];
const S = (id, group, title, body, cls = '') => slides.push(`<section id="${id}" class="${cls}"><h2>${title}</h2><div class="body">${body}</div><nav>${nav.map(([k, t]) => `<a href="#${k}"${k === group ? ' class="on"' : ''}>${t}</a>`).join('')}<span>${slides.length + 1}</span></nav></section>`);

slides.push(`<section id="cover" class="cover"><div class="nameboard"><p lang="hi">दिखती आवाज़</p><h1>DIKHTI AWAAZ</h1><p class="sub">Station announcements you can see</p></div>
<div class="team"><p><b>Team Aprajita</b> · Neha, Varsha</p><p>HackGround India 2.0</p>${demo ? `<p>${A(demo, 'Open the working prototype')}</p>` : ''}</div></section>`);

S('problem', 'problem', 'Your platform has changed. You were told only by loudspeaker.', `<div class="two">
<div class="speech"><p>“...गाड़ी संख्या एक दो शून्य शून्य दो... प्लेटफ़ॉर्म क्रमांक...”</p><small>What a deaf passenger, a Tamil speaker or anyone in a loud crowd takes away: nothing.</small></div>
<div class="facts"><p><b>63 million</b> people in India live with significant hearing loss, by WHO's estimate.<sup>1</sup> Census 2011 counted about 5 million who reported a hearing disability.<sup>2</sup></p>
<p><b>Screens help only where they stand.</b> Indian Railways' first AI sign-language system launched at one station, Badshahnagar, on screens on Platform 1.<sup>3</sup></p>
<p><b>Last-minute changes matter most.</b> They are the hardest to catch by ear, and the costliest to miss.</p></div></div>`);

S('users', 'users', 'Who it is for', `<div class="three">
<div><h3>Deaf and hard-of-hearing travellers</h3><p>Large text, a strong vibration and a flash when <i>their</i> train is called.</p></div>
<div><h3>Travellers far from home</h3><p>A Tamil speaker in Delhi reads Tamil. The station still plays one announcement.</p></div>
<div><h3>Everyone in a loud hall</h3><p>The message stays on screen, so nobody has to catch it the first time.</p></div></div>
<p class="wide"><b>The buyer</b> is whoever runs the loudspeakers: railway divisions first, then metros, bus stands, hospitals and banks. Hospital token calls already work in the prototype.</p>`, 'roomy');

S('solution', 'solution', 'Let the loudspeaker carry the text too', `<div class="flow">
<div><b>1</b><h3>Station types it</h3><p>Train, event, platform. The same facts staff already announce.</p></div>
<div class="hot"><b>2</b><h3>A 2-second chirp plays</h3><p>It holds the facts as musical tones, just before the usual voice.</p></div>
<div><b>3</b><h3>The phone hears it</h3><p>A web page decodes the tones on the phone. No signal needed.</p></div>
<div><b>4</b><h3>You read it</h3><p>In your language, with a buzz if it is your train.</p></div></div>
<p class="wide">We send <b>meaning, not words</b>: 7 bytes, such as “12002, platform changed, 1 to 9”. Each phone already holds the sentences in every language, so adding a language adds no airtime.</p>`, 'roomy');

S('prototype', 'prototype', 'It works today', `<figure class="shot"><img src="${img('desk')}"></figure><p class="cap">Real screenshot. The bright marks in the middle are the message, decoded out of simulated crowd noise as loud as the chirp itself.${demo ? ' ' + A(demo, 'Try it yourself.') : ''}</p>`);

S('screens', 'prototype', 'One chirp, every language', `<div class="phones">${[['lang-hi', 'Hindi'], ['lang-ta', 'Tamil'], ['lang-bn', 'Bengali'], ['old', 'Old recording refused']].map(([f, t]) => `<figure><img src="${img(f)}"><figcaption>${t}</figcaption></figure>`).join('')}</div><p class="cap">Also in English and Punjabi. Every message carries its time, so replaying an old one shows a warning and never hides a live message.</p>`);

S('new', 'new', 'What is new here', `<table><tr><th></th><th>Station screens</th><th>Railway apps</th><th>Speech-to-text</th><th>Dikhti Awaaz</th></tr>
<tr><td>Works without internet</td><td>Yes</td><td>Usually no</td><td>Sometimes</td><td>Yes</td></tr>
<tr><td>Works wherever the speaker is heard</td><td>No</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Exact train and platform numbers</td><td>Yes</td><td>Yes</td><td>Can mishear</td><td>Checked, or not shown</td></tr>
<tr><td>Reader's own language</td><td>A few</td><td>Varies</td><td>Needs translation</td><td>5 now, easy to add</td></tr>
<tr><td>New hardware on platforms</td><td>Yes</td><td>No</td><td>No</td><td>No</td></tr></table>
<p class="wide"><b>Credit where due:</b> Yamaha's SoundUD already turns Japanese announcements into text on phones, including for hard-of-hearing users,<sup>4</sup> which shows the idea is practical. We found no such service at Indian stations. Ours is built for them: tones inside the range horn speakers can play, a design for heavy echo, Indian languages, and a web page instead of an app install.</p>`, 'dense');

const bytes = Array.from({ length: 17 }, (_, i) => `<i class="${i < 7 ? 'd' : i < 9 ? 'c' : 'p'}" style="--g:${i % 3}"></i>`).join('');
S('sound', 'new', 'How two seconds of sound survive a railway station', `<div class="frame"><div class="sweep"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M8 94L92 6" stroke="#15130c" stroke-width="7"/></svg></div><div class="bytes">${bytes}</div></div>
<div class="key"><span class="w">wake-up sweep</span><span class="d">message, 7 bytes</span><span class="c">error check, 2 bytes</span><span class="p">repair data, 8 bytes</span></div>
<div class="three"><div><h3>Hop away from echo</h3><p>Each byte uses different notes from the last two, so an echo fades before its notes are reused.</p></div>
<div><h3>Repair the damage</h3><p>Reed-Solomon coding rebuilds up to 4 lost bytes of 17, and more when the phone knows which are doubtful.</p></div>
<div><h3>Never guess</h3><p>If the final check fails, the phone shows nothing. A wrong platform is worse than none.</p></div></div>`);

const res = [['Echo 1 s', 100, 99], ['Echo 2 s', 100, 74], ['Echo 3 s', 97, 16]];
S('results', 'new', 'Tested against crowd noise as loud as the chirp', `<div class="chartrow"><div class="chart">${res.map(([l, a, b]) => `<div class="grp"><div class="bars"><div class="a" style="height:${a * 2.6}px"><b>${a}%</b></div><div class="b" style="height:${b * 2.6}px"><b>${b}%</b></div></div><p>${l}</p></div>`).join('')}</div>
<div class="facts"><p class="lg"><i class="a"></i>With note hopping (ours) <i class="b"></i>Same code, no hopping</p><p>Messages delivered from a single play, 100 random messages per bar.</p>
<p><b>0 wrong messages</b> accepted in 1,500 trials across 15 noise and echo settings.</p><p><b>0 false alerts</b> in one hour of simulated crowd noise.</p>
<p><b>Where it breaks:</b> with 3 s echo and a crowd 10 dB louder than the chirp, delivery drops to 40%. Then the chirp has to be repeated or the phone moved nearer a speaker.</p><p class="small">All figures are from our simulated hall. A test at a real station is the first step of our plan.</p></div></div>`);

S('stack', 'stack', 'Technology', `<div class="arch"><div><h3>Station desk</h3><p>Web page on the announcer's computer</p><p>Web Audio API plays through the existing speakers</p></div><b>sound</b><div><h3>Passenger's phone</h3><p>Installable web app that opens offline (service worker)</p><p>Microphone via AudioWorklet</p><p>Read-aloud, vibration, five languages</p></div></div>
<div class="three"><div><h3>Sound modem</h3><p>Our own JavaScript: chirp detection, 16-tone keying, Reed-Solomon, CRC-16. No libraries.</p></div><div><h3>Privacy</h3><p>Audio is checked in memory on the phone. No server, no account, no recording.</p></div><div><h3>Quality</h3><p>Automated tests for the modem, noise, offline use and the full browser journey.</p></div></div>`);

S('plan', 'plan', 'Implementation approach', `<div class="steps"><div class="done"><h3>Done</h3><p>Working modem, station desk and phone app</p><p>Simulated-hall benchmark</p></div>
<div><h3>Before the online round</h3><p>Laptop speaker to phones, at measured distances</p><p>Host the prototype</p><p>Native speakers check each language</p></div>
<div><h3>At the finale</h3><p>Judges receive announcements on their own phones</p><p>Indian Sign Language clips for each message type</p><p>Signed messages, so fakes are refused</p></div>
<div><h3>Pilot</h3><p>One platform, with permission, alongside normal announcements</p><p>Feedback from deaf travellers</p><p>Connect to the station's announcement system</p></div></div>
<p class="wide"><b>Main risk: fake chirps.</b> Anyone with a speaker could play one, as they could shout a false announcement. Today the app refuses old recordings and says “check the board too”. Digital signing comes before any public pilot.</p>`);

S('impact', 'impact', 'Expected impact', `<div class="big"><div><b>1</b><p>announcement serves readers of every supported language at once</p></div><div><b>2 s</b><p>added to each announcement</p></div><div><b>0</b><p>new devices to install on the platform, where speakers already work</p></div></div>
<div class="two"><div><h3>What we will measure in a pilot</h3><p>Share of announcements received, by distance from a speaker</p><p>Time until a passenger acts on a platform change</p><p>How many deaf travellers say they could travel without asking for help</p></div><div><h3>Where it goes next</h3><p>Metro and bus stands, hospital and bank token calls, airports, and public warnings when mobile networks are down.</p></div></div>`);

S('sources', '', 'Sources', `<ol class="src"><li>WHO India: ${A('https://www.who.int/india/campaigns/world-hearing-day', 'who.int/india/campaigns/world-hearing-day')}. Estimates vary: a study cited by the Health Ministry puts <i>disabling</i> hearing loss at 2.9% of people: ${A('https://pib.gov.in/PressReleasePage.aspx?PRID=1702290', 'pib.gov.in')}</li>
<li>Census 2011 hearing disability, 50,72,914 people, as cited in Global Audiology: ${A('https://en.wikiversity.org/wiki/Global_Audiology/Asia/India', 'wikiversity.org')}</li>
<li>Sign-language system at Badshahnagar: ${A('https://www.constructionworld.in/policy-updates-and-economic-news/indian-railways-launches-ai-sign-language-system-at-badshahnagar-station/94614', 'constructionworld.in')}</li>
<li>Yamaha's Omotenashi Guide, powered by SoundUD: ${A('https://apps.apple.com/us/app/omotenashi-guide-lite/id930001009', 'apps.apple.com')}</li></ol>
<p class="wide">Train names are real; the platforms, delays and announcements shown are made up for the demo. Developed with AI assistance (Claude Code).</p>`);

const css = `@page{size:1280px 720px;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Kohinoor Devanagari","Noto Sans",system-ui,sans-serif;color:#15130c;-webkit-print-color-adjust:exact;font-size:21px;line-height:1.4}
section{width:1280px;height:720px;padding:44px 64px 0;background:#f3f1ea;position:relative;break-after:page;overflow:hidden}h2{margin:0 0 26px;font-size:40px;line-height:1.2}h3{margin:0 0 8px;font-size:23px;line-height:1.25}p{margin:0 0 12px}a{color:#15130c}sup{font-size:.6em}
nav{position:absolute;left:0;right:0;bottom:0;height:44px;background:#ffc90e;border-top:4px solid #15130c;display:flex;align-items:center;gap:26px;padding:0 64px;font-size:16px}nav a{text-decoration:none}nav .on{font-weight:800;text-decoration:underline;text-underline-offset:4px}nav span{margin-left:auto}
.two{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:36px}.three>div{border-top:4px solid #15130c;padding-top:14px}.wide{margin-top:34px;font-size:22px;max-width:1080px}
.roomy{font-size:27px}.roomy h3{font-size:30px}.roomy .wide{font-size:28px;margin-top:44px}.roomy .flow div{min-height:320px}.roomy .flow{font-size:24px}.roomy .flow h3{font-size:27px}.speech{background:#15130c;color:#ffc90e;padding:40px;height:400px;display:grid;align-content:space-between}.speech p{font-size:36px;font-weight:700;line-height:1.5}.speech small{font-size:20px;color:#fff}.facts p{margin-bottom:22px}
.flow{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.flow div{background:#fff;border:3px solid #15130c;padding:22px;min-height:270px}.flow .hot{background:#ffc90e}.flow b{font-size:44px;line-height:1.2}.flow p b,.wide b{font-size:inherit}
figure{margin:0}.shot{text-align:center}.shot img{height:455px;border:3px solid #15130c}.cap{text-align:center;margin-top:12px;font-size:19px}.phones{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;text-align:center}.phones img{max-width:100%;height:425px;object-fit:contain}figcaption{font-weight:700;margin-top:4px}
table{border-collapse:collapse;width:100%;font-size:20px}td,th{text-align:left;padding:9px 14px;border-bottom:1px solid #b9b4a4}th:last-child,td:last-child{background:#ffc90e;font-weight:700}.dense .wide{margin-top:20px;font-size:19px;max-width:none}
.frame{display:flex;gap:10px;height:170px}.sweep{width:120px;background:#fff;border:3px solid #15130c}.sweep svg{width:100%;height:100%;display:block}.key .w:before{height:4px;vertical-align:middle;background:#15130c}.bytes{flex:1;display:flex;gap:5px;background:#fff;border:3px solid #15130c;padding:10px}.bytes i{flex:1;position:relative}.bytes i:before,.bytes i:after{content:"";position:absolute;left:0;right:0;height:16px;background:var(--c);top:calc(112px - var(--g)*24px)}.bytes i:after{top:calc(50px - var(--g)*20px)}.d{--c:#15130c}.c{--c:#b3261e}.p{--c:#d99f00}
.key{display:flex;gap:30px;margin:12px 0 28px;font-size:18px}.key span:before{content:"";display:inline-block;width:16px;height:16px;background:var(--c);margin-right:8px}
.chartrow{display:grid;grid-template-columns:560px 1fr;gap:56px}.chart{display:flex;gap:36px;align-items:end;height:400px}.grp{flex:1;text-align:center}.grp p{border-top:3px solid #15130c;padding-top:8px;margin:0}.bars{display:flex;gap:6px;align-items:end;height:300px}.bars div{flex:1;position:relative}.bars b{position:absolute;top:-30px;left:0;right:0}.a{background:#15130c}.b{background:#d99f00}.lg i{display:inline-block;width:16px;height:16px;margin-right:6px}.lg i+i,.lg .b{margin-left:14px}.chartrow .facts p{margin-bottom:14px}.small{font-size:18px}
.arch{display:grid;grid-template-columns:1fr 130px 1.3fr;align-items:center;margin-bottom:34px}.arch>div{background:#fff;border:3px solid #15130c;padding:20px;min-height:210px}.arch>b{text-align:center;background:#ffc90e;padding:12px 0}.arch p{margin-bottom:6px}
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.steps div{background:#fff;border-top:8px solid #15130c;padding:18px;min-height:290px}.steps .done{background:#ffc90e}
.big{display:grid;grid-template-columns:repeat(3,1fr);gap:36px;margin-bottom:26px}.big b{font-size:88px;line-height:1.15}.src li{margin-bottom:16px}
.cover{background:#ffc90e;display:grid;place-items:center;align-content:center;gap:50px;padding:0}.nameboard{border:8px solid #15130c;padding:36px 90px;text-align:center}.nameboard p{font-size:76px;font-weight:800;margin:0;line-height:1.35}.nameboard h1{font-size:76px;margin:0;line-height:1.2}.nameboard .sub{font-size:32px;font-weight:600;margin-top:14px}.team{text-align:center;font-size:24px}.team p{margin:0 0 4px}`;
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Dikhti Awaaz, Team Aprajita</title><style>${css}</style><body>${slides.join('')}</body></html>`;
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.setContent(html);
const bad = await p.evaluate(() => [...document.querySelectorAll('section')].filter((s) => { const n = s.querySelector('nav'), lim = (n ?? s).getBoundingClientRect()[n ? 'top' : 'bottom']; return [...s.querySelectorAll('.body *')].some((e) => e.getBoundingClientRect().bottom > lim - 4 || e.getBoundingClientRect().right > 1280); }).map((s) => s.id));
console.log(slides.length, 'slides; overflowing:', bad);
await p.pdf({ path: `${root}submission/Aprajita-HackGround-DikhtiAwaaz.pdf`, width: '1280px', height: '720px', printBackground: true });
if (process.env.PREVIEW) for (const [i, s] of (await p.locator('section').all()).entries()) await s.screenshot({ path: `${process.env.PREVIEW}/s${String(i + 1).padStart(2, '0')}.png` });
await b.close();
