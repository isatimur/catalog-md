// Prove the print layout: render every example in every theme, format, paper and
// orientation, print each to PDF in Chromium, and require the page count the
// engine planned, with no clipped text and type at a readable size.
// Run: npm run print-check [-- outDir] [--quick]   (needs Playwright, see load-playwright.mjs)
//   --quick checks each example in its own theme only.
import { readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { loadCatalogFile } from '../skills/catalog-md/scripts/lib/catalog.mjs';
import { renderCatalog, planPages, resolveOptions } from '../skills/catalog-md/scripts/lib/render.mjs';
import { PAPER_IDS, ORIENTATIONS } from '../skills/catalog-md/scripts/lib/papers.mjs';
import { FORMATS } from '../skills/catalog-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/catalog-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const quick = args.includes('--quick');
const outDir = args.find((a) => !a.startsWith('--')) || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the type too far to read.
const MIN_SCALE = 0.8;

const examples = readdirSync(path.join(root, 'examples')).filter((d) => existsSync(path.join(root, 'examples', d, 'catalog.json'))).sort();
if (!examples.length) throw new Error('no examples/*/catalog.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
let sheets = 0;
for (const name of examples) {
  const { doc, model, errors } = loadCatalogFile(path.join(root, 'examples', name, 'catalog.json'));
  if (errors.length) throw new Error(`${name}: ${errors.join('; ')}`);
  for (const theme of quick ? [doc.theme] : THEME_IDS) {
    for (const format of FORMATS) {
      for (const paper of PAPER_IDS) {
        for (const orientation of ORIENTATIONS) {
          const opts = { doc, theme, format, paper, orientation };
          const expected = planPages(model, resolveOptions(doc, opts)).pages.length;
          const id = `${name}-${theme}-${format}-${paper}-${orientation}`;
          const html = path.join(outDir, `${id}.html`);
          writeFileSync(html, renderCatalog(model, opts));
          await openCard(page, html);
          await page.emulateMedia({ media: 'print' });
          await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
          const fit = await page.evaluate(() => ({ fit: document.documentElement.dataset.fit, scale: Number(document.documentElement.dataset.minScale || 0) }));
          const pdf = await page.pdf({ path: path.join(outDir, `${id}.pdf`), preferCSSPageSize: true, printBackground: true });
          await page.emulateMedia({ media: 'screen' });
          const pages = countPdfPages(pdf);
          const ok = pages === expected && fit.fit === 'ok' && fit.scale >= MIN_SCALE;
          total++;
          sheets += pages;
          if (!ok) failures++;
          if (!ok || process.env.VERBOSE) console.log(`${ok ? 'ok  ' : 'FAIL'} ${id}: ${pages}/${expected} pages, fit=${fit.fit}, scale=${fit.scale}`);
        }
      }
    }
  }
  console.log(`checked ${name}`);
}
await browser.close();
console.log(failures ? `${failures} of ${total} documents failed` : `all ${total} documents (${sheets} pages) print to the planned page count with type at ${MIN_SCALE * 100}% or more (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
