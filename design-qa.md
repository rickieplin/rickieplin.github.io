# Design QA — personal website v2

final result: passed for the sampled Chrome viewports

The original four-width review was insufficient. Rickie reported a boxed composition at 2311px; a new 1280px check also reproduced a note card crossing the footer. Both are fixed by a full-width homepage and content-sized grid rows. The current repair evidence is in `docs/responsive-repair.md` and `docs/qa/responsive-repair/`. Earlier results below are historical, not an all-size pass.

Current verification covers all nine routes at 21 sampled widths (320–2560px), six additional homepage landscape sizes, screenshot inspection, and an independent browser recheck. No remaining P1/P2 was found in that scope. The homepage reserves actual card height, so its footer may require a short scroll instead of being forced into one viewport. Reading columns remain bounded. Current same-size source/runtime comparison: `docs/qa/responsive-repair/reference-comparison.jpg`; native wide result: `home-native-wide.jpg` in the same directory.

In the original reference-sized pass, the two material problems found were resolved: the headline no longer uses an overly condensed serif, and tall cards no longer obscure project previews or the reset control. The five-card desk hierarchy, warm paper surface, photographic decoration, generous left headline, terracotta action, and separate reading pages are implemented as working HTML.

## Original visual truth and capture conditions

- Source: `docs/design/selected-homepage.png`, displayed option 1 selected by Rickie; 1487 × 1058 pixels, no browser/device frame.
- Implementation: `http://127.0.0.1:4321/`, production static preview. Final capture: `docs/qa/home-desktop.jpg`, 1487 × 1058 pixels; CSS viewport 1487 × 1058, devicePixelRatio 1, scroll 0, default card arrangement, no hover/focus state, warm theme.
- Full-view comparison: `docs/qa/comparison-final.jpg`, source left and implementation right in one 2974 × 1058 image. No density rescaling; the final browser capture uses an explicit document-coordinate clip.
- Focused comparisons: `docs/qa/comparison-type.jpg` (headline, body, CTA, handwriting) and `docs/qa/comparison-note.jpg` (label, title, summary, paper edge, image). The full-view thumbnail alone is insufficient to judge text.
- Browser: Rickie's existing Chrome through built-in Computer Use. No Playwright CLI session was created.

## Required surfaces

| Surface | Visible review and result |
| --- | --- |
| Fonts and typography | Libre Caslon Display replaces the initially narrow Instrument Serif. Its broad editorial shapes and two-line headline preserve the reference hierarchy. Self-hosted DM Sans covers UI and reading text, Caveat the small handwritten accents. Project and essay titles remain actual selectable HTML. Minor glyph/line-wrap differences from the generated reference are expected with real fonts; there is no truncation. |
| Spacing and layout | Two projects occupy the upper right, three notes the lower desk; each retains a small paper rotation. Reduced desktop card copy and image heights prevent occlusion. Reset is separated at the footer. The desktop footer is visible; small screens switch to a native reading grid/stack. |
| Colors and tokens | Ivory `#f3eee4`, warm paper `#f7f2e9`, sage doXmind card, dark ink, and terracotta action/labels follow the source palette. Focus uses a visible 3px terracotta outline. Shadows retain tactile separation without covering text. |
| Images and assets | Generated desk and three editorial photographs follow the selected scene, crop and palette. Real project demo screenshots replace the reference's invented UI. Product screenshots are identified as demo content. Phosphor supplies arrows/handles/favicon; no drawn replacement imagery. |
| Copy and content | The reference's illustrative doXmind AI description and unrelated essay blurbs were intentionally replaced by verified product scope and source-faithful summaries. The current doXmind is a local Markdown editor. No invented metrics, sole-author status, publication dates or private conversation links. |

## Comparison history

1. **Initial — blocked (P2).** `home-initial.jpg` and `comparison-initial.jpg`: condensed type changed the main headline's proportions; long summaries enlarged project/notes cards, covered the lower doXmind preview, and put reset text on the growth photograph.
2. **Revision 1 — blocked (P2).** `home-revision-1.jpg`: Libre Caslon Display and shorter summaries improved typography; reset moved to clear footer space. The remaining doXmind/note heights still created overlap and let the growth card cross the footer line.
3. **Revision 2 — passed at the reference size; responsive conclusion later reopened.** `home-desktop.jpg`, `comparison-final.jpg`, and focused comparisons: shorter desktop card sections and revised image ratios clear the images/footer while preserving the five-card composition. The later 2311px/1280px report showed this conclusion did not generalize beyond the sampled layouts.

4. **Responsive repair — passed for the tested scope.** Full-width background, flow rows, consistent tablet image crops and rotation clearance fix the reported problems. `docs/responsive-repair.md` records the fresh scope and remaining limits.

Some intermediate CUA full-page captures repeated their first viewport after developer tools had changed the emulation surface. They were rejected as capture failures, moved outside this repository's final evidence, and were not used to pass QA. Final desktop evidence is an explicit 1:1 clip; responsive evidence uses bounded viewport clips and actual scrolled lower views.

## Original responsive and interaction evidence

- `home-360-viewport.jpg`, `home-390-viewport.jpg`, `home-768-viewport.jpg`, `home-1440-viewport.jpg`: readable navigation, hero and cards at the four agreed widths.
- `mobile-390-lower.jpg`, `mobile-390-bottom.jpg`: actual scroll positions 1688 and 1922; lower note cards and footer are clear and reachable.
- `note-mobile-top.jpg`, `about-mobile-top.jpg`: reading hierarchy and biography at 390px.
- `responsive-matrix.json`: all nine production routes checked at all four widths (36 combinations), no horizontal overflow, expected headings and no failed images.
- Pointer drag moved OpenYak by 70 × 55px without navigation. An extreme drag stayed inside desk bounds; reset restored position. Keyboard arrows moved a card, and native links opened the expected page.
- `keyboard-focus.jpg`: visible skip-link focus. Enter then Tab moves directly to Explore my work, bypassing header navigation.
- Chrome reduced-motion emulation: media query true, computed scroll behavior `auto`, card transition duration `0s`. Preference restored after checking.
- Chrome JavaScript disabled: homepage links/content remained available; a native click opened the complete Freedom essay. JavaScript restored, desk interactivity confirmed.
- Work, Notes, project/essay, related reading, About and legacy project redirect journeys verified. Contact is a real mailto link; no message was sent.
- Production browser warning/error log was empty during the route matrix and navigation checks.

## Follow-up polish and limits

Generated reference letterforms, handwritten mark shapes and photo details are not pixel-identical to the real font/asset implementation; these are P3 refinements. Thumbnail product text is intentionally small; the detailed project figure is the reading view. Tests used Chrome responsive emulation rather than physical phone hardware, Safari or a full screen-reader audit. User acceptance of the design and English wording is still pending; this result is not deployment or Product Acceptance.

Implementation checklist complete: material findings fixed; source/runtime recaptured and compared together; responsive and interaction evidence saved; independent verification requested and recorded in `docs/verification.md`.
