# DIHEI

[Play DIHEI](https://dihei-365.peter897262.chatgpt.site/) · [Watch the trailer](https://dihei-365.peter897262.chatgpt.site/DIHEI.mp4) · [Reproduction prompt](PROMPT.md)

You have CHF 500 and a year to make Switzerland home. At a Zürich kiosk you can spend six francs on coffee or earn eighteen behind the counter. Walk to Zürich HB, buy a ticket to Bern and see what you have left the next morning.

## Run the game

Clone this repository and run these commands from its root. Use Python 3.9+ and a recent Node.js for the optional tests. No package installation, API key or account is needed.

    python3 serve.py

Open http://127.0.0.1:8080/ in a WebGL-capable browser. Use a top-level tab. The game checks the origin of its city frames and expects the extensionless routes /Bridge, /Bern and /credits. The local server maps those routes to HTML files without redirects. A basic file preview may fail these checks.

Choose Continue and skip to the journal or play three low/high pairs. Microphone access is optional. Open the journal, follow the route to Zürich HB, buy a ticket and board. Compare your balance in Bern with the direct-trip test. Progress is saved in your browser.

## Verify the mechanics

    node tests/check.cjs

The tests exercise the game's actual pitch and calendar functions. They check silence, incorrect intervals and six alternating pitches at 44.1 and 48 kHz. The baseline ledger leaves CHF 371 after a CHF 52 fare, CHF 22 for food and CHF 55 for lodging. Street choices change that result.

## How it works

- game/index.html coordinates the journal, budget and city frames. year.js handles jobs, bills and time. shifts.js implements work tasks.
- game/yodel.js estimates pitch with autocorrelation and compares it to the player's own starting note. A tap sequence and skip path are available.
- Bridge.html and Bern.html contain bundled Three.js scenes with embedded geometry. The repository includes the runnable browser source and compiled scene bundles. It does not include the upstream asset pipeline or the film editing project.
- [Map data](game/map-data.json) and [credits](https://dihei-365.peter897262.chatgpt.site/credits) describe the map transformations, walking grids, privacy choices and third-party rights.

We used ChatGPT and Codex, including GPT-6.3 Astra, for gameplay ideas, development and testing. OpenAI Image Generation supplied artwork. OpenAI Sound generated the trailer's fictional Swiss German voice, score and effects. This is an independent game. Employers, prices and tickets are fictional.

## Licensing

- **Code** · [MIT](LICENSE), including the server and tests.
- **Documentation and prompts** · [CC BY 4.0](LICENSE-DOCS.md), with credit to Peter Machona.
- **Branding and creative assets** · Rights reserved where applicable. Use your own branding and media for a new release unless separately authorised.

[Rights and credits](RIGHTS.md) explains the boundaries for mixed files, map data and third-party components.

## Attribution

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Download the [derivative database](https://dihei-365.peter897262.chatgpt.site/map-data.json) free under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Zürich buildings and wall constraints © Federal Office of Topography swisstopo, swissBUILDINGS3D 3.0, tile 1091-41 (2025). [Three.js MIT notice](game/THREE-LICENSE.txt). See [rights and credits](RIGHTS.md) before reuse.
