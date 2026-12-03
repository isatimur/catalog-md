// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and format;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildModel } from '../skills/catalog-md/scripts/lib/catalog.mjs';
import { renderCatalog, renderPreview } from '../skills/catalog-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/catalog-md/scripts/themes/index.mjs';
import { FORMATS } from '../skills/catalog-md/scripts/lib/validate.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const DOC_FIELDS = ['brand', 'collection', 'tagline', 'intro'];
const NESTED = [['contact', 'name'], ['contact', 'email'], ['contact', 'phone'], ['contact', 'website'], ['contact', 'address'], ['terms', 'minimum_order'], ['terms', 'lead_time'], ['terms', 'payment'], ['terms', 'shipping'], ['terms', 'notes']];
const PRODUCT_FIELDS = ['sku', 'name', 'category', 'description', 'sizes', 'tags'];
const product = { sku: 'P-1', name: 'Mug', category: 'Mugs', colours: 'Blue #3d6f87', sizes: 'S; M', wholesale_price: '5', retail_price: '10', tags: 'clay', new: 'yes', bestseller: 'yes' };
const base = { brand: 'B', collection: 'C', intro: 'I', currency: 'GBP', locale: 'en-GB', contact: { website: 'w.example' }, products: [product] };

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<img\b(?![^>]*src="data:)/i, `${label}: injected img`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // Escaped text inside a quoted attribute value is fine; an unquoted javascript: URL is not.
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /javascript:/i, `${label}: javascript: URL in a tag`);
  }
}

function render(doc, opts) {
  const { model, errors } = buildModel(doc);
  if (errors.length) return null;
  return renderCatalog(model, { doc, ...opts });
}

test('attack strings in every catalog field, theme and format are escaped', () => {
  for (const attack of ATTACKS) {
    const docs = [
      ...DOC_FIELDS.map((f) => ({ ...base, [f]: attack.slice(0, f === 'brand' || f === 'collection' ? 60 : 120) })),
      ...NESTED.map(([o, k]) => ({ ...base, [o]: { ...(base[o] || {}), [k]: attack } })),
      { ...base, sections: [{ category: 'Mugs', intro: attack }] },
      { ...base, labels: { contents: attack.slice(0, 40), page: attack.slice(0, 40), orderform: attack.slice(0, 40) } },
    ];
    for (const doc of docs) {
      for (const theme of THEME_IDS) {
        for (const format of FORMATS) {
          const html = render(doc, { theme, format });
          assert.ok(html, `renders: ${JSON.stringify(doc).slice(0, 80)}`);
          assertSafe(html, `${theme}/${format}: ${attack}`);
        }
      }
    }
  }
});

test('attack strings in every product column are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of PRODUCT_FIELDS) {
      const value = field === 'sizes' ? attack.replace(/[;,|]/g, ' ').slice(0, 8) : field === 'tags' ? attack.replace(/[;,|]/g, ' ').slice(0, 24) : attack.slice(0, 32);
      const doc = { ...base, products: [{ ...product, [field]: value }] };
      for (const format of FORMATS) {
        const html = render(doc, { format, theme: THEME_IDS[format.length % THEME_IDS.length] });
        assert.ok(html, `${field} renders`);
        assertSafe(html, `${field}/${format}: ${attack}`);
      }
    }
    const colour = { ...base, products: [{ ...product, colours: [{ name: attack.slice(0, 24), hex: '#123456' }] }] };
    assertSafe(render(colour, { format: 'orderform' }), `colour name: ${attack}`);
  }
});

test('hex codes and image URLs cannot break out of attributes', () => {
  const badHex = buildModel({ ...base, products: [{ ...product, colours: [{ name: 'Red', hex: '#fff;background:url(x)' }] }] });
  assert.ok(badHex.errors.length, 'a bad hex is an error, not a style');
  const badImg = buildModel({ ...base, products: [{ ...product, image: 'javascript:alert(1)' }] });
  assert.ok(badImg.errors.length);
  const quoted = render({ ...base, products: [{ ...product, image: 'https://img.example/a.png" onerror="alert(1)' }] }, { format: 'linesheet' });
  assert.match(quoted, /src="https:\/\/img\.example\/a\.png&quot; onerror=&quot;alert\(1\)"/);
  assertSafe(quoted.replace(/<img [^>]*img\.example[^>]*>/g, ''), 'remote image');
});

test('the lang attribute cannot break out of its quotes', () => {
  const r = buildModel({ ...base, lang: 'en" onload="alert(1)' });
  assert.ok(r.errors.length, 'a bad lang is rejected by validate');
});

test('preview escapes too', () => {
  const doc = { ...base, brand: ATTACKS[0], collection: ATTACKS[1].slice(0, 60), tagline: ATTACKS[2] };
  const { model } = buildModel(doc);
  assertSafe(renderPreview(model, { doc, themes: THEME_IDS }), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('').trim() || 'x';
  for (let i = 0; i < CASES; i++) {
    const doc = {
      ...base,
      brand: text(10).slice(0, 50),
      tagline: text(12),
      products: [{ sku: text(4).slice(0, 20), name: text(8).slice(0, 60), category: text(4).slice(0, 30), description: text(20).slice(0, 200), wholesale_price: '1', retail_price: '2' }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    const format = FORMATS[i % FORMATS.length];
    try {
      const html = render(doc, { theme, format });
      assert.ok(html, 'valid doc renders');
      assertSafe(html, `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
