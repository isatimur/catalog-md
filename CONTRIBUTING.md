# Contributing

Thanks for helping. Bug reports, theme ideas and small fixes are all welcome.
For a big change, open an issue first so we can agree on the plan.

## Set up

You need Node 20 or newer. There is nothing to install.

```bash
git clone https://github.com/isatimur/catalog-md.git
cd catalog-md
npm test
```

The engine has no runtime dependencies. Keep it that way.

## Where things live

- `skills/catalog-md/`: the skill. `SKILL.md`, `references/`, `schema.json` and the engine in `scripts/`. This folder is all that `npx skills add` copies, so the engine must work from here alone.
- `cli/catalog-md.mjs`: a thin wrapper for `npx github:isatimur/catalog-md`. Do not add a top-level `bin/` or `themes/` folder; they break plugin install.
- `schema/catalog-md.schema.json`: the public schema. `skills/catalog-md/schema.json` is a copy, and a test keeps them equal.
- `scripts/`: repo tools (site, shots, og image, print check, repo check). They are not shipped to npm.

## Run the checks

```bash
npm test             # unit tests
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x format x paper x orientation prints to the planned pages
                     # (about five minutes; add -- --quick to check each example in its own theme)
```

`print-check`, `site`, `og` and `shots` need Playwright. The scripts look for it in this order:
the `PLAYWRIGHT_PATH` environment variable, a local `playwright` install, then the global install of your Node.

```bash
npm install --no-save playwright && npx playwright install chromium
```

## How the engine works

- `lib/csv.mjs` reads the CSV. `lib/validate.mjs` checks the JSON and turns rows into products. `lib/money.mjs` keeps prices as integers.
- `lib/catalog.mjs` loads the files, embeds local images and groups products into sections.
- `lib/render.mjs` plans every page first (`planPages`), then writes them. Page heights live in `lib/base-css.mjs` (`ROW`) and match the CSS.
- `scripts/draw-examples.mjs` draws the example product pictures. Edit the shapes there, not the SVG files.

## Add a theme

1. Copy a theme in `skills/catalog-md/scripts/themes/` to `<id>.mjs`.
2. Set `id`, `label`, `mood` and `fonts`, and write the CSS. Scope every rule to `.theme-<id>`.
3. Register it in `themes/index.mjs`.
4. Add the id to the `theme` enum in `schema/catalog-md.schema.json`, then copy that file to `skills/catalog-md/schema.json`.
5. Add a row to `skills/catalog-md/references/themes.md`.
6. Run `npm test`, `npm run print-check` and `npm run site`. Look at the shots.

The tests render every theme, so a new theme gets the XSS checks for free.

## Pull requests

- Keep each pull request to one change, squashed to one commit.
- Add or update a test for any change to the engine.
- Write docs in short, plain sentences.
- Add a line to `CHANGELOG.md` under **Unreleased**.
