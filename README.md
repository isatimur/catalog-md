# catalog-md

[![CI](https://github.com/isatimur/catalog-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/catalog-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/catalog-md)](https://github.com/isatimur/catalog-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-131511)](https://isatimur.github.io/catalog-md/)

Turn a product spreadsheet into a catalog or wholesale line sheet you can print or send as a PDF.

![A Kettlerun line sheet page in the circuit theme: bike parts in white spec modules with lime wholesale prices](site/shots/circuit-page.jpg)

catalog-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/catalog-md/

## What it does

- Reads a products CSV and a small JSON file with your brand, season, terms and contact.
- Makes four documents from them: a wholesale line sheet, a retail lookbook, a price list and an order form.
- Turns categories into sections, with a contents page and page numbers.
- Draws colour swatches from hex codes, and a quantity box for every colour and size on the order form.
- Stores prices as whole pence or cents, and prints them in your currency and number style.
- Never fetches or invents images. Local images go into the HTML; a product without one gets a typographic tile.
- Prints on A4 or US Letter, landscape or portrait. Five themes, each with its own type and layout.
- Escapes all text. Arabic and Hebrew pages read right to left.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/catalog-md
/plugin install catalog-md@catalog-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/catalog-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/catalog-md render catalog.json --format linesheet
```

## Ask your agent

> Make a wholesale line sheet from products.csv for our autumn ceramics. Minimum order 3,000 kr, lead time four to six weeks, payment 30 days.

The skill will:

1. Read the sheet and ask for the details it does not have yet.
2. Write `catalog.json` next to your sheet.
3. Validate both files and fix every problem it finds, row by row.
4. Show your products in three themes, so you can pick one.
5. Render the pages and open them for you to print.

The skill never invents products, prices, terms or pictures.

## Themes

| | |
| --- | --- |
| ![Fjord theme: Hallbo Ceramics vases on ash tiles](site/shots/fjord-page.jpg) **fjord**: Scandinavian homeware | ![Atelier theme: Ondine Row accessories with italic Didone names](site/shots/atelier-page.jpg) **atelier**: fashion editorial |
| ![Kraft theme: Papelaria Gaivota notebooks on hang-tag cards](site/shots/kraft-page.jpg) **kraft**: craft and maker goods | ![Circuit theme: Kettlerun bike parts in spec modules](site/shots/circuit-page.jpg) **circuit**: tech accessories |
| ![Noir theme: Vesper & Wick candles in gold arches on black](site/shots/noir-page.jpg) **noir**: luxury dark | |

More in [skills/catalog-md/references/themes.md](skills/catalog-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/catalog-md.mjs <command>`.

```text
catalog-md validate <catalog.json> [--products products.csv]
catalog-md render   <catalog.json> [--format linesheet|lookbook|pricelist|orderform]
                    [--theme fjord|atelier|kraft|circuit|noir] [--paper a4|letter]
                    [--orientation landscape|portrait] [--prices wholesale|retail|both|none]
                    [--no-order-form] [--out file.html]
catalog-md preview  <catalog.json> [--themes a,b,c] [--out previews.html]
catalog-md pdf      <file.html> [--out file.pdf]    # only when Playwright is installed
catalog-md themes
```

The input format is in [skills/catalog-md/references/schema.md](skills/catalog-md/references/schema.md) and [schema/catalog-md.schema.json](schema/catalog-md.schema.json). The five brands in [examples/](examples/) are fictional; one is in Portuguese.

## Develop

```bash
npm test             # engine, money, CSV, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x format x paper x orientation prints to the planned pages
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
node scripts/draw-examples.mjs   # redraw the example product illustrations
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
