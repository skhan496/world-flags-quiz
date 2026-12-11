# Working on Flag Atlas

- Work in the existing checkout. Keep the site static and compatible with GitHub Pages project paths. Avoid runtime CDN requests.
- Serve the root with `python3 -m http.server 3000`. Run `node --test` and, with the server running, `python3 tests/browser.py`. See README for dependencies.
- Keep matching and scoring in js/game.js, rendering in js/ui.js, persistence in js/storage.js and lifecycle events in js/app.js.
- Keep scripts/import.py and data/countries.json consistent. Preserve 197 unique IDs, one local SVG per ID and one continent per country. Derive displayed totals from data. Check changed flags visually against their country codes and document provenance.
- Preserve active order and elapsed time across refreshes. Test prefix conflicts, duplicate guesses, final states and narrow screens. Avoid hints in image titles or alternative text.
- Leave the initial implementation off main until the user reviews it.
