# Local website verification — 2026-10-03

**Local responsive repair verified in the stated Chrome test scope. User Product Acceptance and publication are pending.**

The earlier matrix checked overflow, headings and image loading at four widths. It did not establish correct proportions or absence of overlap at other widths. Fresh 2311px and 1280px checks disproved that broader conclusion; the historical checks below remain valid only for their stated scope. The repair now passes a nine-route, 21-width geometry matrix (189 cases), six additional homepage landscape cases and fresh screenshot review. The final homepage matrix was rerun after the independent reviewer found and we fixed an initial drag-bound direction defect. See `docs/responsive-repair.md` for the current result.

The candidate implements the selected paper-desk design with nine English routes, two repository-grounded project cases, three adaptations of Rickie's approved manuscripts, About, a custom 404, real email contact, and four legacy URL redirects. `/index.html` remains a working static homepage alias with canonical `/`.

## Checks actually run

| Check | Result |
| --- | --- |
| `mise exec -- npm run check` | 0 errors, 0 warnings, 0 hints |
| `mise exec -- npm run build` | Static output generated successfully; 10 page routes plus 4 public compatibility HTML files |
| `mise exec -- npm test` | 9 primary routes, 14 HTML files, 126 local link/asset targets, metadata and redirects passed |
| `git diff --check` | Passed |
| Browser layout matrix | All 9 routes × 360/390/768/1440px: no horizontal overflow, expected heading and no failed images |
| Desktop desk interaction | Pointer/keyboard movement, drag/click separation, bounds, reset and ordinary navigation passed |
| Reading/navigation | Work, Notes, both projects, essays, related reading, About, refresh, legacy project redirect and mailto target checked |
| Accessibility behavior | Visible 3px keyboard focus; skip-link bypasses navigation; reduced-motion preference stops transitions/smooth scrolling; content and native links remain usable with JavaScript disabled |
| Browser runtime | No site warnings/errors observed in the production route/navigation checks |
| Design QA | Source and runtime inspected together; initial typography, overlap and reset-control findings fixed; `design-qa.md` passed |

Browser evidence is in `docs/qa/`. The final preview serves built `dist/`, not the development server. Some intermediate full-page captures repeated viewport tiles; those were rejected and excluded from final visual proof. The desktop pair uses matching 1487 × 1058 pixels; responsive proof includes viewport-sized and actual scrolled lower-page captures.

## Independent review

A separate verifier who did not implement the site independently checked public source histories and the selected manuscript versions. The reviewer found no unsupported contribution, metric, release-readiness, personal-credential or publication claims, and no private source links in page content.

The verifier reran the output crawler and used a separate live HTTP/HTML parser against the production preview for all nine routes, image/link targets, one main/h1, the four redirects, index alias and custom 404. It independently operated Chrome at desktop and 390px: pointer drag, bounds, Arrow/Home, reset of all five cards, mobile doXmind-to-essay navigation, refresh, lower article/footer reading and contact target all passed. The warning/error log was empty. The verifier's temporary browser tab was closed and its viewport override removed.

The original independent verdict applied to its stated sample. In the new review, a separate verifier reproduced the wide gutters, confirmed the 1280px footer repair, and found an intermediate keyboard-direction defect at 1181/1280px. After rotation clearance was fixed, Arrow/Home/reset and pointer drag passed. Fresh 2311px wide, 601px hero, 851px lower notes and 320px lower/footer views were inspected; no remaining P1/P2 was found within that recheck. The verifier closed its temporary tab and reset the viewport. This does not grant Product Acceptance or deployment.

## Content boundaries

- OpenYak: contributor scope and v2 alpha, supported by public project source/history; local storage does not imply offline model inference.
- doXmind: current local Markdown editor, with one Markdown file as the document; contributor/co-author distinctions preserved. Public release availability was checked; this task did not rerun the doXmind application itself.
- Essays: preserve the approved arguments; unverified event details, social publication claims and unnecessary third-party health anecdotes removed. English wording remains subject to Rickie's editorial acceptance.
- Generated photos are decorative. Product figures are real demonstration screenshots, identified as such. No private conversation or private repository links are shipped.

## Remaining limits

Chrome responsive emulation is not a physical touch-device, Safari or full screen-reader audit. The dependency audit reports one unpatched upstream cache advisory represented by two package entries; the reviewed static deployment does not exercise that shared authenticated-cache path. See `docs/dependency-review.md` for the exact finding and applicability analysis.

At the original local handoff, the task branch had not been pushed or deployed and CI only checked the website. Rickie subsequently authorized pushing `main` and explicitly approved switching GitHub Pages to Actions and publishing the new site. `.github/workflows/deploy.yml` now builds and validates `dist/` before deployment; the live deployment run is the evidence for publication. The temporary task branch remains local.

## Preview lifecycle

Open http://127.0.0.1:4321 while the local preview service is running. To restart from this checkout:

```sh
mise exec -- npm run build
mise exec -- npm run preview -- --port 4321
```

Astro runs this preview as a managed background service. Stop only this checkout's service with `mise exec -- npm exec -- astro preview stop`. The coordinator retained one Chrome result tab for Rickie; temporary verification tabs and the development server were closed.
