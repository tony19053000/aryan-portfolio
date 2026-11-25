# Aryan Kumar portfolio

Desktop recreation with two themes: `/minimal` and `/pokemon`.

Run `npm run dev`, then open http://localhost:4173.
No dependency installation or build step is required.

Edit `dist/data.js` to customize the name, personal photo, email, résumé, social links, projects, and experience. Personal links are deliberately unconfigured. Reference project and employment descriptions are sample content, not verified claims about Aryan Kumar. Set `sampleContent` to false and update or remove the reference note in `dist/app.js` once the real content is supplied. The Pokémon experience includes an explicit sound toggle; it starts silent. Source assets originate from the user-provided reference site.

After changing content or markup, run `node scripts/prerender.cjs` to update the static HTML fallback for all three routes. The browser enhances the same content with dialogs and audio controls.
