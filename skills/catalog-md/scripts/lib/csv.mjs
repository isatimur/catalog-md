// A small RFC 4180 CSV reader: quoted fields, doubled quotes, commas and
// line breaks inside quotes, CRLF or LF, a leading byte-order mark.
// Semicolon- or tab-separated files work too: the first line picks the separator.

/** Guess the separator from the header line: comma, semicolon or tab. */
function sniff(text) {
  const head = text.slice(0, text.search(/\r?\n|$/));
  const counts = [',', ';', '\t'].map((c) => [c, head.split(c).length - 1]);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ',';
}

/** Parse CSV text into an array of rows (arrays of strings). Throws on an unclosed quote. */
export function parseCsvRows(text) {
  let s = String(text ?? '');
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
  const sep = sniff(s);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let line = 1;
  let quoteLine = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else {
        if (ch === '\n') line++;
        field += ch;
      }
      continue;
    }
    if (ch === '"' && field === '') {
      quoted = true;
      quoteLine = line;
    } else if (ch === sep) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      line++;
    } else field += ch;
  }
  if (quoted) throw new Error(`a quoted field that starts on line ${quoteLine} never closes; add the closing "`);
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  // Drop empty lines.
  return rows.filter((r) => r.some((f) => f.trim() !== ''));
}

/** Turn a header name into a key: "Wholesale Price" -> "wholesale_price". */
export function headerKey(name) {
  return String(name).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '');
}

/**
 * Parse CSV text into objects keyed by the header row.
 * Returns { header, records } where each record has a `_row` (1-based data row number).
 */
export function parseCsv(text) {
  const rows = parseCsvRows(text);
  if (!rows.length) return { header: [], records: [] };
  const header = rows[0].map(headerKey);
  const records = rows.slice(1).map((r, i) => {
    const rec = { _row: i + 1 };
    header.forEach((k, j) => {
      if (k) rec[k] = (r[j] ?? '').trim();
    });
    if (r.length > header.length && r.slice(header.length).some((f) => f.trim() !== '')) rec._extra = r.length - header.length;
    return rec;
  });
  return { header, records };
}
