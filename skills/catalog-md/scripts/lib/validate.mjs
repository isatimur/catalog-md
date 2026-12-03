// Validate a catalog document and its product rows. Zero dependencies: this
// mirrors schema/catalog-md.schema.json, and test/engine.test.mjs keeps the two in step.
// Product rows come from a CSV file or an inline array; normalizeProducts turns
// either into clean objects with prices in integer minor units.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS, ORIENTATIONS } from './papers.mjs';
import { charCount } from './text.mjs';
import { isCurrency, parseMoney } from './money.mjs';
import { LABEL_KEYS } from './labels.mjs';
import { headerKey } from './csv.mjs';

export const FORMATS = ['linesheet', 'lookbook', 'pricelist', 'orderform'];
export const PRICE_MODES = ['wholesale', 'retail', 'both', 'none'];
export const LIMITS = { brand: 60, collection: 60, tagline: 120, intro: 600 };
export const CONTACT_FIELDS = ['name', 'email', 'phone', 'website', 'address'];
export const TERM_FIELDS = ['minimum_order', 'lead_time', 'payment', 'shipping', 'notes'];
export const CONTACT_MAX = 120;
export const TERM_MAX = 160;
export const SECTION_INTRO_MAX = 400;
export const LABEL_MAX = 40;
export const REQUIRED = ['brand', 'currency', 'products'];
const FIELDS = ['$schema', 'brand', 'collection', 'tagline', 'intro', 'contact', 'currency', 'locale', 'lang', 'terms', 'sections', 'products', 'theme', 'paper', 'orientation', 'format', 'prices', 'labels'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

// Product columns. Keys are the canonical names; aliases are what people write.
export const PRODUCT_LIMITS = { sku: 32, name: 70, category: 40, description: 240, tag: 24 };
export const MAX_COLOURS = 8;
export const MAX_SIZES = 8;
export const MAX_TAGS = 6;
export const COLUMNS = ['sku', 'name', 'category', 'description', 'colours', 'sizes', 'wholesale_price', 'retail_price', 'moq', 'image', 'tags', 'new', 'bestseller'];
const ALIASES = {
  sku: ['sku', 'ref', 'reference', 'referência', 'referencia', 'code', 'item_code', 'style', 'style_number', 'article'],
  name: ['name', 'product', 'product_name', 'title', 'nome', 'nombre', 'produto', 'producto'],
  category: ['category', 'section', 'collection', 'type', 'categoria', 'categoría'],
  description: ['description', 'desc', 'details', 'descrição', 'descricao', 'descripción', 'descripcion'],
  colours: ['colours', 'colour', 'colors', 'color', 'variants', 'colourways', 'cores', 'cor', 'colores'],
  sizes: ['sizes', 'size', 'size_run', 'tamanhos', 'tamanho', 'tallas', 'talla'],
  wholesale_price: ['wholesale_price', 'wholesale', 'price_wholesale', 'ws_price', 'trade_price', 'whs', 'preço_grossista', 'preco_grossista', 'precio_mayorista'],
  retail_price: ['retail_price', 'retail', 'price_retail', 'rrp', 'msrp', 'srp', 'price', 'pvp'],
  moq: ['moq', 'min_qty', 'minimum', 'min_order', 'minimum_order_quantity', 'case_pack'],
  image: ['image', 'image_url', 'image_path', 'photo', 'img', 'picture', 'imagem', 'imagen', 'foto'],
  tags: ['tags', 'tag', 'keywords', 'etiquetas'],
  new: ['new', 'is_new', 'new_in', 'novo', 'nuevo'],
  bestseller: ['bestseller', 'best_seller', 'is_bestseller', 'top_seller', 'mais_vendido'],
};
const ALIAS_TO = new Map(Object.entries(ALIASES).flatMap(([k, list]) => list.map((a) => [a, k])));
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const TRUE = new Set(['y', 'yes', 'true', '1', 'x', '✓', 'sim', 's', 'si', 'sí', 'oui', 'ja']);
const FALSE = new Set(['', 'n', 'no', 'false', '0', 'não', 'nao', 'non', 'nein']);

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string';

/** Check a catalog document (the JSON). Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (!isText(doc.brand) || doc.brand.trim() === '') errors.push('"brand" is required and must be non-empty text');
  if (doc.currency === undefined) errors.push('"currency" is required: a three-letter code such as "GBP", "EUR" or "USD"');
  else if (!isCurrency(doc.currency)) errors.push(`"currency" is "${doc.currency}"; use a three-letter code in capitals, such as "GBP", "EUR" or "USD"`);
  if (doc.products === undefined) errors.push('"products" is required: the path of a CSV file (such as "products.csv") or a list of products');
  else if (!(isText(doc.products) && doc.products.trim()) && !Array.isArray(doc.products)) errors.push('"products" must be a CSV file path or a list of products');
  else if (Array.isArray(doc.products) && !doc.products.every(isObj)) errors.push('"products" list must hold objects, one per product');
  for (const key of ['$schema', 'collection', 'tagline', 'intro', 'locale', 'lang', 'theme', 'paper', 'orientation', 'format', 'prices']) {
    if (doc[key] !== undefined && !isText(doc[key])) errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (isText(doc[key]) && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  const enums = [['theme', THEME_IDS], ['paper', PAPER_IDS], ['orientation', ORIENTATIONS], ['format', FORMATS], ['prices', PRICE_MODES]];
  for (const [key, list] of enums) {
    if (isText(doc[key]) && !list.includes(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use one of: ${list.join(', ')}`);
  }
  for (const key of ['locale', 'lang']) {
    if (isText(doc[key]) && !LANG.test(doc[key])) errors.push(`"${key}" is "${doc[key]}"; use a language tag such as "en-GB", "pt-PT" or "ar"`);
  }
  if (isText(doc.locale) && LANG.test(doc.locale)) {
    try {
      new Intl.NumberFormat(doc.locale);
    } catch {
      errors.push(`"locale" is "${doc.locale}"; use a language tag such as "en-GB" or "pt-PT"`);
    }
  }
  nested(doc, 'contact', CONTACT_FIELDS, CONTACT_MAX, errors);
  nested(doc, 'terms', TERM_FIELDS, TERM_MAX, errors);
  if (isObj(doc.terms) && doc.terms.minimum_order !== undefined && isCurrency(doc.currency)) {
    const m = doc.terms.minimum_order;
    if (typeof m === 'number' || (isText(m) && /^[\s\d.,]+$/.test(m))) {
      const r = parseMoney(m, doc.currency);
      if (r.error) errors.push(`"terms.minimum_order": ${r.error}`);
    }
  }
  if (doc.sections !== undefined) {
    if (!Array.isArray(doc.sections)) errors.push('"sections" must be a list of { "category", "intro" } objects');
    else {
      doc.sections.forEach((s, i) => {
        if (!isObj(s) || !isText(s.category) || !s.category.trim()) return errors.push(`"sections[${i}]" needs a "category" name`);
        for (const k of Object.keys(s)) if (!['category', 'intro'].includes(k)) errors.push(`"sections[${i}]": unknown field "${k}" (allowed: category, intro)`);
        if (s.intro !== undefined && !isText(s.intro)) errors.push(`"sections[${i}].intro" must be text`);
        if (isText(s.intro) && charCount(s.intro) > SECTION_INTRO_MAX) errors.push(`"sections[${i}].intro" has ${charCount(s.intro)} characters; the limit is ${SECTION_INTRO_MAX}`);
      });
    }
  }
  if (doc.labels !== undefined) {
    if (!isObj(doc.labels)) errors.push('"labels" must be an object of words, such as { "contents": "Inhalt" }');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`"labels.${k}" is not a label (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (!isText(v)) errors.push(`"labels.${k}" must be text`);
        else if (charCount(v) > LABEL_MAX) errors.push(`"labels.${k}" has ${charCount(v)} characters; the limit is ${LABEL_MAX}`);
      }
    }
  }
  return { errors, warnings };
}

function nested(doc, key, fields, max, errors) {
  const v = doc[key];
  if (v === undefined) return;
  if (!isObj(v)) return errors.push(`"${key}" must be an object with: ${fields.join(', ')}`);
  for (const [k, val] of Object.entries(v)) {
    if (!fields.includes(k)) errors.push(`"${key}.${k}" is unknown (allowed: ${fields.join(', ')})`);
    else if (!(isText(val) || (k === 'minimum_order' && typeof val === 'number'))) errors.push(`"${key}.${k}" must be text`);
    else if (isText(val) && charCount(val) > max) errors.push(`"${key}.${k}" has ${charCount(val)} characters; the limit is ${max}`);
  }
}

/** Split a list cell: "S; M; L", "S|M|L", or "S, M, L" when there is no ; or |. */
export function splitList(value) {
  if (Array.isArray(value)) return value.map((v) => (isObj(v) ? v : String(v ?? '').trim())).filter(Boolean);
  const s = String(value ?? '').trim();
  if (!s) return [];
  const sep = /[;|]/.test(s) ? /\s*[;|]\s*/ : /\s*,\s*/;
  return s.split(sep).map((v) => v.trim()).filter(Boolean);
}

/** "Oat #E8DCC4" -> { name: "Oat", hex: "#e8dcc4" }; "Oat" -> { name: "Oat", hex: null }. */
export function parseColour(value) {
  if (isObj(value)) return { name: String(value.name ?? '').trim(), hex: value.hex ? String(value.hex).trim() : null };
  const s = String(value).trim();
  const m = s.match(/^(.*?)\s*(#[0-9A-Za-z]+)$/);
  if (m) return { name: m[1].trim() || m[2], hex: m[2] };
  return { name: s, hex: null };
}

function flag(value) {
  if (typeof value === 'boolean') return { value };
  const s = String(value ?? '').trim().toLowerCase();
  if (TRUE.has(s)) return { value: true };
  if (FALSE.has(s)) return { value: false };
  return { error: `"${value}" is not yes or no` };
}

/** Map raw keys (any header spelling) to canonical columns. Returns { record, unknown }. */
export function canonicalRecord(raw) {
  const record = {};
  const unknown = [];
  for (const [k, v] of Object.entries(raw)) {
    if (k.startsWith('_')) continue;
    const key = ALIAS_TO.get(headerKey(k));
    if (!key) unknown.push(k);
    else if (record[key] === undefined || record[key] === '') record[key] = v;
  }
  return { record, unknown };
}

/**
 * Turn raw product rows into clean products.
 *   rows:     objects from the CSV (with _row) or the inline list
 *   currency: ISO code, for prices
 *   source:   a label for messages, such as "products.csv"
 * Returns { products, errors, warnings }. Image paths stay as written; the loader resolves them.
 */
export function normalizeProducts(rows, { currency, source = 'products' } = {}) {
  const products = [];
  const errors = [];
  const warnings = [];
  const seen = new Map();
  const unknownCols = new Set();
  if (!rows.length) errors.push(`${source}: no products; add at least one row under the header`);
  rows.forEach((raw, i) => {
    const rowNo = raw._row ?? i + 1;
    const { record: r, unknown } = canonicalRecord(raw);
    unknown.forEach((u) => unknownCols.add(u));
    const where = `${source} row ${rowNo}${r.sku ? ` (${String(r.sku).trim()})` : ''}`;
    const err = (m) => errors.push(`${where}: ${m}`);
    if (raw._extra) err(`has ${raw._extra} more cell${raw._extra > 1 ? 's' : ''} than the header; quote any cell that holds a comma`);
    const text = (key) => (r[key] === undefined || r[key] === null ? '' : typeof r[key] === 'string' ? r[key].trim() : typeof r[key] === 'number' ? String(r[key]) : null);
    const p = { sku: '', name: '', category: '', description: '', colours: [], sizes: [], wholesale: null, retail: null, moq: null, image: null, tags: [], isNew: false, bestseller: false };
    for (const key of ['sku', 'name', 'category', 'description']) {
      const v = text(key);
      if (v === null) {
        err(`"${key}" must be text`);
        continue;
      }
      if (charCount(v) > PRODUCT_LIMITS[key]) err(`"${key}" has ${charCount(v)} characters; the limit is ${PRODUCT_LIMITS[key]}`);
      p[key] = v;
    }
    if (!p.sku) err('"sku" is empty; every product needs a unique code');
    if (!p.name) err('"name" is empty');
    if (p.sku) {
      if (seen.has(p.sku)) err(`SKU "${p.sku}" repeats row ${seen.get(p.sku)}; every SKU must be unique`);
      else seen.set(p.sku, rowNo);
    }
    const colours = splitList(r.colours).map(parseColour);
    if (colours.length > MAX_COLOURS) err(`has ${colours.length} colours; the limit is ${MAX_COLOURS}`);
    for (const c of colours) {
      if (c.hex && !HEX.test(c.hex)) err(`colour "${c.name} ${c.hex}": write the hex code like #3a5f7d`);
      if (!c.name) err('a colour has no name');
      if (charCount(c.name) > PRODUCT_LIMITS.tag) err(`colour "${c.name}" has ${charCount(c.name)} characters; the limit is ${PRODUCT_LIMITS.tag}`);
      if (c.hex && HEX.test(c.hex)) c.hex = c.hex.toLowerCase();
    }
    p.colours = colours.slice(0, MAX_COLOURS);
    p.sizes = splitList(r.sizes);
    if (p.sizes.length > MAX_SIZES) err(`has ${p.sizes.length} sizes; the limit is ${MAX_SIZES}`);
    for (const s of p.sizes) if (charCount(s) > 8) err(`size "${s}" is longer than 8 characters`);
    p.tags = splitList(r.tags);
    if (p.tags.length > MAX_TAGS) err(`has ${p.tags.length} tags; the limit is ${MAX_TAGS}`);
    for (const t of p.tags) if (charCount(t) > PRODUCT_LIMITS.tag) err(`tag "${t}" has ${charCount(t)} characters; the limit is ${PRODUCT_LIMITS.tag}`);
    if (currency) {
      for (const [col, key] of [['wholesale_price', 'wholesale'], ['retail_price', 'retail']]) {
        const res = parseMoney(r[col], currency);
        if (res.error) err(`"${col}": ${res.error}`);
        else p[key] = res.value;
      }
      if (p.wholesale !== null && p.retail !== null && p.wholesale > p.retail) warnings.push(`${where}: the wholesale price is higher than the retail price`);
    }
    const moq = text('moq');
    if (moq) {
      if (!/^\d{1,5}$/.test(moq) || Number(moq) < 1) err(`"moq" is "${moq}"; write a whole number of 1 or more`);
      else p.moq = Number(moq);
    }
    const img = text('image');
    if (img) {
      if (/^https?:\/\//i.test(img)) p.image = { url: img };
      else if (/^[a-z][a-z0-9+.-]*:/i.test(img) && !/^[a-z]:[\\/]/i.test(img)) err(`"image" is "${img.slice(0, 40)}"; use a local file path or an http(s) URL`);
      else p.image = { path: img };
    }
    for (const key of ['new', 'bestseller']) {
      if (r[key] === undefined) continue;
      const f = flag(r[key]);
      if (f.error) err(`"${key}": ${f.error}; write yes or no`);
      else p[key === 'new' ? 'isNew' : 'bestseller'] = f.value;
    }
    p.row = rowNo;
    products.push(p);
  });
  if (unknownCols.size) warnings.push(`${source}: ignored column${unknownCols.size > 1 ? 's' : ''} ${[...unknownCols].map((c) => `"${c}"`).join(', ')} (known: ${COLUMNS.join(', ')})`);
  return { products, errors, warnings };
}
