# Responsive repair — 2026-10-03

Rickie reported incorrect proportions in a real Chrome window around 2311 × 1135 CSS pixels. Browser zoom and visual viewport scale were 1. The report reproduced a site defect: the homepage and its background stopped growing at 1600px, leaving visible blank side bands. A separate 1280px check also found the last note card extending roughly 26px below the footer divider.

## Changes

- The homepage fills the available width; reading pages retain bounded text columns.
- Desktop cards use content-sized grid rows. Stagger and rotation remain, while the footer follows the tallest content instead of a fixed-height stage.
- The photographic background fades into the paper color at its lower edge instead of ending at a hard seam.
- Mobile headline/navigation spacing fits a 320px viewport. Tablet notes use two columns through 1000px and retain a consistent photographic crop.
- Image dimensions come from the actual assets: OpenYak 1440 × 960, doXmind 1600 × 1000, editorial photographs 720 × 400. Project detail figures reserve the correct ratio before loading.
- Desktop padding reserves room for rotated corners. Independent testing caught and reproduced an intermediate defect where pressing Right on doXmind moved it left, and Up on OpenYak moved it down; both originated outside the drag bounds.

## Verification scope

Chrome through built-in Computer Use checked every primary route at 21 widths: 320, 390, 600, 601, 768, 850, 851, 1000, 1001, 1180, 1181, 1280, 1300, 1301, 1440, 1487, 1600, 1601, 1920, 2311 and 2560px. Heights were 844px below 600px and 1000px otherwise. Six additional homepage cases cover 667 × 375, 844 × 390, 1024 × 600, 1280 × 720, 1920 × 1080 and the native 2311 × 1135 window at scale 1 / DPR 1.

The 189-case matrix checks horizontal overflow, text box overflow, transformed card polygon intersections, footer clearance, visible text occlusion and loaded image dimensions. It is a geometric regression probe, not proof of every possible rendering. Screenshots were separately inspected for all nine pages at 320 and 1440px, with additional homepage breakpoint/wide captures and independently scrolled lower-page views. Evidence lives in `docs/qa/responsive-repair/`.

The prior four-width matrix did not check card overlap or the reported wide composition. Its initial pass must not be interpreted as an all-size design pass. Existing source/reference comparisons are retained as history; the new responsive evidence supersedes their responsive conclusions.

## Result

All 189 matrix cases passed the recorded geometry checks; the homepage rows were rerun after the final rotation-padding change. All six landscape cases passed. All five default card positions are within the existing drag bounds at every tested desktop width. Browser warning/error logs were empty.

An independent reviewer reproduced the original defects and the intermediate keyboard-direction bug, then verified the repairs at 1181/1280px, full-width 2311px, the 601px hero, 851px lower notes and a natively scrolled 320px footer. A pointer drag moved OpenYak 30 × 35px without navigation; Reset restored all five cards to zero translation. No remaining P1/P2 was found within this recheck. The reviewer's temporary tab was closed and its viewport override reset.

`mise exec -- npm run check` reported 0 errors, warnings or hints. Production build passed. `mise exec -- npm test` passed 9 routes, 14 HTML pages and 126 local targets. `git diff --check` passed. The retained preview serves built output; its viewport override was removed and only the coordinator's result tab remains.

Current source/runtime comparison is `docs/qa/responsive-repair/reference-comparison.jpg`; both panels are 1487 × 1058 with no scaling before composition. The current footer follows content below the cards and can sit below the first viewport. This is an intentional consequence of replacing the fixed-height composition.

User design acceptance, physical-device/Safari coverage and publication remain outside this local verification result.
