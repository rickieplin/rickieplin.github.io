# Rickie Lin — personal website

A personal desk for software, questions, and writing. English static website built with Astro, TypeScript, local fonts, and Markdown content. Nine main routes: home, Work and two project studies, Notes and three essays, and About.

## Run locally

The Node version is pinned in `mise.toml`.

```sh
mise install
mise exec -- npm ci
mise exec -- npm run dev
```

Open the URL printed by Astro. Production verification:

```sh
mise exec -- npm run check
mise exec -- npm run build
mise exec -- npm test
mise exec -- npm run preview -- --port 4321
```

`npm test` checks the built static routes, metadata, image alternatives, local links/assets, compatibility redirects, and private-source reference leaks. Interactive and visual verification receipts are in `design-qa.md` and `docs/verification.md`.

## Maintain content

- `src/content/projects/*.md`: project case studies, summaries, links and source-grounded role descriptions.
- `src/content/notes/*.md`: essays and article metadata.
- `src/data/profile.ts`: public biography and contact details.
- `src/content.config.ts`: validated content schemas.
- `src/pages`, `src/layouts`, `src/components`: route and shared presentation code.
- `src/styles`, `src/scripts`: visual system and progressive desk interaction.
- `public/images`: optimized assets; see `docs/assets.md` for provenance.

Keep claims tied to demonstrated source history. Do not add private repository URLs or conversation links to public content. Generated photographs are decorative, never represented as Rickie's photography. Fonts are bundled locally; the site has no analytics, cookies, external form service, or runtime API dependency.

The desktop desk supports optional card dragging, a reset control and ordinary links. On touch screens, content follows a normal reading flow. Keyboard navigation and reduced-motion preferences are supported. Every primary page is usable without JavaScript.

## Publication boundary

This iteration is prepared and verified locally. It has not been pushed or deployed. The existing GitHub Pages site previously served repository-root files; this Astro version produces `dist/`. A separately authorized deployment must configure GitHub Pages to publish the built output through an Actions workflow (or an agreed output branch). Merely pushing these source files is not a deployment procedure.

The included GitHub workflow runs checks only, on pull requests or manual dispatch. It never publishes a package or deploys the website. Temporary agent branches stay local.

## License

Site writing and design: all rights reserved © Rickie Lin. Dependencies and referenced product assets retain their respective licenses.
