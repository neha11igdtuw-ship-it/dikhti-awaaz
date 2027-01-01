# Dikhti Awaaz · दिखती आवाज़

Station announcements you can see. A 2-second chirp played before a loudspeaker announcement carries its meaning; a web page on any nearby phone hears it and shows it in the reader's language, without internet.

**Live prototype:** https://neha11igdtuw-ship-it.github.io/dikhti-awaaz/

Made by Team Aprajita (Neha, Varsha) for HackGround India 2.0.

## Run
```bash
npm start
```
Open http://localhost:8790. There is nothing to install or build. On a wide screen you see the station desk, the sound and the phone together. On a phone you see the passenger view; `?view=station` opens the desk.

A phone's microphone only works on an `https` address, so host the `app` folder on any static host to try it with real phones.

## Test
```bash
npm test          # modem, messages, one hour of simulated crowd noise
npm run bench     # delivery rate in the simulated hall; NOHOP=1 turns note hopping off
```
Browser checks need Playwright and Chrome: `PLAYWRIGHT=/path/to/playwright/index.mjs node e2e/run.mjs`

## Results (simulated hall, 100 messages per cell, played once)
Crowd level is relative to the chirp.

| Echo | 10 dB quieter | 5 dB quieter | Equal | 5 dB louder | 10 dB louder |
|---|---|---|---|---|---|
| 1 s | 100% | 100% | 100% | 100% | 99% |
| 2 s | 99% | 99% | 100% | 100% | 92% |
| 3 s | 98% | 97% | 97% | 91% | 40% |

No wrong message was accepted in these 1,500 trials.

## How it works
- `app/message.js`: an announcement is 7 bytes of facts (train, event, platforms, delay, time), not words.
- `app/modem.js`: sweep to wake the phone, then 17 bytes as tone pairs at 1.4 to 5.2 kHz, hopping across bands to escape echo.
- `app/rs.js`: Reed-Solomon repair. A CRC-16 must also pass or nothing is shown.
- `app/hall.js`: the simulated station used by the demo and the benchmark.

## Limits
- Not yet tried through a real speaker, room or phone microphone. The microphone code is tested with a recorded hall fed in as the stream.
- Anyone can play a fake chirp. Old recordings are refused, but messages are not signed yet. Do this before any public use.
- The page must be open and listening. iPhones cannot vibrate from a web page.
- A phone whose clock is more than 10 minutes wrong treats live messages as old.
- Native speakers have not checked the translations.

## Deck and video
`node deck/make.mjs` (set `DEMO_URL` to add the hosted link) and `node e2e/video.mjs`, both with `PLAYWRIGHT` set as above. The video needs ffmpeg.

No third-party code runs in the app. Train names are real; announcements are made up. Developed with AI assistance (Claude Code).
