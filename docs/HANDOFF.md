# Development handoff — 3 December 2026

## Status and first steps

The owner is handing this portfolio to a friend for **continued development**, not declaring it production-complete. The friend will check the data and make changes to taste. Preserve the current direction until the friend chooses what to change. This document supersedes November continuation notes about unfinished proposals or a prohibition on adding audio: the owner subsequently requested and approved the current loading/music work.

1. Clone the `backup-2026-11-28` branch of `tony19053000/aryan-portfolio`. This is also the current default branch, despite its old name.
2. Read `README.md` and this document. Start the server with `npm run dev`; visit `/`, `/minimal/`, `/pokemon/`, and the standalone watch pages.
3. Verify `dist/data.js` with Aryan. `sampleContent` is currently `false`; that is a display flag, **not independent evidence that every claim, date, link, or certificate is correct**.
4. Test the current interactions before editing. Note which changes are data corrections, preference changes, and actual defects.
5. Change editable source, run prerender and checks, then inspect in a real browser. Avoid replacing the static implementation with a framework just to make small edits.
6. Push future work without rewriting history. Existing project guidance keeps site work on `backup-2026-11-28`; do not merge into site `main` unless the owner explicitly wants that. The source website repository is public; the companion reference repository remains private. For Aryan’s own new repository, use docs/ARYAN_CODEX_PROMPT.md to create a fresh main branch and initial snapshot commit rather than importing upstream history.

## Aryan’s repository transfer

Use [docs/ARYAN_CODEX_PROMPT.md](ARYAN_CODEX_PROMPT.md) as the copy-paste prompt. It clones the latest source branch, reads this handoff, asks for Aryan’s empty destination repository and real author identity, creates a clean snapshot with fresh Git history, pushes his main branch and verifies it, then asks Aryan what to change next. Existing source history is not rewritten. All file-level attribution and licenses are preserved.

## Data verification checklist

`dist/data.js` holds the name, role, location, email, résumé, social links, education, skills, competitive programming data, experience, projects and certifications. Check:

- Spelling, role and education dates; intended profile image.
- Contact email, résumé sharing permissions, GitHub/LinkedIn links, and placeholders/null values.
- ONGC Tripura Asset role/dates and the budget analysis, dashboard and reporting descriptions.
- Competitive programming ranks, ratings, problem counts and profile links.
- Each of the four projects: title, description, technologies, screenshot, details dialog, live demo and source URL.
- Each certificate: exact course title, issuer and whether a public certificate URL is desired. Current names include Deloitte, Goldman Sachs, Tata and Python/Pandas/NumPy learning.
- Consistency between Minimal and Ben 10 themes. Some theme-specific copy and skill mappings are in `dist/pokemon.js` or `dist/minimal.js`, so not every visible string comes from the data file.

The removed Leadership section should not be restored simply because older audit snapshots contain it. The `/pokemon/` path is a legacy name; its current design is Ben 10. If renaming it, update entry links, route detection, generated route output, internal links and hosting together.

## Architecture and asset locations

The site is plain HTML/CSS/JavaScript with local assets and locally vendored Three.js. Python only serves files. Node is used for developer scripts. No installed npm dependencies are needed.

- `dist/app.js`: home markup, entry hover dial, loading screen, route setup, contact helpers.
- `dist/home.css`: chooser appearance, loader, animated dots/progress bar, round music control. Later rules override earlier ones; inspect the cascade before appending another override.
- `dist/pokemon.js`: Ben 10 markup and initialization, tools-to-alien mapping, skill alien list, experience casing/shutter entrance, project dialogs. It calls each feature initializer and collects cleanup callbacks.
- `dist/pokemon.css`: page styling and experience casing. Several iterative override blocks exist; broad refactors need visual comparison.
- `dist/alien-sprites.js`, `dist/alien-animation.js`, `dist/assets/aliens/`: pixel roster, animation logic and artwork.
- `dist/assets/omnitrix/hero-watch-3d.js`: main continuous classic watch scene. Related `hero-watch.js`, `hero-watch.css`, `hero-motion.js` and background modules are separate responsibilities.
- `dist/assets/omnitrix/current-watch-3d.js`: standalone classic watch experiment. Do not assume changing it automatically changes the main hero.
- `dist/assets/omnitrix/achievement-dial.js` / `.css`: achievement interface, skills flash and temporary scroll hold. `activationPlayed` prevents replay during the same page load.
- `dist/assets/omnitrix/tools-learning.js` / `.css`: six classic tool dials and the larger certificate watch/text carousel.
- `dist/assets/omnitrix/omniverse-ring.js`: shared alien face portraits and sectors. All faces are intended to face right; preserve the approved Diamondhead spike correction.
- `dist/assets/omnitrix/omniverse-projection.js`: shared hologram expansion/retraction timeline, 660 ms. Standalone preview may retract repeatedly; main Tools section entrance plays once.
- `dist/assets/omnitrix/omniverse-selector.js` / `.css`: standalone Omniverse watch selector.
- `dist/assets/omnitrix/omniverse-band-2d.svg`, `omniverse-face-2d.svg`: editable vector watch designs with/without band.
- `dist/assets/omnitrix/mission-carousel.js` / `.css`: one-project carousel, alien placement/filter, navigation and automatic cycling.
- `dist/assets/mission-concepts/`: supporting approved project alien artwork and studies.
- `design-reference/`: design notes, screenshots, Blender sources and comparisons. Historical screenshots are not the current runtime truth. Blender/GLB files may lag geometry implemented directly in JavaScript.

## Behavior the owner chose

### Entry and loading

The home Ben 10 option uses the same circular classic dial as Tools, with **Swampfire**. Hover opens once and holds the alien; pointer leave closes it. It does not continuously cycle aliens. “Ben” has a capital B.

Clicking Ben 10 uses `history.pushState` and `enterBen10()` within the same document, so starting playback can use the click gesture. The route becomes `/pokemon`. The loader shows “IT’S HERO TIME…” with animated dots and a thin timed progress bar. Duration: 2,000 ms, then 200 ms fade. The bar represents the intro timing, not measured download progress.

Every fresh entry creates a new audio player starting at zero, enabled and unmuted. Old saved mute settings are ignored. During loading the music control is hidden and disabled. It appears only when the loading overlay has been removed. Inside the site the visitor can mute/resume. No automatic replay of the opening when simply toggling mute.

A direct URL/reload can still be subject to browser autoplay restrictions. Do not claim JavaScript can force audible playback without permission. After loading, the round music button is the user-gesture fallback.

### Scroll and watches

- Skills: green flash plays once per page load; hold after the 650 ms fade is 750 ms. Normal scrolling after release. The old repeatedly rearmed behavior was rejected.
- Experience: metal casing enters from the left; shutters reveal the content. The heading, role/date, tools and three notes are inside the metallic frame. Entrance progress is monotonic; returning upward does not close/replay it.
- Tools/certificates: entrance plays once per load. The six tools begin on their normal watch face, then start changing aliens. Certificate watch opens and rotates clockwise; the current certificate is larger/brighter with faint neighbors above/below.
- Certificate timing, latest: 2,000 ms from rotation start to the next rotation start; 330 ms CSS rotation/text transition, approximately 1,670 ms still time. First rotation after opening: 350 ms. Edit both JS and CSS if changing speed again.
- Main headings and subheadings: combined Tools & Certifications heading; small Tool Index and Certifications labels. Do not reintroduce duplicate Learning Archives headings or the underlines under those two small labels.
- Mission Archives: four projects, one card at a time, incoming from the right, 3,750 ms cycle. Tiny quiet line selectors immediately below the card; no Previous/Next/Pause text controls. Hover does not pause automatic cycling. Open dialogs do pause advancement. Alien bodies must remain full at the legs and partly hidden by the card, with no triangular projection ray beneath them.
- Preserve reduced-motion behavior. CSS smooth transitions and automatic carousels may intentionally be disabled there; that is not automatically a broken animation.

## Audio source and implementation

This is **instrumental guitar music**, not a voice assistant, speech synthesis, TTS, or an AI-generated voice. There are no voice-service API keys.

- Recording: **Ben 10 Theme on Guitar — Niall Stenson**.
- Selected URL: https://www.youtube.com/watch?v=9a9S8DyNOC4
- Creator: https://www.niallstenson.com
- Playback code: `dist/assets/omnitrix/theme-music.js`.
- Active audio: `dist/assets/audio/ben10-guitar-intro-loop-loud.mp3`.
- Other MP3/OGG variants in that folder are earlier processing versions retained for handoff/reference.
- Original downloaded recording is preserved as `ben10-theme-source.webm` in the companion workspace repository.
- Attribution/processing details: `dist/assets/audio/CREDITS.txt`.

Processing tools used locally: yt-dlp to retrieve the owner-selected recording, FFmpeg/ffprobe for trimming, joining, encoding and loudness analysis. These are **not runtime dependencies** and were not added as npm packages.

The selected phrase was taken from approximately 7.111–35.675 seconds of the recording, with a short crossfade for its repeating join. The opening was prepended so the file starts from the original beginning. The active MP3 is about 35.55 seconds; after its `ended` event, the native audio element seeks to **7.111 seconds** and plays again, omitting the opening on later passes. The loop phrase is roughly 28 seconds. This native-element replay can have a small seek/restart gap; it is not a sample-accurate Web Audio loop.

The earlier Web Audio implementation was replaced by native MP3 playback to simplify compatibility and visible playback state. Do not assume an older OGG/AudioContext implementation is still active just because its files exist. `initBen10Music(root)` is idempotent per root via a WeakMap; the loader and main initialization must not create two players. `revealBen10MusicControl(root)` reveals the control only after loading. Cleanup removes listeners/player; tab visibility pauses and resumes when enabled.

The native element uses `volume = 1` and `muted = false`. The active louder master targets -9 LUFS; measured after encoding: approximately **-9.56 LUFS integrated, -0.51 dB true peak**. It is already a loud master. Do not repeatedly boost it as the first response to silence.

## Audio troubleshooting

### The hidden Chrome gain problem we actually found

On the owner's Linux/PipeWire machine, normal speaker and Chrome volume read **100%**, but the stream's raw **`Props:volume` scalar** was **0.0625**. Per-channel volume still read 1.0. Later another stream came up at **0.25**. `wpctl get-volume` alone missed that distinction.

Measured from the **speaker output monitor**, not the microphone:

| Test | Approximate RMS |
| --- | --- |
| Direct FFplay clip, audible to owner | -12.2 dBFS |
| Website in regular Chrome with hidden attenuation | -36.1 dBFS |
| Website after restoring scalar to 1.0 | -11.9 dBFS |

That confirmed a real browser/system-output attenuation problem rather than a weak music file. Restoring the active stream fixed that stream. **No persistent system-wide rule or background watcher was installed.** The gain can return on a new stream. The root cause of the reset was not conclusively established; do not claim it is permanently fixed.

### Linux diagnosis procedure

First check the actual site, active asset and playback state. Then:

```bash
wpctl status -n
wpctl get-volume @DEFAULT_AUDIO_SINK@
```

Find the **current** Chrome/Chromium output stream ID in the Streams section. Inspect that ID:

```bash
wpctl get-volume STREAM_ID
pw-cli enum-params STREAM_ID Props
```

Check `Props:volume`, `mute`, `channelVolumes`, `softMute` and `softVolumes`. Old IDs from a previous session must never be reused; they may now belong to another application. Confirm the stream identity with `wpctl inspect STREAM_ID`.

If the owner has asked to restore the browser's volume and the stream is unintentionally attenuated, the temporary fix used here was:

```bash
pw-cli set-param STREAM_ID Props '{ volume: 1.0 }'
pw-cli enum-params STREAM_ID Props
```

This changes an OS audio-stream setting, not website code. Explain that distinction and verify afterward. Do not raise unrelated applications, alter the microphone, or install a permanent gain watcher as an assumed fix.

If measurement is needed, list monitor sources using `ffmpeg -sources pulse`, then record only the named **speaker sink monitor**. Do not use the default input—it may record the microphone. Compare website output with a short direct playback of the same file. The owner confirmed the direct FFplay test was audible. Headless Chrome checks establish decoding/state, not physical speaker audibility; a mock test cannot establish sound output.

Other systems may not have PipeWire or these tools. Use their equivalent application mixer, output device and browser/tab mute settings rather than changing the website volume blindly.

### Browser/file checks

- Verify the local server is running and the audio URL returns 200 with an audio content type.
- Inspect the native `<audio>` element: `paused`, `muted`, `volume`, `currentTime`, `readyState`, `error`, and the `play()` promise result. A playing icon by itself is not proof of audible speakers.
- Autoplay can be rejected when directly visiting/reloading a page. Test entry through the Ben 10 chooser button and the music button after loading.
- Check tab mute, application mixer, output device and raw system-stream gain before re-encoding files.
- Use a new asset filename/cache version when replacing audio. Bump script/style query versions in `scripts/index.template.html`, then regenerate the HTML. Hard-refresh for diagnosis.
- Do not persist mute across fresh entries: that would undo the latest owner request. The button is intentionally unavailable while loading.

## Local server, freezing and caching

`ERR_CONNECTION_REFUSED` happened repeatedly because the local Python server stopped. It was restarted; a detached local server was also used during testing. A server process on the developer's computer does not transfer with a Git clone. The friend must start their own server and keep the terminal running. If port 4173 is occupied, identify the process or choose another port rather than killing an arbitrary process.

For a frozen animation:

1. Check browser console errors and failed network requests first. One missing initialization script can stop later modules.
2. Check whether the tab/section is visible, reduced motion is enabled, or a dialog is open. These conditions intentionally pause some motion.
3. For the one-time entrances, reload to test first entry. Re-entering a section in the same page is deliberately static.
4. For scroll locks, inspect `achievement-dial.js` cleanup (`cancelActivation`, timers and event listeners). Avoid leaving wheel/touch prevention active after the 750 ms hold.
5. Check WebGL availability for the 3D watch; preserve the site's fallback behavior. Test on real devices before declaring mobile performance good.
6. Inspect the cache query versions and regenerate all three route HTML files. Do not edit only one generated page.
7. Check the dynamic source of truth before applying older archived screenshots, notes or sample pages.

## Validation and publication

Run `npm run prerender`, `npm run check`, and `git diff --check`. The check script covers project JS under `dist/` and `scripts/`, skipping vendored libraries. Manually test entry hover, loading/audio, mute visibility, data links, dialogs, scroll release, one-time entrances, rotation direction/timing and all four missions at desktop and narrow widths.

Publishing is separate from GitHub backup. Deploy `dist/` as the root of a static host. Absolute asset links currently assume domain-root hosting; ordinary project-subpath GitHub Pages hosting needs path adjustments. Do not infer a live deployment URL from a successful Git push.

The owner requested public visibility for the source website repository on 3 December 2026. The optional companion reference repository remains private. Choose Aryan’s destination visibility according to his instructions. Preserve asset attribution and library licenses. Verify usage permissions before publishing music or franchise artwork; this codebase supplies no blanket license for third-party material.

## Suggested prompt for the next AI agent

> Continue the existing static Aryan portfolio on branch `backup-2026-11-28`. Read README.md and docs/HANDOFF.md before editing. Development is ongoing: first inspect current pages and verify dist/data.js with me, then make my requested preference changes. Preserve approved behavior unless I ask to change it. Do not scaffold a replacement app. Music starts from zero during the two-second loader on each fresh entry; previous mute is ignored; the round mute button appears only after loading. Audio uses native MP3 playback in theme-music.js. If sound is low, inspect browser/system output and PipeWire Props:volume, not just channel volumes; the previous Chrome stream scalar was 0.0625 or 0.25 despite 100% in the mixer. Never hard-code stream IDs or claim to hear speakers from headless tests. Regenerate HTML, check all project JS, and verify browser behavior after changes. Ask me about factual data you cannot establish; do not invent achievements, dates or project claims.
