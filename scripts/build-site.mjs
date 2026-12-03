// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<format>.html  every example in its own theme, in every format
//   site/shots/<theme>-cover.jpg           the cover of the example for each theme
//   site/shots/<theme>-page.jpg            its fullest line-sheet page
//   site/shots/<format>.jpg                one page of the lookbook, price list and order form
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalogFile } from '../skills/catalog-md/scripts/lib/catalog.mjs';
import { renderCatalog, planPages, resolveOptions } from '../skills/catalog-md/scripts/lib/render.mjs';
import { FORMATS } from '../skills/catalog-md/scripts/lib/validate.mjs';

const SITE_URL = 'https://isatimur.github.io/catalog-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// Which page of which example shows each format on the site.
const FORMAT_SHOTS = {
  lookbook: { example: 'ondine-row', page: 'items' },
  pricelist: { example: 'kettlerun', page: 'pricelist' },
  orderform: { example: 'papelaria-gaivota', page: 'orderform' },
};

const examples = readdirSync(path.join(root, 'examples')).filter((d) => existsSync(path.join(root, 'examples', d, 'catalog.json'))).sort();
const pages = [];
const loaded = {};
for (const name of examples) {
  const { doc, model, errors } = loadCatalogFile(path.join(root, 'examples', name, 'catalog.json'));
  if (errors.length) throw new Error(`${name}: ${errors.join('; ')}`);
  loaded[name] = { doc, model };
  for (const format of FORMATS) {
    const out = path.join(exDir, `${name}-${format}.html`);
    writeFileSync(out, renderCatalog(model, { doc, format }));
    pages.push({ out, name, format, theme: resolveOptions(doc, { format }).theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.5 });
  const shoot = async (file, index, target) => {
    await openCard(page, file);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${file}: text does not fit a page`);
    await (await page.$$('.page'))[index].screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 84 });
    console.log(`shot site/shots/${target}`);
  };
  for (const p of pages.filter((x) => x.format === 'linesheet')) {
    const { doc, model } = loaded[p.name];
    const plan = planPages(model, resolveOptions(doc, { format: 'linesheet' })).pages;
    // The grid page with the most products.
    let best = plan.findIndex((x) => x.kind === 'grid');
    plan.forEach((x, i) => { if (x.kind === 'grid' && x.items.length > plan[best].items.length) best = i; });
    await shoot(p.out, 0, `${p.theme}-cover.jpg`);
    await shoot(p.out, best, `${p.theme}-page.jpg`);
  }
  for (const [format, { example, page: kind }] of Object.entries(FORMAT_SHOTS)) {
    const p = pages.find((x) => x.name === example && x.format === format);
    const { doc, model } = loaded[example];
    const plan = planPages(model, resolveOptions(doc, { format })).pages;
    await shoot(p.out, plan.findIndex((x) => x.kind === kind), `${format}.jpg`);
  }
  await browser.close();
}
