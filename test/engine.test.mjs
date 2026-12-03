// Engine tests: money, CSV, validation, model, pagination, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseMoney, formatMoney, minorDigits, minorToDecimal, sumMinor, isCurrency } from '../skills/catalog-md/scripts/lib/money.mjs';
import { parseCsv, parseCsvRows } from '../skills/catalog-md/scripts/lib/csv.mjs';
import { validate, normalizeProducts, splitList, parseColour, LIMITS, REQUIRED, FORMATS, PRICE_MODES } from '../skills/catalog-md/scripts/lib/validate.mjs';
import { buildModel, loadCatalogFile } from '../skills/catalog-md/scripts/lib/catalog.mjs';
import { renderCatalog, renderPreview, planPages, paginate, gridFor } from '../skills/catalog-md/scripts/lib/render.mjs';
import { textDir, langDir } from '../skills/catalog-md/scripts/lib/text.mjs';
import { PAPER_IDS, ORIENTATIONS, pageSize } from '../skills/catalog-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/catalog-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exampleDirs = fs.readdirSync(path.join(root, 'examples')).filter((d) => fs.existsSync(path.join(root, 'examples', d, 'catalog.json')));
const products = [
  { sku: 'A-1', name: 'Fika Mug', category: 'Mugs', colours: 'Fjord #3d6f87; Oat #d8cbb3', wholesale_price: '9.80', retail_price: '19.50', moq: '6', new: 'yes' },
  { sku: 'A-2', name: 'Bowl', category: 'Bowls', sizes: 'S; M; L', wholesale_price: 11, retail_price: '22' },
  { sku: 'A-3', name: 'Plate', category: 'Bowls', bestseller: 'yes' },
];
const base = { brand: 'Hallbo', currency: 'GBP', locale: 'en-GB', products };
const model = (doc = base) => {
  const r = buildModel(doc);
  assert.deepEqual(r.errors, []);
  return r.model;
};

test('money: parse prices into integer minor units', () => {
  const p = (v, c = 'GBP') => parseMoney(v, c).value;
  assert.equal(p('12.50'), 1250);
  assert.equal(p('12,50'), 1250);
  assert.equal(p('12.5'), 1250);
  assert.equal(p(12.5), 1250);
  assert.equal(p('£1,234.50'), 123450);
  assert.equal(p('1.234,50', 'EUR'), 123450);
  assert.equal(p('1,234'), 123400);
  assert.equal(p('1 234,00 kr', 'SEK'), 123400);
  assert.equal(p('0.10'), 10);
  assert.equal(p('0'), 0);
  assert.equal(p(''), null);
  assert.equal(p('1200', 'JPY'), 1200);
  assert.equal(p('1.250', 'BHD'), 1250);
  assert.match(parseMoney('12.505', 'GBP').error, /3 decimals; GBP uses 2/);
  assert.match(parseMoney('12.5', 'JPY').error, /no minor unit/);
  assert.match(parseMoney('-3', 'GBP').error, /negative/);
  assert.match(parseMoney('abc', 'GBP').error, /not a price/);
  assert.match(parseMoney('1e3', 'GBP').error, /plain price/);
  // 0.1 + 0.2 never meets a float.
  assert.equal(p('0.1') + p('0.2'), p('0.3'));
});

test('money: format integer minor units with Intl, exactly', () => {
  assert.equal(minorDigits('GBP'), 2);
  assert.equal(minorDigits('JPY'), 0);
  assert.equal(minorDigits('BHD'), 3);
  assert.equal(minorToDecimal(123450, 2), '1234.50');
  assert.equal(minorToDecimal(5, 2), '0.05');
  assert.equal(minorToDecimal(1200, 0), '1200');
  assert.equal(formatMoney(123450, { currency: 'GBP', locale: 'en-GB' }), '£1,234.50');
  assert.equal(formatMoney(5, { currency: 'USD', locale: 'en-US' }), '$0.05');
  assert.equal(formatMoney(1200, { currency: 'JPY', locale: 'ja-JP' }), '￥1,200');
  assert.match(formatMoney(123450, { currency: 'EUR', locale: 'pt-PT' }), /^1234,50\s€$|^1\s234,50\s€$/);
  assert.match(formatMoney(300000, { currency: 'SEK', locale: 'sv-SE' }), /^3\s000,00\skr$/);
  // A large amount stays exact (a float would round it).
  assert.equal(formatMoney(900719925474099, { currency: 'USD', locale: 'en-US' }), '$9,007,199,254,740.99');
  assert.throws(() => formatMoney(12.5, { currency: 'GBP', locale: 'en-GB' }), /integer minor units/);
  assert.equal(sumMinor([1250, 1, 99]), 1350);
  assert.throws(() => sumMinor([1, 0.5]), /integer/);
  assert.ok(isCurrency('EUR'));
  assert.ok(!isCurrency('eur'));
  assert.ok(!isCurrency('XYZ1'));
});

test('csv: quotes, doubled quotes, line breaks, CRLF, BOM, semicolons', () => {
  const text = '﻿SKU,Name,Description\r\nA-1,"Mug, blue","Says ""hi""\nline two"\r\n\r\nA-2,Bowl,\n';
  const { header, records } = parseCsv(text);
  assert.deepEqual(header, ['sku', 'name', 'description']);
  assert.equal(records.length, 2);
  assert.equal(records[0].name, 'Mug, blue');
  assert.equal(records[0].description, 'Says "hi"\nline two');
  assert.equal(records[1]._row, 2);
  assert.deepEqual(parseCsvRows('a;b\n1,5;2'), [['a', 'b'], ['1,5', '2']]);
  assert.deepEqual(parseCsvRows('a\tb\n1\t2'), [['a', 'b'], ['1', '2']]);
  assert.throws(() => parseCsvRows('a,b\n"open,2'), /never closes/);
  assert.equal(parseCsv('SKU,Name\nA,B,extra').records[0]._extra, 1);
});

test('lists and colours', () => {
  assert.deepEqual(splitList('S; M; L'), ['S', 'M', 'L']);
  assert.deepEqual(splitList('S|M'), ['S', 'M']);
  assert.deepEqual(splitList('S, M'), ['S', 'M']);
  assert.deepEqual(splitList(['S', ' M ']), ['S', 'M']);
  assert.deepEqual(parseColour('Oat #E8DCC4'), { name: 'Oat', hex: '#E8DCC4' });
  assert.deepEqual(parseColour('Navy'), { name: 'Navy', hex: null });
});

test('every example is valid and renders every format', () => {
  assert.ok(exampleDirs.length >= 5, 'at least five examples');
  const langs = new Set();
  for (const d of exampleDirs) {
    const { doc, model: m, errors } = loadCatalogFile(path.join(root, 'examples', d, 'catalog.json'));
    assert.deepEqual(errors, [], d);
    langs.add(m.lang);
    assert.ok(m.products.length >= 8, `${d}: at least eight products`);
    for (const format of FORMATS) assert.match(renderCatalog(m, { doc, format }), /class="page /, `${d} ${format}`);
  }
  assert.ok(langs.has('pt'), 'one example is in Portuguese');
});

test('examples embed local images as data URIs and never invent one', () => {
  const { model: m } = loadCatalogFile(path.join(root, 'examples', 'hallbo-ceramics', 'catalog.json'));
  const html = renderCatalog(m, { format: 'linesheet' });
  assert.match(html, /src="data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(html, /<img[^>]+src="(?!data:)/, 'no remote or relative image');
  const plate = m.products.find((p) => p.sku === 'HB-P02');
  assert.equal(plate.image, null);
  assert.match(html, /class="ph pic" role="img" aria-label="Side Plate"/);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  const errs = (doc) => validate(doc).errors.join('\n');
  assert.match(errs({ currency: 'GBP', products: [] }), /"brand" is required/);
  assert.match(errs({ brand: 'x', products: 'p.csv' }), /"currency" is required/);
  assert.match(errs({ ...base, currency: 'gbp' }), /"currency" is "gbp"/);
  assert.match(errs({ brand: 'x', currency: 'GBP' }), /"products" is required/);
  assert.match(errs({ ...base, colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base, brand: 'x'.repeat(61) }), /61 characters; the limit is 60/);
  assert.match(errs({ ...base, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base, format: 'poster' }), /"format" is "poster"/);
  assert.match(errs({ ...base, orientation: 'square' }), /"orientation"/);
  assert.match(errs({ ...base, lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base, contact: { fax: '1' } }), /"contact.fax" is unknown/);
  assert.match(errs({ ...base, terms: { minimum_order: '1.234' } }), /"terms.minimum_order"/);
  assert.match(errs({ ...base, sections: [{ intro: 'x' }] }), /needs a "category"/);
  assert.match(errs({ ...base, labels: { nope: 'x' } }), /"labels.nope" is not a label/);
  assert.match(errs([]), /one JSON object/);
});

test('products: errors name the row and say how to fix it', () => {
  const run = (rows) => normalizeProducts(rows, { currency: 'GBP', source: 'products.csv' });
  assert.deepEqual(run(products).errors, []);
  const e = run([
    { _row: 1, sku: 'A', name: 'One', wholesale_price: '12.505' },
    { _row: 2, sku: 'A', name: 'Two' },
    { _row: 3, sku: '', name: '' },
    { _row: 4, sku: 'C', name: 'Three', colours: 'Red #ff00zz', moq: '0', new: 'maybe', image: 'javascript:alert(1)' },
  ]).errors.join('\n');
  assert.match(e, /products.csv row 1 \(A\): "wholesale_price": "12.505" has 3 decimals/);
  assert.match(e, /row 2 \(A\): SKU "A" repeats row 1/);
  assert.match(e, /row 3: "sku" is empty/);
  assert.match(e, /row 4 \(C\): colour "Red #ff00zz": write the hex code like #3a5f7d/);
  assert.match(e, /"moq" is "0"/);
  assert.match(e, /"new": "maybe" is not yes or no/);
  assert.match(e, /"image" is "javascript:alert\(1\)"; use a local file path or an http\(s\) URL/);
  assert.match(run([]).errors.join(), /no products/);
  const w = run([{ sku: 'A', name: 'A', wholesale_price: '20', retail_price: '10', colour_code: 'x' }]).warnings.join('\n');
  assert.match(w, /higher than the retail price/);
  assert.match(w, /ignored column "colour_code"/);
  // Header aliases from other spellings and languages.
  const p = run([{ Ref: 'X', Nome: 'Caderno', Cores: 'Azul #24408f', PVP: '16,00', Novo: 'sim' }]).products[0];
  assert.deepEqual([p.sku, p.name, p.colours[0].hex, p.retail, p.isNew], ['X', 'Caderno', '#24408f', 1600, true]);
});

test('model: sections follow the "sections" order, then first appearance', () => {
  const m = model({ ...base, sections: [{ category: 'Bowls', intro: 'Deep ones.' }] });
  assert.deepEqual(m.sections.map((s) => s.name), ['Bowls', 'Mugs']);
  assert.equal(m.sections[0].intro, 'Deep ones.');
  assert.equal(m.products[0].wholesale, 980);
  assert.equal(m.money(m.products[0].retail), '£19.50');
  assert.equal(model({ ...base, terms: { minimum_order: 300 } }).terms.minimum_order, '£300.00');
  assert.equal(model({ ...base, terms: { minimum_order: '£300 first order' } }).terms.minimum_order, '£300 first order');
});

test('pagination: sections, contents page numbers, order form rows', () => {
  const many = Array.from({ length: 19 }, (_, i) => ({ sku: `S-${i}`, name: `P ${i}`, category: i < 11 ? 'One' : 'Two', colours: 'A #000000; B #ffffff' }));
  const m = model({ ...base, products: many });
  const { pages } = planPages(m, { format: 'linesheet', orientation: 'landscape', paper: 'a4' });
  const kinds = pages.map((p) => p.kind);
  assert.deepEqual(kinds.slice(0, 5), ['cover', 'contents', 'grid', 'grid', 'grid']);
  assert.deepEqual(gridFor('landscape'), { cols: 4, rows: 2 });
  // 11 products in One -> 2 pages; 8 in Two -> 1 page; contents points at real pages.
  assert.deepEqual(pages[1].entries.map((e) => [e.name, e.page]), [['One', 3], ['Two', 5], ['Order form', 6]]);
  assert.ok(kinds.slice(5).every((k) => k === 'orderform'));
  const of = pages.filter((p) => p.kind === 'orderform');
  assert.equal(of.flatMap((p) => p.rows).filter((r) => r.p).length, 38, 'one row per colour');
  assert.ok(of[of.length - 1].last && of[0].first);
  const noForm = planPages(m, { format: 'linesheet', orientation: 'landscape', paper: 'a4', orderForm: false }).pages;
  assert.ok(!noForm.some((p) => p.kind === 'orderform'));
  const lb = planPages(m, { format: 'lookbook', orientation: 'portrait', paper: 'a4' }).pages.map((p) => p.kind);
  assert.deepEqual([lb[0], lb[1], lb[2], lb.at(-1)], ['cover', 'contents', 'opener', 'back']);
  assert.equal(lb.filter((k) => k === 'items').length, 6 + 4);
  // A heading never sits alone at the foot of a page.
  const rows = [{ h: 50 }, { h: 40, section: 'x' }, { h: 50 }];
  assert.deepEqual(paginate(rows, { first: 95, rest: 100 }).map((p) => p.length), [1, 2]);
  assert.equal(paginate([{ h: 10 }], { first: 100, rest: 100, tail: 95 }).length, 2);
});

test('render: page size, page numbers, prices toggle, fit script', () => {
  const m = model();
  for (const paper of PAPER_IDS) {
    for (const orientation of ORIENTATIONS) {
      const s = pageSize(paper, orientation);
      const html = renderCatalog(m, { format: 'linesheet', paper, orientation });
      assert.match(html, new RegExp(`@page\\{size:${s.w}mm ${s.h}mm;margin:0\\}`));
      assert.match(html, /data-fit="pending"/);
    }
  }
  const html = renderCatalog(m, { format: 'linesheet' });
  const n = Number(html.match(/data-pages="(\d+)"/)[1]);
  assert.equal((html.match(/<section class="page /g) || []).length, n);
  assert.match(html, new RegExp(`Page ${n} / ${n}`));
  assert.match(html, /WHS<\/dt><dd>£9\.80/);
  assert.match(html, /RRP<\/dt><dd>£19\.50/);
  const retail = renderCatalog(m, { format: 'linesheet', prices: 'retail', orderForm: false });
  assert.doesNotMatch(retail, /WHS<\/dt>/);
  assert.match(retail, /RRP<\/dt><dd>£19\.50/);
  const none = renderCatalog(m, { format: 'pricelist', prices: 'none' });
  assert.doesNotMatch(none, /£19\.50/);
  assert.match(renderCatalog(m, { format: 'lookbook' }), /Retail<\/dt><dd>£19\.50/);
  assert.match(renderCatalog(m, { format: 'pricelist' }), /On request/, 'a missing price says so');
  assert.match(html, /style="--sw:#3d6f87"/);
  assert.match(renderCatalog(m, { format: 'orderform' }), /<span class="box"><small>M<\/small><\/span>/);
  assert.throws(() => renderCatalog(m, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderCatalog(m, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderCatalog(m, { webfonts: false }), /fonts\.googleapis/);
});

test('preview: three themes side by side by default, with labels', () => {
  const m = model();
  const html = renderPreview(m, {});
  assert.equal((html.match(/<figure class="pv">/g) || []).length, 3);
  for (const id of THEME_IDS.slice(0, 3)) assert.match(html, new RegExp(`${id} <span>· `));
  assert.equal((renderPreview(m, { themes: ['noir'] }).match(/<figure class="pv">/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    brand: 'دار الفخار',
    collection: 'شتاء ٢٠٢٨',
    currency: 'EGP',
    locale: 'ar-EG',
    lang: 'ar',
    labels: { contents: 'المحتويات', page: 'صفحة', linesheet: 'كتالوج الجملة', orderform: 'نموذج الطلب' },
    products: [{ sku: 'Q-1', name: 'كوب قهوة', category: 'أكواب', colours: 'أزرق #3d6f87', wholesale_price: '40', retail_price: '85' }, { sku: 'Q-2', name: '茶碗', category: '器' }, { sku: 'Q-3', name: 'Чашка', category: 'Посуда' }],
  };
  const m = model(doc);
  const html = renderCatalog(m, { format: 'linesheet', doc });
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="cv-brand" dir="rtl">دار الفخار<\/h1>/);
  assert.match(html, /المحتويات/);
  assert.match(html, /茶碗/);
  assert.match(html, /Чашка/);
  assert.match(html, /<h3 class="c-name" dir="rtl">كوب قهوة<\/h3>/);
  assert.match(m.money(4000), /٤٠/, 'Arabic digits from the ar-EG locale');
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/catalog-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/catalog-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/catalog-md.schema.json to skills/catalog-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.orientation.enum, ORIENTATIONS);
  assert.deepEqual(schema.properties.format.enum, FORMATS);
  assert.deepEqual(schema.properties.prices.enum, PRICE_MODES);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  const fonts = new Set();
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    assert.ok(!fonts.has(t.fonts[0]), `${id}: its own display face`);
    fonts.add(t.fonts[0]);
    assert.doesNotMatch(t.fonts.join(), /^Inter\b|[=,]Inter\b/, `${id}: no Inter`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
