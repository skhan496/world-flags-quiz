# Flag Atlas

Play a 197-country flag quiz in any order. Type in the search field to score automatically. Accents, case, spaces, common punctuation and many alternative names are optional. A complete answer that also begins a longer answer waits 750 ms for further typing. Enter accepts it immediately. Use DR Congo for Kinshasa and Congo for Brazzaville.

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
