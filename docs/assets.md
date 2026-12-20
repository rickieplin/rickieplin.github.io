# Asset provenance

- `docs/design/selected-homepage.png`: option 1 selected by Rickie in this chat. Generated visual reference; illustrative product copy and UI in that concept are not project evidence.
- `public/images/desk.webp`: generated decorative desk background, derived from the selected reference. UI, words and cards are rendered in HTML above it.
- `public/images/freedom.webp`, `privacy.webp`, `growth.webp`: generated editorial illustrations with a photographic treatment, matched to the selected reference. Not represented as Rickie's photographs.
- `public/images/openyak.webp`: resized/compressed from the public OpenYak repository's `docs/images/workbench-dark.png`, a product demo screenshot. The sample company/project and metrics in it are demonstration content, not Rickie's results. Source: https://github.com/openyak/openyak.
- `public/images/doxmind.webp`: resized/compressed from the doXmind repository's `docs/readme/doxmind-overview.png`, a product demonstration document. Source: https://github.com/doXmind/doXmind.
- `public/images/social-preview.jpg`: production homepage browser capture, resized for link previews.
- `public/favicon.png`: Phosphor's `note-pencil` icon from `@iconify-json/ph`, with the site's warm paper and terracotta colors. Phosphor license: MIT, https://github.com/phosphor-icons/core.
- DM Sans and Caveat are self-hosted through Fontsource packages under their included open font licenses. No runtime requests to a font service.

Image generation prompts and private editorial source mapping are kept outside the public source tree. No private conversation or private repository links are included in the published site.

## Studio homepage

- `studio.webp` is a WebP conversion of an AI-generated illustration of a fictional coastal railway cabin. The background contains the harbour, wall and desk. The monitor, folding laptop, articulated lamp, robot and train use separate layers and controls. It does not depict Rickie’s actual workspace.
- `dusk.svg` and the desktop icons are original vector drawings. The camera controls use Phosphor. Pixelify Sans is bundled locally via Fontsource (OFL).
- The 3D desktop, keyboard, cargo vessel, books, mug, framed prints, radio and stationery use original procedural geometry and painted materials in `src/scripts/harbour.ts`. Three.js (MIT) is bundled locally. The glazed window, board, framed pictures, clock and return walls use separate geometry in `interior.ts`. The original coastal illustration supplies some small props and the fallback. The monitor, hinged laptop and lamp are modeled in `src/scripts/devices.ts`. Bit’s seated model in `src/scripts/bit.ts` follows the large three-quarter drawing in `margins.webp`. The original sketch also supplies the surface grain, the mobile button and the SVG fallback. The main screen uses live HTML. The laptop screen and key legends are canvas textures. Project links and buttons stay aligned with the models and the HTML/SVG illustration serves as a fallback when WebGL is unavailable.
- `timber.webp` and `enamel.webp` are AI-generated material sheets created for this site. The first supplies wall paintings and varnished wood, the second supplies the monitor bezel, lamp shade and laptop lid. The cup, pen pot, ship and notebook reuse illustration details from `studio.webp` on the curved and horizontal surfaces of the models.


## Studio and journal illustrations

- `last-train.webp` is an original AI-generated panorama for the view beyond the window. The setting is fictional. The same sky appears above the train puzzle.
- `workshop.webp` contains painted boards, wood, paper and cork. `margins.webp` combines the computer's night wallpaper with sketches for the pinboard. Both sheets were generated for this room.
- `journal.webp` and `journeys.webp` are original AI-generated illustration sheets. The lakeside figure in Toronto is a fictional silhouette. The workstation, letters, trains and stations are decorative. The album and postcards share the same paintings. Actual software screenshots are attributed separately above.
