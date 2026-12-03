#!/usr/bin/env node
// catalog-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalogFile } from './lib/catalog.mjs';
import { renderCatalog, renderPreview, resolveOptions, planPages } from './lib/render.mjs';
import { PAPER_IDS, ORIENTATIONS, pageSize } from './lib/papers.mjs';
import { FORMATS, PRICE_MODES } from './lib/validate.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `catalog-md ${VERSION}: a product spreadsheet to a print-ready catalog

Usage:
  catalog-md validate <catalog.json> [--products products.csv]
  catalog-md render   <catalog.json> [--format <f>] [--theme <id>] [--paper a4|letter]
                      [--orientation landscape|portrait] [--prices <p>] [--out file.html]
  catalog-md preview  <catalog.json> [--themes a,b,c] [--format <f>] [--out previews.html]
  catalog-md pdf      <file.html> [--out file.pdf]      (needs Playwright)
  catalog-md themes   [--json]
  catalog-md help | --version

Formats: ${FORMATS.join(', ')} (default linesheet)
  linesheet  cover, contents, product grid by category, order form
  lookbook   cover, contents, a spread per category, product pages, back page
  pricelist  one table of every product
  orderform  quantity boxes for every colour and size, with totals lines
Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:   ${PAPER_IDS.join(', ')} (default a4); orientation landscape or portrait
Prices:  ${PRICE_MODES.join(', ')} (line sheet and price list show both; lookbook shows retail)
Options:
  --products <csv>  Use this CSV instead of the "products" path in the JSON.
  --no-order-form   Leave the order form out of the line sheet.
  --no-webfonts     Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'no-order-form', 'json']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

/** Load, validate and print warnings; throw with every error listed. */
function checked(file, args) {
  if (!file) throw new UsageError('Missing the catalog JSON file.');
  if (args.products === true) throw new UsageError('--products needs a CSV file path');
  const { doc, model, errors, warnings } = loadCatalogFile(file, { productsFile: typeof args.products === 'string' ? args.products : undefined });
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { doc, model };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: shop.json -> shop-linesheet.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function renderOptions(args) {
  return {
    format: option(args.format, FORMATS, 'format'),
    theme: option(args.theme, THEME_IDS, 'theme'),
    paper: option(args.paper, PAPER_IDS, 'paper'),
    orientation: option(args.orientation, ORIENTATIONS, 'orientation'),
    prices: option(args.prices, PRICE_MODES, 'prices'),
    orderForm: !args['no-order-form'],
    webfonts: !args['no-webfonts'],
  };
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  switch (cmd) {
    case 'validate': {
      const { model } = checked(file, args);
      const n = model.products.length;
      process.stdout.write(`ok: ${file} is valid: ${n} product${n === 1 ? '' : 's'} in ${model.sections.length} section${model.sections.length === 1 ? '' : 's'}\n`);
      return;
    }
    case 'render': {
      const opts = renderOptions(args);
      if (!file) throw new UsageError('Missing the catalog JSON file.');
      const { doc, model } = checked(file, args);
      const o = resolveOptions(doc, opts);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, `-${o.format}.html`);
      write(out, renderCatalog(model, { ...opts, doc }));
      const { pages } = planPages(model, o);
      const size = pageSize(o.paper, o.orientation);
      process.stdout.write(`wrote ${out}: ${o.format}, theme ${o.theme}, ${size.label} ${o.orientation}, prices ${o.prices}, ${pages.length} page${pages.length === 1 ? '' : 's'}\n`);
      return;
    }
    case 'preview': {
      const opts = renderOptions(args);
      if (!file) throw new UsageError('Missing the catalog JSON file.');
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS.slice(0, 3);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const { doc, model } = checked(file, args);
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(model, { ...opts, doc, themes }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(9)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
