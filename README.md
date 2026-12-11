# Flag Atlas

Play a 197-country flag quiz in any order. Select an unsolved flag and type its country name. Press Enter or click Submit. Wrong guesses leave your score unchanged. Accents, case, spaces, common punctuation and many alternative names are optional. Use DR Congo for Kinshasa and Congo for Brazzaville.

Time starts on the first input and pauses when the page is hidden or closed. The game saves the shuffled order, correct answers, time and final state in local storage for this browser and origin. Use one tab per game. Give up freezes the score and reveals missed answers in red. New game resets the clock and reshuffles.

## Run and test

From the checkout root, run these commands in separate terminals.

```sh
python3 -m http.server 3000
```

Open http://localhost:3000/ in a local browser. Loading index.html from disk can block modules and data requests.

```sh
node --test
python3 tests/browser.py
```

Node 24 runs the data and gameplay tests. The browser test needs Python Playwright, system Chromium at /usr/bin/chromium and the server above. It uses an isolated browser context. No build or runtime packages are needed for the site.

For GitHub Pages after review, publish the approved branch from its root in Settings → Pages. All application paths are relative. No external API, credentials or CDN is needed.

## Inclusion and classification

Include the [193 UN members](https://www.un.org/en/about-us/member-states), the two [non-member observer states](https://www.un.org/en/about-us/non-member-states) (Palestine and the Holy See, displayed as Vatican City), Taiwan and Kosovo. Exclude dependencies and constituent countries. IDs are lowercase ISO 3166-1 alpha-2 codes, with user-assigned XK for Kosovo.

Use a six-continent grouping informed by [UN M49](https://unstats.un.org/unsd/methodology/m49/). North America (23) includes Central America and the Caribbean. South America has 12. Europe (45) includes Russia, Kosovo and Vatican City. Asia (49) includes Türkiye, Cyprus, Armenia, Azerbaijan, Georgia, Kazakhstan, Taiwan and Palestine. Africa (54) includes Egypt. Oceania (14) includes Australia, New Zealand and Pacific island states. Each country counts once. Map icons are illustrative.

## Data and artwork

The country database adapts [mledoze/countries](https://github.com/mledoze/countries) via world-countries 5.1.0 under [ODbL 1.0](data/LICENSE.txt). Changes include filtering, continent grouping, display names and aliases. The same package supplies SVGs keyed by alpha-3 code, including the de facto white Afghan flag. Its [flag artwork has separate terms](https://en.wikipedia.org/wiki/Wikipedia:Copyright_on_emblems). National symbols can have jurisdiction-specific use restrictions.

Kyrgyzstan and Syria use updated [flag-icons](https://github.com/lipis/flag-icons) 7.8.0 artwork with backgrounds extended to 5:3 and 3:2 respectively. See [MIT license](assets/flag-icons-LICENSE.txt). Continent silhouettes derive from public-domain [Natural Earth](https://www.naturalearthdata.com/) via world-atlas countries-110m.

To regenerate the dataset and national flags, extract npm packages world-countries@5.1.0 and flag-icons@7.8.0 separately outside the checkout. Run `python3 scripts/import.py /path/to/world-countries/package /path/to/flag-icons/package` from the project root. Review changes and run both test commands.

## World Map Quiz

Open [World Map Quiz](map.html) using the navigation tabs. Type countries in any order without selecting a target. Exact answers score immediately unless they start a longer answer. For example, after typing Niger, keep typing for Nigeria or press Enter or Confirm to score Niger. There is no timeout on ambiguous prefixes. Duplicate guesses and mistakes cost nothing.

The stopwatch starts on input. Map progress uses `flag-atlas-map-v1`, separate from `flag-atlas-v1` for flags. Each quiz restores its score, answers, elapsed time and finished state when you return. Reset Quiz and Give up affect only the current mode.

Drag or zoom the world map, enlarge a regional map, or open a region on mobile. The home control resets the view. Close an enlarged view with Close or Escape. All views share one answer set. When labels would overlap, dots and callouts stand in for some names and question marks. Zoom for detail or select a revealed name in Review answers to locate it on the world map. Give up makes all missed names available in red.

### Geography and licensing

The local TopoJSON derives from [world-atlas 2.0.2](https://github.com/topojson/world-atlas), which distributes [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 4.1.0 public-domain Admin 0 countries at 1:10 million scale. This is a generalized historical boundary snapshot, unsuitable for navigation or adjudicating claims. It follows that release's de facto boundaries with these quiz conventions.

- Numeric country codes from world-countries 5.1.0 connect shapes to quiz IDs. Kosovo maps explicitly to XK. Taiwan and Palestine each score independently. Multiple polygons share one answer. Somaliland counts with Somalia, Northern Cyprus with Cyprus and Baikonur with Kazakhstan. Unmatched map units (including dependencies) are background.
- The global view uses Equal Earth. The six Mercator insets use geographic windows, independent of scoring continents. The Pacific view wraps across the date line. Leader lines and markers are display aids, not changes to national borders.
- Label points use the country dataset, with interior fallback points and overrides for Israel and Vatican City. The source's quantized Vatican polygon has zero area, so its marker at 12.4534° E, 41.9029° N represents it. The build protects short arcs and corrects inverted island rings.
- Local [D3 7.9.2](assets/vendor/d3-LICENSE) and [TopoJSON Client 3.1.0](assets/vendor/topojson-client-LICENSE) bundles retain their licenses. No map service or build step is required for hosting.

Run `node scripts/validate-map.cjs`, `node --test`, `python3 tests/map-browser.py` and `python3 tests/browser.py` from the project root with the server above running. The map browser test checks label coverage across world and expanded views, including narrow screens.

To rebuild geographic files only, use Node 24 and a separate tools directory.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" --ignore-scripts d3@7.9.2 topojson-client@3.1.0 topojson-simplify@3.0.3 world-atlas@2.0.2 world-countries@5.1.0
NODE_PATH="$tools_dir/node_modules" node scripts/prepare-map.cjs
node scripts/validate-map.cjs
```
