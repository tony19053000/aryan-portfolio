# Aryan Kumar — Portfolio

A static personal portfolio with a minimalist view and an animated Ben 10 / Omnitrix view. **Development is ongoing:** the next owner should verify all personal/project data, test the interactions, and make preference changes before publishing.

- **Website repository:** https://github.com/tony19053000/aryan-portfolio
- **Current handoff/default branch:** `backup-2026-11-28` (the name is historical; it contains the 3 December 2026 work).
- **Companion reference repository:** https://github.com/tony19053000/aryan-workspace
- **Detailed continuation and troubleshooting:** [docs/HANDOFF.md](docs/HANDOFF.md)
- **Aryan’s clone/transfer prompt:** [docs/ARYAN_CODEX_PROMPT.md](docs/ARYAN_CODEX_PROMPT.md)

## Run locally

Requires **Python 3** to serve the website. Node.js 20+ and npm are recommended for checks and static HTML generation. No npm packages or build step are required.

```bash
git clone --branch backup-2026-11-28 https://github.com/tony19053000/aryan-portfolio.git
cd aryan-portfolio
npm run dev
```

Open **http://localhost:4173/**. Keep that terminal running. Stopping it stops the website; `ERR_CONNECTION_REFUSED` usually means the server is no longer running. Localhost links work only on the computer running the server.

Without npm, run:

```bash
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

The website repository is public. The optional companion reference repository remains private and requires access; it is not needed to run the website. Aryan can use [the Codex prompt](docs/ARYAN_CODEX_PROMPT.md) to transfer the current snapshot into his own repository with a fresh Git history.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | Choose Minimal or Ben 10; entry dial opens on hover and holds Swampfire until pointer leave |
| `/minimal/` | Minimal portfolio |
| `/pokemon/` | Main Ben 10 portfolio; the older Pokémon route name is retained |
| `/omniverse-watch-2d.html` | Standalone Omniverse watch and hologram selector |
| `/current-omnitrix-3d.html` | Standalone classic 3D watch experiment |
| `/mission-archive-concepts.html`, `/mission-archive-holograms.html` | Design studies, not the main portfolio |
| `/*-size-study.html` | Alien/card size comparisons preserved for reference |

## Editing guide

| Change | Files |
| --- | --- |
| Name, contact details, résumé, socials, education, achievements, certificates, projects | `dist/data.js` |
| Home chooser, loading sequence and route initialization | `dist/app.js`, `dist/home.css` |
| Minimal theme | `dist/minimal.js`, `dist/minimal.css` |
| Ben 10 page markup, skill/alien assignments, experience entrance | `dist/pokemon.js`, `dist/pokemon.css` |
| Classic hero watch and scroll achievements | `dist/assets/omnitrix/hero-watch-3d.js`, `achievement-dial.js`, related CSS |
| Tools dials and rotating certificates | `dist/assets/omnitrix/tools-learning.js`, `tools-learning.css` |
| Shared Omniverse portraits and hologram motion | `dist/assets/omnitrix/omniverse-ring.js`, `omniverse-projection.js` |
| Mission/project carousel | `dist/assets/omnitrix/mission-carousel.js`, `mission-carousel.css` |
| Background music and round mute icon | `dist/assets/omnitrix/theme-music.js`; icon CSS at the end of `dist/home.css` |
| Script/style loading order and cache versions | `scripts/index.template.html` |

`dist/` contains the editable source and deployable site, not disposable build output. Do not delete it or replace it with a new framework scaffold.

## Checks and generated HTML

After changing content, page markup, or script/style references:

```bash
npm run prerender
npm run check
git diff --check
```

The prerender command updates `dist/index.html`, `dist/minimal/index.html`, and `dist/pokemon/index.html`. Change `scripts/index.template.html` for shared references; direct edits to generated HTML will be overwritten. Browser behavior still requires manual testing; syntax checks do not prove that animation or sound is working.

## Current interaction settings

- Entry loading screen: **2 seconds**, then a short fade; “IT’S HERO TIME…” and a small progress bar.
- Music: starts from the opening on each fresh entry, then repeats the selected instrumental phrase. Previous mute choices are ignored. The round mute control appears only after loading. Native audio volume is **100%**.
- Skills light transition, field experience entrance, and Tools/Certifications entrance: **once per page load**, not every scroll back.
- Skills scroll hold: **750 ms** after the light fade.
- Certificates: **2-second cycle**, comprising approximately **1.67 seconds stationary + 0.33 seconds rotation/text transition**. First rotation begins 350 ms after opening.
- Missions: one project at a time, automatically changes every **3.75 seconds** while visible. Opening a project dialog pauses advancement. Reduced-motion settings change automatic animations.

## Audio: read this before changing volume

The instrumental is **“Ben 10 Theme on Guitar” by Niall Stenson**, selected by the owner: https://www.youtube.com/watch?v=9a9S8DyNOC4.

The active file is `dist/assets/audio/ben10-guitar-intro-loop-loud.mp3`. Its opening plays once; the `ended` handler returns to **7.111 seconds**, so later passes repeat the prepared phrase. It is music, not synthesized speech or an AI voice. See [audio credits](dist/assets/audio/CREDITS.txt).

A serious low-volume issue was outside the website: on this Linux machine, Chrome’s PipeWire stream had an additional scalar gain of **0.0625**, later **0.25**, even though the normal mixer and channel volumes displayed 100%. Restoring that stream’s scalar to **1.0** made measured website output match direct playback. Stream IDs change; do not reuse recorded IDs. This machine-specific fix is not bundled into the website. See the exact diagnostic procedure in [the handoff](docs/HANDOFF.md#audio-troubleshooting).

Browsers can block sound without a user gesture. Enter via the Ben 10 chooser button; if directly opening `/pokemon/` blocks sound, the music button after loading lets the visitor start it. A website cannot override browser autoplay policy.

## Hosting and attribution

Serve **`dist/` as the web root** on static hosting, with normal directory index support. Keep assets and paths together. A domain-root deployment fits the current absolute `/assets/...` links; hosting under a project subpath requires adjusting paths. GitHub source upload is separate from publishing a live website.

Preserve `dist/assets/aliens/CREDITS.md`, `dist/assets/audio/CREDITS.txt`, and vendored library licenses. Character artwork and music remain the property of their owners; no blanket redistribution or public-use license is supplied by this repository. Verify appropriate usage before public deployment.

This handoff does not certify portfolio claims, external project functionality, mobile behavior on all devices, or production readiness. Start with the checklist in [docs/HANDOFF.md](docs/HANDOFF.md).
