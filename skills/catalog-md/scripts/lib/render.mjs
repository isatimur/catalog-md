// Render a catalog model to one self-contained, print-ready HTML file.
// Pages are laid out here, in the engine, so the page count is known before
// the browser opens the file: the contents page lists real page numbers, and
// npm run print-check can compare the PDF against the plan.

import { esc, textDir } from './text.mjs';
import { pageSize, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { BASE_CSS, FIT_SCRIPT, ROW } from './base-css.mjs';

export const DEFAULTS = {
  linesheet: { orientation: 'landscape', prices: 'both' },
  lookbook: { orientation: 'portrait', prices: 'retail' },
  pricelist: { orientation: 'portrait', prices: 'both' },
  orderform: { orientation: 'portrait', prices: 'wholesale' },
};

// Page frame in mm. base-css.mjs uses the same numbers.
const FRAME = { top: 11, bottom: 9, head: 10, foot: 6, gap: 4 };
const bodyHeight = (ph) => ph - FRAME.top - FRAME.bottom - FRAME.head - FRAME.foot - 2 * FRAME.gap;
export { ROW };

// ---------- small pieces ----------

const a = (text) => `dir="${textDir(text)}"`;
const t = (tag, cls, text) => (text ? `<${tag} class="${cls}" ${a(text)}>${esc(text)}</${tag}>` : '');

function initials(name) {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  const first = (w) => [...w][0] || '';
  return (first(words[0] || '') + (words[1] ? first(words[1]) : '')).toUpperCase();
}

/** The product picture, or a typographic placeholder. Never an invented image. */
function picture(p, cls) {
  if (p.image?.src) {
    const remote = p.image.remote ? ' referrerpolicy="no-referrer"' : '';
    return `<img class="${cls}" src="${esc(p.image.src)}" alt="${esc(p.name)}"${remote}>`;
  }
  return `<div class="ph ${cls}" role="img" aria-label="${esc(p.name)}"><span class="ph-mark" ${a(p.name)}>${esc(initials(p.name))}</span><span class="ph-name" ${a(p.name)}>${esc(p.name)}</span></div>`;
}

function badges(p, L) {
  const out = [];
  if (p.isNew) out.push(`<span class="badge b-new">${esc(L.new)}</span>`);
  if (p.bestseller) out.push(`<span class="badge b-best">${esc(L.bestseller)}</span>`);
  return out.length ? `<span class="badges">${out.join('')}</span>` : '';
}

/** A colour dot. The hex is validated (#abc or #aabbcc) before it reaches the style attribute. */
const swatch = (c) => (c.hex ? `<span class="sw" style="--sw:${esc(c.hex)}" title="${esc(c.name)}"></span>` : `<span class="sw sw-none" title="${esc(c.name)}"></span>`);

function swatchRow(p, withNames = true) {
  if (!p.colours.length) return '';
  const names = p.colours.map((c) => c.name).join(', ');
  return `<p class="swatches">${p.colours.map(swatch).join('')}${withNames ? `<span class="sw-names" ${a(names)}>${esc(names)}</span>` : ''}</p>`;
}

const sizesLine = (p) => (p.sizes.length ? `<p class="sizes">${p.sizes.map((s) => `<span>${esc(s)}</span>`).join('')}</p>` : '');

function prices(p, m, mode, short = true) {
  const L = m.labels;
  const rows = [];
  const fmt = (v) => (v === null ? esc(L.onRequest) : esc(m.money(v)));
  if (mode === 'wholesale' || mode === 'both') rows.push(`<div class="pr pr-ws"><dt>${esc(short ? L.wholesaleShort : L.wholesale)}</dt><dd>${fmt(p.wholesale)}</dd></div>`);
  if (mode === 'retail' || mode === 'both') rows.push(`<div class="pr pr-rt"><dt>${esc(short ? L.retailShort : L.retail)}</dt><dd>${fmt(p.retail)}</dd></div>`);
  if (p.moq && mode !== 'retail') rows.push(`<div class="pr pr-moq"><dt>${esc(L.moq)}</dt><dd>${p.moq}</dd></div>`);
  return rows.length ? `<dl class="prices">${rows.join('')}</dl>` : '';
}

function termsList(m, { currency = true, notes: withNotes = true } = {}) {
  const L = m.labels;
  const T = m.terms;
  const rows = [
    [L.minimumOrder, T.minimum_order],
    [L.leadTime, T.lead_time],
    [L.payment, T.payment],
    [L.shipping, T.shipping],
    currency ? [L.currency, m.currency] : null,
  ].filter((r) => r && r[1]);
  const notes = T.notes && withNotes ?`<p class="terms-note" ${a(T.notes)}>${esc(T.notes)}</p>` : '';
  if (!rows.length && !notes) return '';
  return `<div class="terms"><dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd ${a(v)}>${esc(v)}</dd></div>`).join('')}</dl>${notes}</div>`;
}

function contactBlock(m) {
  const c = m.contact;
  const lines = [c.name, c.address, c.phone, c.email, c.website].filter(Boolean);
  if (!lines.length) return '';
  return `<address class="contact">${lines.map((l) => `<span ${a(l)}>${esc(l)}</span>`).join('')}</address>`;
}

const pad2 = (n) => String(n).padStart(2, '0');

// ---------- pagination ----------

/** Split rows (each { h }) into pages: `first` and `rest` are capacities in mm; `tail` must fit after the last row. */
export function paginate(rows, { first, rest, tail = 0 }) {
  const pages = [[]];
  let room = first;
  for (const row of rows) {
    if (row.h > room && pages[pages.length - 1].length) {
      // Do not leave a section heading alone at the foot of a page.
      const cur = pages[pages.length - 1];
      const carry = cur.length && cur[cur.length - 1].section && !row.section ? [cur.pop()] : [];
      pages.push(carry);
      room = rest - carry.reduce((s, r) => s + r.h, 0);
    }
    pages[pages.length - 1].push(row);
    room -= row.h;
  }
  if (tail && room < tail) pages.push([]);
  return pages;
}

const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

/** Cards per line-sheet page: columns x rows. */
export const gridFor = (orientation) => (orientation === 'landscape' ? { cols: 4, rows: 2 } : { cols: 3, rows: 3 });

// ---------- page plans ----------
// A plan is a list of { kind, ... } page objects. Rendering fills in numbers.

function planOrderForm(m, size, mode) {
  const body = bodyHeight(size.h);
  const rows = [];
  for (const s of m.sections) {
    if (s.name && m.sections.length > 1) rows.push({ section: s.name, h: ROW.ofSection });
    for (const p of s.products) {
      const variants = p.colours.length ? p.colours : [null];
      variants.forEach((c, i) => rows.push({ p, colour: c, firstOf: i === 0, h: ROW.ofRow }));
    }
  }
  const pages = paginate(rows, { first: body - ROW.ofBuyer - ROW.ofHead, rest: body - ROW.ofHead, tail: ROW.ofTotals });
  return pages.map((r, i) => ({ kind: 'orderform', rows: r, first: i === 0, last: i === pages.length - 1, mode }));
}

function planPriceList(m, size, mode) {
  const body = bodyHeight(size.h);
  const rows = [];
  for (const s of m.sections) {
    if (s.name) rows.push({ section: s.name, h: ROW.plSection });
    for (const p of s.products) rows.push({ p, h: ROW.plRow });
  }
  const pages = paginate(rows, { first: body - ROW.plIntro - ROW.plHead, rest: body - ROW.plHead });
  return pages.map((r, i) => ({ kind: 'pricelist', rows: r, first: i === 0, mode }));
}

/** Plan every page of a document. Exported for print-check and tests. */
export function planPages(m, { format, orientation, paper = DEFAULT_PAPER, prices, orderForm = true }) {
  const size = pageSize(paper, orientation);
  const mode = prices || DEFAULTS[format].prices;
  const pages = [];
  const contentsAt = () => pages.length;
  const sectionStarts = [];
  if (format === 'linesheet' || format === 'lookbook') {
    pages.push({ kind: 'cover', format });
    const withContents = m.sections.length > 1;
    if (withContents) pages.push({ kind: 'contents', format });
    if (format === 'linesheet') {
      const { cols, rows } = gridFor(orientation);
      m.sections.forEach((s, si) => {
        sectionStarts.push({ name: s.name, count: s.products.length, page: contentsAt() + 1, n: si + 1 });
        chunk(s.products, cols * rows).forEach((items, i) => pages.push({ kind: 'grid', section: s, n: si + 1, items, cont: i > 0, cols, rows, mode }));
      });
      if (orderForm) {
        const of = planOrderForm(m, size, 'wholesale');
        sectionStarts.push({ name: m.labels.orderform, page: contentsAt() + 1, n: null });
        pages.push(...of);
      }
    } else {
      m.sections.forEach((s, si) => {
        sectionStarts.push({ name: s.name, count: s.products.length, page: contentsAt() + 1, n: si + 1 });
        pages.push({ kind: 'opener', section: s, n: si + 1 });
        chunk(s.products, 2).forEach((items) => pages.push({ kind: 'items', section: s, n: si + 1, items, mode }));
      });
      pages.push({ kind: 'back' });
    }
    if (withContents) pages[1].entries = sectionStarts;
  } else if (format === 'pricelist') pages.push(...planPriceList(m, size, mode));
  else if (format === 'orderform') pages.push(...planOrderForm(m, size, prices === 'retail' ? 'retail' : 'wholesale'));
  else throw new Error(`unknown format "${format}"`);
  return { pages, size, mode };
}

// ---------- page renderers ----------

function frame(m, { cls, head, body, n, total, kindLabel }) {
  const L = m.labels;
  const brandLine = [m.brand, m.collection].filter(Boolean).join(' · ');
  const footLeft = m.contact.website || m.contact.email || kindLabel;
  return `<section class="page ${cls}">
<header class="pg-head"><p class="pg-section" ${a(head)}>${esc(head)}</p><p class="pg-brand" ${a(brandLine)}>${esc(brandLine)}</p></header>
<div class="pg-body">${body}</div>
<footer class="pg-foot"><span ${a(footLeft)}>${esc(footLeft)}</span><span class="pg-num">${esc(L.page)} ${n} / ${total}</span></footer>
</section>`;
}

function coverArt(m) {
  const ranked = [...m.products].sort((x, y) => (y.bestseller - x.bestseller) || (y.isNew - x.isNew));
  const withImg = ranked.filter((p) => p.image?.src).slice(0, 3);
  if (!withImg.length) return `<div class="cv-art cv-art-empty"><span class="cv-mono" ${a(m.brand)}>${esc(initials(m.brand))}</span></div>`;
  return `<div class="cv-art n${withImg.length}">${withImg.map((p) => `<figure class="cv-fig">${picture(p, 'cv-img')}</figure>`).join('')}</div>`;
}

function renderCover(m, page) {
  const L = m.labels;
  const kind = page.format === 'lookbook' ? L.lookbook : L.linesheet;
  const meta = page.format === 'lookbook'
    ? contactBlock({ contact: { website: m.contact.website, email: m.contact.email } })
    : `${termsList(m)}${contactBlock(m)}`;
  return `<section class="page bleed cover cover-${page.format}">
${coverArt(m)}
<div class="cv-text"><p class="cv-kind">${esc(kind)}</p><h1 class="cv-brand" ${a(m.brand)}>${esc(m.brand)}</h1>${t('p', 'cv-collection', m.collection)}${t('p', 'cv-tagline', m.tagline)}</div>
<div class="cv-meta">${meta}</div>
</section>`;
}

function renderContents(m, page, n, total) {
  const L = m.labels;
  const items = page.entries
    .map((e) => {
      const count = e.count ? `${e.count} ${e.count === 1 ? L.product : L.products}` : '';
      return `<li><span class="ct-n">${e.n ? pad2(e.n) : '—'}</span><span class="ct-name" ${a(e.name)}>${esc(e.name)}</span><span class="ct-count">${esc(count)}</span><span class="ct-page">${e.page}</span></li>`;
    })
    .join('');
  const intro = m.intro ? `<p class="ct-intro" ${a(m.intro)}>${esc(m.intro)}</p>` : '';
  const prices = page.format === 'linesheet' ? `<p class="ct-prices">${esc(L.pricesIn)} ${esc(m.currency)}. ${esc(L.pricesExclude)}</p>` : '';
  const side = intro || prices ? `<div class="ct-side">${intro}${prices}</div>` : '';
  return frame(m, { cls: 'contents', head: L.contents, n, total, kindLabel: L.contents, body: `<div class="ct"><h2 class="ct-title">${esc(L.contents)}</h2><ol class="ct-list">${items}</ol>${side}</div>` });
}

function card(p, m, mode) {
  return `<article class="card">
<figure class="c-img">${picture(p, 'pic')}${badges(p, m.labels)}</figure>
<div class="c-text"><p class="c-sku">${esc(p.sku)}</p><h3 class="c-name" ${a(p.name)}>${esc(p.name)}</h3>${t('p', 'c-desc', p.description)}${swatchRow(p)}${sizesLine(p)}${prices(p, m, mode)}</div>
</article>`;
}

function renderGrid(m, page, n, total) {
  const head = page.section.name ? `${pad2(page.n)} ${page.section.name}${page.cont ? ` (${m.labels.continued})` : ''}` : m.labels.linesheet;
  // A short section leaves whole rows empty: fill them with the section title and intro.
  const emptyRows = page.rows - Math.ceil(page.items.length / page.cols);
  const L = m.labels;
  const s = page.section;
  const count = s.products.length;
  const note = emptyRows > 0
    ? `<aside class="g-note" style="grid-row:span ${emptyRows}"><div class="g-head"><p class="g-n">${pad2(page.n)}</p><h2 class="g-title" ${a(s.name || m.collection)}>${esc(s.name || m.collection || m.brand)}</h2></div><div class="g-side">${t('p', 'g-intro', s.intro)}<p class="g-count">${count} ${esc(count === 1 ? L.product : L.products)}</p></div></aside>`
    : '';
  const cells = note + page.items.map((p) => card(p, m, page.mode)).join('');
  return frame(m, { cls: `grid-page g${page.cols}x${page.rows}`, head, n, total, kindLabel: m.labels.linesheet, body: `<div class="grid" style="--cols:${page.cols};--rows:${page.rows}">${cells}</div>` });
}

function renderOpener(m, page) {
  const s = page.section;
  const hero = s.products.find((p) => p.bestseller && p.image?.src) || s.products.find((p) => p.image?.src) || s.products[0];
  const list = s.products.map((p) => `<li ${a(p.name)}>${esc(p.name)}</li>`).join('');
  const title = s.name || m.collection || m.brand;
  return `<section class="page bleed opener">
<figure class="op-fig">${picture(hero, 'op-img')}</figure>
<div class="op-text"><p class="op-n">${pad2(page.n)}</p><h2 class="op-title" ${a(title)}>${esc(title)}</h2>${t('p', 'op-intro', s.intro)}<p class="op-label">${esc(m.labels.inThisSection)}</p><ul class="op-list">${list}</ul></div>
</section>`;
}

function renderItems(m, page, n, total) {
  const L = m.labels;
  const items = page.items
    .map((p) => {
      const tags = p.tags.length ? `<p class="lb-tags">${p.tags.map((x) => `<span ${a(x)}>${esc(x)}</span>`).join('')}</p>` : '';
      return `<article class="lb-item"><figure class="lb-fig">${picture(p, 'pic')}${badges(p, L)}</figure>
<div class="lb-text"><p class="lb-sku">${esc(p.sku)}</p><h3 class="lb-name" ${a(p.name)}>${esc(p.name)}</h3>${t('p', 'lb-desc', p.description)}${swatchRow(p)}${sizesLine(p)}${prices(p, m, page.mode, false)}${tags}</div></article>`;
    })
    .join('');
  const head = page.section.name ? `${pad2(page.n)} ${page.section.name}` : L.lookbook;
  return frame(m, { cls: `items n${page.items.length}`, head, n, total, kindLabel: L.lookbook, body: `<div class="lb">${items}</div>` });
}

function renderBack(m) {
  return `<section class="page bleed back"><div class="bk-inner"><p class="bk-kind">${esc(m.labels.order)}</p><h2 class="bk-brand" ${a(m.brand)}>${esc(m.brand)}</h2>${t('p', 'bk-collection', m.collection)}${termsList(m)}${contactBlock(m)}</div></section>`;
}

function renderPriceList(m, page, n, total) {
  const L = m.labels;
  const showWs = page.mode === 'wholesale' || page.mode === 'both';
  const showRt = page.mode === 'retail' || page.mode === 'both';
  const fmt = (v) => (v === null ? esc(L.onRequest) : esc(m.money(v)));
  const cols = 5 + showWs + showRt;
  const intro = page.first
    ? `<div class="pl-intro"><div><p class="pl-kind">${esc(L.pricelist)}</p><h1 class="pl-brand" ${a(m.brand)}>${esc(m.brand)}</h1>${t('p', 'pl-collection', m.collection)}</div>${termsList(m, { notes: false })}</div>`
    : '';
  const body = page.rows
    .map((r) => {
      if (r.section) return `<tr class="pl-sec"><th colspan="${cols}" scope="rowgroup" ${a(r.section)}>${esc(r.section)}</th></tr>`;
      const p = r.p;
      const flags = [p.isNew ? `<span class="flag f-new">${esc(L.new)}</span>` : '', p.bestseller ? `<span class="flag f-best">${esc(L.bestseller)}</span>` : ''].join('');
      const names = p.colours.map((c) => c.name).join(', ');
      return `<tr><td class="pl-sku">${esc(p.sku)}</td><td class="pl-name"><span ${a(p.name)}>${esc(p.name)}</span>${flags}</td><td class="pl-col">${p.colours.map(swatch).join('')}<span ${a(names)}>${esc(names)}</span></td><td class="pl-size">${esc(p.sizes.join(' '))}</td><td class="pl-num">${p.moq ?? ''}</td>${showWs ? `<td class="pl-num pl-money">${fmt(p.wholesale)}</td>` : ''}${showRt ? `<td class="pl-num pl-money">${fmt(p.retail)}</td>` : ''}</tr>`;
    })
    .join('');
  const colgroup = `<colgroup><col class="w-sku"><col class="w-name"><col class="w-col"><col class="w-size"><col class="w-moq">${showWs ? '<col class="w-money">' : ''}${showRt ? '<col class="w-money">' : ''}</colgroup>`;
  const head = `<thead><tr><th>${esc(L.sku)}</th><th>${esc(L.name)}</th><th>${esc(L.colours)}</th><th>${esc(L.sizes)}</th><th class="pl-num">${esc(L.moq)}</th>${showWs ? `<th class="pl-num">${esc(L.wholesale)}</th>` : ''}${showRt ? `<th class="pl-num">${esc(L.retail)}</th>` : ''}</tr></thead>`;
  return frame(m, { cls: 'pricelist', head: L.pricelist, n, total, kindLabel: L.pricelist, body: `${intro}<table class="pl-table">${colgroup}${head}<tbody>${body}</tbody></table>` });
}

function line(label, wide = false) {
  return `<div class="field${wide ? ' wide' : ''}"><span>${esc(label)}</span><i></i></div>`;
}

function renderOrderForm(m, page, n, total) {
  const L = m.labels;
  const priceKey = page.mode === 'retail' ? 'retail' : 'wholesale';
  const maxSizes = Math.max(1, ...page.rows.filter((r) => r.p).map((r) => r.p.sizes.length || 1));
  const buyer = page.first
    ? `<div class="of-top"><div class="of-title"><p class="of-kind">${esc(L.orderform)}</p><h1 class="of-brand" ${a(m.brand)}>${esc(m.brand)}</h1>${t('p', 'of-collection', m.collection)}</div><div class="of-buyer">${line(L.store, true)}${line(L.buyer)}${line(L.poNumber)}${line(L.email)}${line(L.phone)}${line(L.shipTo, true)}${line(L.deliveryBy)}${line(L.date)}</div></div>`
    : '';
  const rows = page.rows
    .map((r) => {
      if (r.section) return `<tr class="of-sec"><th colspan="7" scope="rowgroup" ${a(r.section)}>${esc(r.section)}</th></tr>`;
      const p = r.p;
      const sizes = p.sizes.length ? p.sizes : [''];
      const boxes = sizes.map((s) => `<span class="box"><small>${esc(s)}</small></span>`).join('');
      const price = p[priceKey] === null ? esc(L.onRequest) : esc(m.money(p[priceKey]));
      const colour = r.colour ? `${swatch(r.colour)}<span ${a(r.colour.name)}>${esc(r.colour.name)}</span>` : '<span class="muted">—</span>';
      return `<tr class="${r.firstOf ? 'of-first' : 'of-more'}"><td class="of-sku">${esc(p.sku)}</td><td class="of-name"><span ${a(p.name)}>${esc(p.name)}</span>${p.moq ? `<small>${esc(L.moq)} ${p.moq}</small>` : ''}</td><td class="of-col">${colour}</td><td class="of-boxes"><div class="boxes" style="--n:${maxSizes}">${boxes}</div></td><td class="of-num">${price}</td><td class="of-blank"></td><td class="of-blank"></td></tr>`;
    })
    .join('');
  const totals = page.last
    ? `<div class="of-totals"><div class="of-sign">${termsList(m, { currency: false })}<div class="of-sig">${line(L.signature, true)}${line(L.date)}</div></div><div class="of-sums">${[L.totalUnits, L.subtotal, L.shipping, L.total].map((x, i) => `<div class="sum${i === 3 ? ' grand' : ''}"><span>${esc(x)}</span><i></i></div>`).join('')}<p class="of-cur">${esc(L.pricesIn)} ${esc(m.currency)}</p></div></div>`
    : '';
  const table = page.rows.length
    ? `<table class="of-table"><colgroup><col class="w-sku"><col class="w-name"><col class="w-col"><col class="w-boxes"><col class="w-money"><col class="w-qty"><col class="w-money"></colgroup><thead><tr><th>${esc(L.sku)}</th><th>${esc(L.name)}</th><th>${esc(L.colour)}</th><th>${esc(L.quantityPerSize)}</th><th class="of-num">${esc(L.unitPrice)}</th><th class="of-num">${esc(L.qty)}</th><th class="of-num">${esc(L.lineTotal)}</th></tr></thead><tbody>${rows}</tbody></table>`
    : '';
  return frame(m, { cls: 'orderform', head: L.orderform, n, total, kindLabel: L.orderform, body: `${buyer}${table}${totals}` });
}

function renderPage(m, page, n, total) {
  switch (page.kind) {
    case 'cover': return renderCover(m, page);
    case 'contents': return renderContents(m, page, n, total);
    case 'grid': return renderGrid(m, page, n, total);
    case 'opener': return renderOpener(m, page);
    case 'items': return renderItems(m, page, n, total);
    case 'back': return renderBack(m);
    case 'pricelist': return renderPriceList(m, page, n, total);
    case 'orderform': return renderOrderForm(m, page, n, total);
    default: throw new Error(`unknown page kind ${page.kind}`);
  }
}

// ---------- documents ----------

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((x) => x.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** Resolve options against the document and the format defaults. */
export function resolveOptions(doc, opts = {}) {
  const format = opts.format || doc.format || 'linesheet';
  if (!DEFAULTS[format]) throw new Error(`unknown format "${format}"; use one of: ${Object.keys(DEFAULTS).join(', ')}`);
  return {
    format,
    theme: opts.theme || doc.theme || DEFAULT_THEME,
    paper: opts.paper || doc.paper || DEFAULT_PAPER,
    orientation: opts.orientation || doc.orientation || DEFAULTS[format].orientation,
    prices: opts.prices || doc.prices || DEFAULTS[format].prices,
    orderForm: opts.orderForm !== false,
    webfonts: opts.webfonts !== false,
  };
}

function docTitle(m, format) {
  return `${m.brand}${m.collection ? ` · ${m.collection}` : ''} · ${m.labels[format]}`;
}

function shell({ m, title, themes, size, body, webfonts }) {
  return `<!doctype html>
<html lang="${esc(m.lang)}" dir="${m.dir}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${size.w}mm ${size.h}mm;margin:0}
:root{--pw:${size.w}mm;--ph:${size.h}mm}
${BASE_CSS}
${themes.map((x) => x.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render every page of one document. `m` is the model from buildModel. */
export function renderCatalog(m, opts = {}) {
  const o = resolveOptions(opts.doc || {}, opts);
  const theme = pickTheme(o.theme);
  const { pages, size } = planPages(m, o);
  const html = pages.map((p, i) => renderPage(m, p, i + 1, pages.length)).join('\n');
  const body = `<main class="doc theme-${theme.id} fmt-${o.format} or-${o.orientation}" data-pages="${pages.length}">\n${html}\n</main>`;
  return shell({ m, title: docTitle(m, o.format), themes: [theme], size, body, webfonts: o.webfonts });
}

/** Render the cover and the first product page in several themes, side by side, for the user to pick one. */
export function renderPreview(m, opts = {}) {
  const o = resolveOptions(opts.doc || {}, opts);
  const ids = opts.themes || THEME_IDS.slice(0, 3);
  const list = ids.map(pickTheme);
  const { pages, size } = planPages(m, o);
  const pick = [0, pages.findIndex((p) => ['grid', 'items', 'pricelist', 'orderform'].includes(p.kind))].filter((i, k, all) => i >= 0 && all.indexOf(i) === k);
  const rows = list
    .map((th) => `<figure class="pv"><figcaption>${esc(th.id)} <span>· ${esc(th.label)}</span></figcaption><div class="pv-pages doc theme-${th.id} fmt-${o.format} or-${o.orientation}">${pick.map((i) => renderPage(m, pages[i], i + 1, pages.length)).join('\n')}</div></figure>`)
    .join('\n');
  return shell({ m, title: `${m.brand} · preview`, themes: list, size, body: `<main class="preview">${rows}</main>`, webfonts: o.webfonts });
}
