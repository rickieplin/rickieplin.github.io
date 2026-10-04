# Dependency review — 2026-10-03

`npm audit` reports two high entries: Astro and its transitive `http-cache-semantics` 4.2.0. They describe one shared-cache advisory, GHSA-ch52-4w7c-c8xp. The upstream advisory and npm registry currently provide no patched release; npm's proposed Astro 2.10.9 downgrade is a breaking historical downgrade and is not applied.

Source: https://github.com/advisories/GHSA-ch52-4w7c-c8xp.

Reachability review: Astro imports this dependency in `dist/assets/build/remote.js` for remote-image build caching. This site uses only local image files and emits static HTML/CSS/JS/assets. It has no server adapter, accounts, authenticated responses or shared user cache. The dependency is not included in the browser JavaScript or deployed static output. The known cross-user response disclosure path does not apply to this deployment model.

This is a scoped assessment, not a claim of a clean dependency audit. Recheck before adding remote image fetching, server rendering or an authenticated service, and update when an upstream fix is available.
