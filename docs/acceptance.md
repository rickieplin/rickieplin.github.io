# Personal website v2 — scope and acceptance

Owner: Rickie Lin. Delivery: local preview of a complete English personal website. No remote publication is authorized in this iteration.

## Product contract

Personal brand, interests and thinking. Themes: technology in the AI era; personal growth; human collaboration. Selected visual: displayed option 1, Open Desk, at docs/design/selected-homepage.png. Warm ivory desk, editorial serif typography, vermilion accent, two movable project cards above three photographic note cards. Preserve its hierarchy, object placement, tactile character and spaciousness. Replace illustrative mock product previews and ungrounded mock copy with source-backed content. Render real HTML text and controls.

Nine primary routes: /; /work/; /work/openyak/; /work/doxmind/; /notes/; /notes/freedom-to-keep-building/; /notes/where-your-data-goes/; /notes/the-things-we-cant-price/; /about/. Add a useful 404 page and compatibility redirects for /about.html, /project.html, /consulting.html, /contact.html. The generated /index.html is the static homepage itself and remains a working alias with canonical /; it is not a separate redirect. Contact is a real email link, not a simulated form.

Content: two project case studies grounded in repository source/contribution history; three English adaptations of the user's prior manuscripts. Preserve viewpoint and uncertainties; do not invent metrics, credentials, authorship, publication dates, customer stories or shipped status. About represents confirmed interests and public biographical details. Private repos remain private; do not publish private source code or private conversation links on public pages.

## Interaction contract

Desktop: all five paper cards are clickable; fine-pointer users may drag cards within bounded space using a dedicated drag handle. Small accidental pointer movement must not eat clicks. Dragging must never activate the link. A visible reset arrangement control restores positions. Keyboard and touch users can navigate every page without dragging or hovering. Mobile uses a natural, legible stacked layout. Motion respects prefers-reduced-motion. Scroll and keyboard navigation remain native.

## Acceptance evidence

- All nine primary routes render meaningful source-backed content; direct URL load and refresh work from static output.
- Internal links, image assets, fonts and compatibility redirects resolve. No empty links, fake form success, placeholders or debug UI.
- Capture and inspect layout at 360, 390, 768 and 1440 CSS px. No page overflow, clipped content or overlapping controls. Capture full desktop reference comparison at the reference ratio, normalized for display density.
- Verify main navigation, work/notes indexes and details, related-reading links, contact link, keyboard focus, drag/click separation, drag bounds and reset.
- Reading pages have readable line lengths and hierarchy. Focus indication and reduced-motion behavior are observable. Main content remains available without JavaScript.
- Production build and TypeScript/content checks pass. Deterministic site check audits output routes and local links/assets. Browser console contains no site-caused runtime errors.
- Reference and implementation must be compared side by side in one image. Record fonts, layout, colors, images and copy in design-qa.md. Fix material P0/P1/P2 issues and capture the result again.
- Independent verifier is a different agent/context from implementation. Verifier checks content claims, route/accessibility behavior and visual evidence against this contract, with remaining limitations stated.
- User gives final Product Acceptance. Build success or independent verification alone is not Product Acceptance or deployment.

## Delivery boundary

Static site, local task branch/worktree, source, production build, local preview, content maintenance README, verification receipts and reproducible checks. No login, database, CMS, comment service, newsletter, analytics, AI chatbot, sound, external form service or 3D engine. The initial delivery was local only. On 2026-10-03, Rickie explicitly authorized pushing the verified work to `main` and approved switching GitHub Pages to Actions and publishing the new site. This supersedes the initial no-push/no-deployment boundary for this release. Temporary agent branches remain local; no PR or unrelated repository permission change is authorized. Design assets are production inputs; generated decorative imagery must not be labeled as personal photography or actual product screenshots.

## Team ownership

Coordinator: repository setup, integration, assets coordination, browser QA, final receipt. Frontend builder: Astro layouts/pages/components/styles/interaction scripts. Content researcher/editor: Markdown projects/notes, profile data and private evidence. Raster asset producer: image generation/inspection/optimization only. Independent verifier: read-only contract review and written findings after build; no fixing own verification target.
