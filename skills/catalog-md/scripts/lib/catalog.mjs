// Load a catalog: the JSON, its product rows (CSV or inline), and local images
// as data URIs. Never fetches anything: remote image URLs pass through only
// when the user wrote them, and the browser loads them, not this engine.

import fs from 'node:fs';
import path from 'node:path';
import { validate, normalizeProducts } from './validate.mjs';
import { parseCsv } from './csv.mjs';
import { parseMoney, formatMoney } from './money.mjs';
import { labelsFor } from './labels.mjs';
import { langDir } from './text.mjs';

const MIME = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' };
const BIG_IMAGE = 1.5 * 1024 * 1024;

/** Read a local image into a data URI. Returns { src } or { warning }. */
export function imageDataUri(file) {
  const mime = MIME[path.extname(file).toLowerCase()];
  if (!mime) return { warning: `${file}: not a supported image (use ${Object.keys(MIME).join(', ')}); a placeholder shows instead` };
  let buf;
  try {
    buf = fs.readFileSync(file);
  } catch (e) {
    return { warning: `${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}; a placeholder shows instead` };
  }
  const out = { src: `data:${mime};base64,${buf.toString('base64')}` };
  if (buf.length > BIG_IMAGE) out.warning = `${file} is ${(buf.length / 1048576).toFixed(1)} MB; the HTML grows by that much. Shrink it to under 1.5 MB.`;
  return out;
}

/**
 * Build the render model from a parsed catalog document.
 *   baseDir:      folder the JSON lives in; CSV and image paths are relative to it
 *   productsFile: overrides doc.products (the --products flag)
 * Returns { model, errors, warnings }. model is null when there are errors.
 */
export function buildModel(doc, { baseDir = process.cwd(), productsFile } = {}) {
  const { errors, warnings } = validate(productsFile ? { ...doc, products: productsFile } : doc);
  if (errors.length) return { model: null, errors, warnings };
  const source = productsFile ?? doc.products;
  let rows;
  let label = 'products';
  let imageDir = baseDir;
  if (typeof source === 'string') {
    const file = path.resolve(productsFile ? process.cwd() : baseDir, source);
    label = path.basename(file);
    imageDir = path.dirname(file);
    let text;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch (e) {
      return { model: null, errors: [`cannot read the products file ${source}: ${e.code === 'ENOENT' ? 'no such file (the path is relative to the catalog JSON)' : e.message}`], warnings };
    }
    try {
      rows = parseCsv(text).records;
    } catch (e) {
      return { model: null, errors: [`${label}: ${e.message}`], warnings };
    }
  } else rows = source.map((r, i) => ({ ...r, _row: i + 1 }));

  const res = normalizeProducts(rows, { currency: doc.currency, source: label });
  warnings.push(...res.warnings);
  if (res.errors.length) return { model: null, errors: res.errors, warnings };
  for (const p of res.products) {
    if (p.image?.path) {
      const file = path.resolve(imageDir, p.image.path);
      const img = imageDataUri(file);
      if (img.warning) warnings.push(`${label} row ${p.row} (${p.sku}): ${img.warning}`);
      p.image = img.src ? { src: img.src } : null;
    } else if (p.image?.url) p.image = { src: p.image.url, remote: true };
  }
  return { model: makeModel(doc, res.products), errors: [], warnings };
}

/** Group products into sections and resolve locale, labels and terms. */
export function makeModel(doc, products) {
  const locale = doc.locale || doc.lang || 'en';
  const lang = doc.lang || locale.split('-')[0];
  const labels = labelsFor(lang, doc.labels);
  const currency = doc.currency;
  const money = (minor) => formatMoney(minor, { currency, locale });
  const order = [];
  const byCat = new Map();
  for (const s of doc.sections || []) {
    if (!byCat.has(s.category)) {
      byCat.set(s.category, { name: s.category, intro: s.intro || '', products: [] });
      order.push(s.category);
    }
  }
  for (const p of products) {
    const cat = p.category;
    if (!byCat.has(cat)) {
      byCat.set(cat, { name: cat, intro: '', products: [] });
      order.push(cat);
    }
    byCat.get(cat).products.push(p);
  }
  const sections = order.map((c) => byCat.get(c)).filter((s) => s.products.length);
  const terms = { ...(doc.terms || {}) };
  if (terms.minimum_order !== undefined) {
    const m = terms.minimum_order;
    const parsed = typeof m === 'number' || /^[\s\d.,]+$/.test(String(m)) ? parseMoney(m, currency) : { value: null };
    terms.minimum_order = parsed.value !== null && parsed.value !== undefined ? money(parsed.value) : String(m);
  }
  return {
    brand: doc.brand,
    collection: doc.collection || '',
    tagline: doc.tagline || '',
    intro: doc.intro || '',
    contact: doc.contact || {},
    terms,
    currency,
    locale,
    lang,
    dir: langDir(lang),
    labels,
    money,
    sections,
    products,
  };
}

/** Read a catalog JSON file and build the model. Throws with every problem listed. */
export function loadCatalogFile(file, { productsFile } = {}) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  let doc;
  try {
    doc = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
  const { model, errors, warnings } = buildModel(doc, { baseDir: path.dirname(path.resolve(file)), productsFile });
  return { doc, model, errors, warnings };
}
