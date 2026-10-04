# Repository guidance

This is Rickie Lin's English personal website, implemented in Astro with static output. Read `README.md` for commands and `docs/acceptance.md` for the product boundary.

Use the Node version pinned by mise. Run `mise exec -- npm run check`, `mise exec -- npm run build`, and `mise exec -- npm test` after meaningful changes. Browser-check layout and interaction changes. Do not substitute a passing build for visual or functional verification.

Content lives in validated Markdown collections. Preserve source-grounded project claims, article viewpoints, accessible navigation, reduced-motion behavior and the no-JavaScript reading experience. Keep private research outside the repository. Decorative image provenance belongs in `docs/assets.md`.

This repository was rewritten from a legacy vanilla site. Do not restore its fake contact form, access-control redirect, preloader, or old news feed. Legacy public URLs have explicit compatibility routes.

Agent task branches stay local. No push, PR, Pages setting change or deployment without the user's applicable authorization. GitHub Pages must publish built `dist/`, not these source files. The deployment workflow checks, builds and publishes `dist/` from `main`; pull-request checks do not publish. Pages uses the GitHub Actions source.
