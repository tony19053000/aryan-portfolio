# Aryan: copy this prompt into Codex

This transfers the latest website snapshot into a new repository with a fresh commit history. Aryan's destination will have his own initial commit and no imported source commits, branches or tags. The source repository remains available as the reference copy. Keep artwork, music, library licenses and attribution in the files.

Copy everything inside the following block:

```text
You are helping me, Aryan Kumar, take over and continue my portfolio website.

SOURCE
- Public repository: https://github.com/tony19053000/aryan-portfolio.git
- Latest handoff branch: backup-2026-11-28. Clone this branch explicitly; do not assume source main has the latest work.
- Entry instructions: README.md, docs/HANDOFF.md, and docs/ARYAN_CODEX_PROMPT.md.
- The companion tony19053000/aryan-workspace repository is optional private reference material. Everything required to run the website is in the public website repository.

FIRST: GET THE PROJECT AND UNDERSTAND IT
1. Clone the source branch into a new, clearly named reference folder. Do not overwrite an existing project folder.
2. Read README.md and docs/HANDOFF.md fully before editing. Inspect package.json, scripts/, dist/data.js, and the active music/animation modules. Development is ongoing, not production-complete.
3. Give me a short explanation of the app, where data is edited, how it runs, and the important known issues. Do not redesign it yet.

SECOND: CREATE MY OWN CLEAN REPOSITORY
I want a fresh Git history in MY repository: only my new commits, with my real Git author identity. Do not carry across the source repository's commits, authors, branches, tags, GitHub fork relationship, or Co-authored-by trailers. Keep all project files and required attribution/licenses; a fresh Git history is not permission to remove credits or claim authorship of third-party material.

- Check which GitHub account is authenticated; verify the destination belongs to my account, not the source owner's.
- Ask me for my new EMPTY GitHub repository URL. If I have not made one, tell me to create an empty repository without a README/license/.gitignore and send the link. Alternatively, if I explicitly ask you to create it and provide its name/visibility, create it in my account.
- Confirm my Git author display name and email (my GitHub noreply email is fine). If my existing local identity clearly belongs to someone else or is missing, ask me for the correct identity. Do not guess an email or reuse Tony's identity. Configure identity only for the new local repository, not globally.
- Create a separate clean working folder using the tracked file snapshot from the source branch, excluding all .git metadata. A git archive of the checked-out source HEAD extracted into the new folder is a suitable approach. Do not copy an old .git directory and do not make a GitHub fork.
- Initialize a fresh repository with main as its initial branch. Do not delete or rewrite the original source repository. If the destination already has commits, stop and ask for an empty destination rather than force-pushing over existing work.
- Keep the entire static website, media, editable assets, scripts and documentation. Exclude credentials, .env files and local caches. Preserve README/history context as reference; no need to rename the legacy /pokemon/ route during transfer.
- Update the new README repository/clone links to MY destination. Explain that main is the new destination branch; backup-2026-11-28 refers to the upstream snapshot only. Keep links to the upstream reference and credits where appropriate.
- Run npm run prerender, npm run check and git diff --check. The application has no npm package dependencies; Python 3 serves dist/, and Node/npm run development checks.
- Inspect staged files for unexpected secrets and oversized artifacts. Create ONE initial snapshot commit with my confirmed name/email and no extra coauthor trailers.
- Add my new repository as origin and push main normally, without --force or --mirror. Do not push source branches/tags or configure an automatic sync that reimports source history.
- Verify the destination remote and local main hashes match, git log --all contains just the new initial commit, and its author and committer are my confirmed identity. Report my repository link and commit hash.

THIRD: START THE WEBSITE AND ASK ME WHAT TO CHANGE
- Run npm run dev and open http://localhost:4173/. Keep the server running. If a server is already listening, inspect it before starting another or terminating a process.
- Check /, /minimal/, /pokemon/, /omniverse-watch-2d.html and /current-omnitrix-3d.html.
- Read/review the handoff again after transfer and summarize the data verification items and any issues you actually observe.
- Then ask me: “Aryan, what would you like to verify or change first?” Wait for my priorities before making preference changes or inventing content.

IMPORTANT PROJECT BEHAVIOR
- Editable source and deployable files are inside dist/. It is not disposable build output. Do not scaffold a replacement app.
- Content is in dist/data.js, but some theme-specific text/mappings are in dist/pokemon.js and dist/minimal.js. sampleContent=false does not independently verify facts. Ask me to confirm dates, claims, certificates, links and project details.
- Ben 10 is still served at /pokemon/ because the route name predates its redesign.
- Music is “Ben 10 Theme on Guitar” by Niall Stenson, not a TTS or AI voice. The source link, processing details and credits are documented.
- Music begins at zero during each fresh entry's two-second “IT’S HERO TIME…” loader, ignoring previous mute settings. The round music icon is hidden/disabled during loading and appears afterward. Later loops restart at 7.111 seconds. Browser autoplay rules can still require a user gesture.
- Active native MP3 playback is in dist/assets/omnitrix/theme-music.js; audio assets are in dist/assets/audio/. Do not accidentally reactivate an old OGG/AudioContext prototype.
- Low audio on the original Linux machine came from hidden PipeWire Chrome stream scalar gain: 0.0625 or 0.25 despite ordinary/channel mixer levels showing 100%. Restoring the actual active stream Props:volume to 1.0 fixed the measured attenuation. This is an OS/browser issue; it may not exist on my machine. IDs change. Follow docs/HANDOFF.md rather than hard-coding stream IDs, boosting an already-loud file repeatedly, or recording a microphone. Headless/mock tests cannot prove physical audibility.
- Certificate cycle: 2 seconds total, with 0.33 seconds rotation/text movement and about 1.67 seconds stationary; clockwise, first rotation 350 ms after opening.
- Skills light, experience and Tools/Certifications entrances play once per page load. The standalone watch can still retract/reopen. Mission carousel changes every 3.75 seconds while visible; preserve full alien bodies and quiet navigation.
- Respect reduced-motion behavior and asset attribution. Verify appropriate music/art usage before public deployment. A GitHub push is not a live-site deployment.
```
