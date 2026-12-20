# Rickie Lin — personal website

A personal desk for software, questions, and writing. English static website built with Astro, TypeScript, local fonts, and Markdown content. Ten main routes: studio home, paper desk, Work and two project studies, Notes and three essays, and About.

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

`npm test` checks the built static routes, metadata, image alternatives, local links/assets, compatibility redirects, private-source reference leaks, journal navigation, the five postcards, rail puzzle and camera geometry. Interactive and visual verification receipts are in `design-qa.md` and `docs/verification.md`.

To check focus with mouse, keyboard, touch and forced colors, run the following against the built preview in a separate terminal with Chrome and Playwright CLI installed. The check needs WebGL to exercise the projected controls.

```sh
playwright-cli --session=studio-focus open http://127.0.0.1:4321/ --browser=chrome
playwright-cli --session=studio-focus run-code --filename=scripts/check-focus.js
playwright-cli --session=studio-focus run-code --filename=scripts/check-phone.js
playwright-cli --session=studio-focus close
```

On touch screens, swipe horizontally across the desk to look around. Tap the lamp to switch it, or begin a drag vertically on the shade to adjust its aim.

## Maintain content

- `src/content/projects/*.md`: project case studies, summaries, links and source-grounded role descriptions.
- `src/content/notes/*.md`: essays and article metadata.
- `src/data/profile.ts`: public biography and contact details.
- `src/content.config.ts`: validated content schemas.
- `src/pages`, `src/layouts`, `src/components`: route and shared presentation code.
- `src/styles`, `src/scripts`: visual system and progressive desk interaction.
- `public/images`: optimized assets; see `docs/assets.md` for provenance.

Keep claims tied to demonstrated source history. Do not add private repository URLs or conversation links to public content. Generated photographs are decorative, never represented as Rickie's photography. Fonts are bundled locally; the site has no analytics, cookies, external form service, or runtime API dependency.

Drag horizontally to turn through the coastal studio. The browser loads Three.js as a separate local asset. A WebGL camera and CSS perspective share one coordinate system (1672 × 941 at the back wall, eye at z = 1304.16). The monitor, laptop, desk lamp and Bit are solid models. HTML controls follow the moving parts for keyboard access and direct links. The laptop draws its current project onto the glass, so nearer objects can cover it. The illustrated room remains usable without WebGL or after context loss. GitHub Pages only needs the built static files in `dist/`.

Arrow keys and the on-screen controls adjust the angle. The monitor button faces the desk again. Pick a document to zoom into the monitor. Close or press Escape to return to the same view. The train opens a three-route rail puzzle. Look toward the water to focus on the view. Tap the lamp to switch it or drag its shade to aim it (arrow keys when focused). Lamp state lasts for the tab session. Use the monitor power button for sleep, the orange laptop hinge to fold it, the closed lid to reopen it and the selector to browse projects. Opening a project wakes the main screen. Tap Bit for introductions. Without JavaScript the same icons link directly to their destinations. On the paper desk at `/desk/`, drag a red pin to move a postcard, use the reset control to restore positions, or follow the card to its chapter.

About, Work and Notes are bookmarks in one illustrated journal. Use the arrows to turn a leaf, swipe on touch devices, or follow a contents entry. Contact opens the last About spread. The project cover and final page both open the original screenshot. Escape closes the enlargement before closing the journal. Prose is rendered in the static HTML and grouped into spreads using measured paragraph heights. Extra-long paragraphs remain scrollable. Each entry selects its cover using the `illustration` field. The project’s `relatedNote` points to a note slug. Keyboard navigation and reduced-motion preferences are supported. Every primary page is usable without JavaScript.

## Deployment

GitHub Pages publishes built `dist/` through `.github/workflows/deploy.yml`. A push to `main` or a manual run performs a locked `npm ci`, type/content checks, the production build and the static-site tests before uploading the Pages artifact. Only a successful build on `main` can deploy to the `github-pages` environment. The separate `check.yml` validates pull requests and manual checks without publishing.

The repository's Pages source must be **GitHub Actions**, not the legacy `main` root. The user-site URL is https://rickieplin.github.io/; no repository-name base prefix is needed. This follows the [Astro GitHub Pages deployment model](https://docs.astro.build/en/guides/deploy/github/).

Publish only the designated `main` branch after applicable user authorization; temporary agent branches stay local. Consult the deployment run and live site to establish release success rather than treating a push as proof of deployment. To roll back, restore a known-good Astro source revision on `main` while retaining the deployment workflow, then rerun the same checked build/deploy workflow. Restoring the pre-Astro legacy commit alone is not compatible with this pipeline. Do not point Pages at unbuilt source.

## License

Site writing and design: all rights reserved © Rickie Lin. Dependencies and referenced product assets retain their respective licenses.
