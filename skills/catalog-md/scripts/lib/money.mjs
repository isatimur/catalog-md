// Money as integer minor units (pence, cents, yen). Never floats.
// parseMoney turns "1,234.50" into 123450 for a 2-digit currency;
// formatMoney turns 123450 back into "£1,234.50" with Intl, exactly.

const digitCache = new Map();

/** Is this a currency code Intl knows? */
export function isCurrency(code) {
  if (typeof code !== 'string' || !/^[A-Z]{3}$/.test(code)) return false;
  if (typeof Intl.supportedValuesOf === 'function') return Intl.supportedValuesOf('currency').includes(code);
  try {
    new Intl.NumberFormat('en', { style: 'currency', currency: code });
    return true;
  } catch {
    return false;
  }
}

/** Number of minor-unit digits: GBP 2, JPY 0, BHD 3. */
export function minorDigits(currency) {
  if (!digitCache.has(currency)) {
    const d = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits;
    digitCache.set(currency, d);
  }
  return digitCache.get(currency);
}

/**
 * Parse a price as written in a spreadsheet into integer minor units.
 * Accepts 12, "12", "12.5", "12.50", "12,50", "1,234.50", "1.234,50", "£12.50".
 * Returns { value } or { error }. Empty input gives { value: null }.
 */
export function parseMoney(input, currency) {
  if (input === undefined || input === null || input === '') return { value: null };
  const d = minorDigits(currency);
  let s = typeof input === 'number' ? (Number.isFinite(input) ? String(input) : '') : String(input).trim();
  if (s === '') return { value: null };
  if (/e/i.test(s)) return { error: `"${input}" is not a plain price; write it like 12.50` };
  // Drop currency symbols, codes and spaces (including the narrow no-break space).
  s = s.replace(/[\s  ']/g, '').replace(/^[A-Za-z]{3}|[A-Za-z]{3}$/g, '').replace(/[^\d.,-]/g, '');
  const negative = s.startsWith('-');
  if (negative) return { error: `"${input}" is negative; prices must be zero or more` };
  if (!/^\d[\d.,]*$/.test(s)) return { error: `"${input}" is not a price; write it like 12.50` };
  const lastDot = s.lastIndexOf('.');
  const lastComma = s.lastIndexOf(',');
  let whole = s;
  let frac = '';
  if (lastDot !== -1 && lastComma !== -1) {
    const at = Math.max(lastDot, lastComma);
    whole = s.slice(0, at).replace(/[.,]/g, '');
    frac = s.slice(at + 1);
  } else if (lastDot !== -1 || lastComma !== -1) {
    const sep = lastDot !== -1 ? '.' : ',';
    const parts = s.split(sep);
    const tail = parts[parts.length - 1];
    // "1,234" or "1.234.567": a thousands separator. "12,5", "12.50" and "12.505": a decimal mark
    // (a lone dot is always decimal, so "12.505" is an error, never twelve thousand).
    if (parts.length > 2 || (sep === ',' && tail.length === 3 && d !== 3 && parts[0].length <= 3 && parts[0] !== '0')) {
      if (!parts.slice(1).every((p) => p.length === 3)) return { error: `"${input}" is not a price; write it like 1234.50` };
      whole = parts.join('');
    } else {
      whole = parts[0];
      frac = tail;
    }
  }
  if (!/^\d+$/.test(whole) || !/^\d*$/.test(frac)) return { error: `"${input}" is not a price; write it like 12.50` };
  if (frac.length > d) {
    return { error: d === 0 ? `"${input}" has decimals, but ${currency} has no minor unit; write a whole number` : `"${input}" has ${frac.length} decimals; ${currency} uses ${d}` };
  }
  const value = Number(whole) * 10 ** d + Number((frac + '0'.repeat(d)).slice(0, d) || 0);
  if (!Number.isSafeInteger(value)) return { error: `"${input}" is too large` };
  return { value };
}

/** Exact decimal string for minor units: 123450, 2 digits -> "1234.50". */
export function minorToDecimal(minor, digits) {
  const neg = minor < 0;
  const s = String(Math.abs(minor)).padStart(digits + 1, '0');
  const out = digits ? `${s.slice(0, s.length - digits)}.${s.slice(-digits)}` : s;
  return neg ? `-${out}` : out;
}

const fmtCache = new Map();

/** Format integer minor units with Intl, from an exact decimal string (no float rounding). */
export function formatMoney(minor, { currency, locale }) {
  if (!Number.isSafeInteger(minor)) throw new Error(`formatMoney needs integer minor units, got ${minor}`);
  const key = `${locale}|${currency}`;
  if (!fmtCache.has(key)) {
    const d = minorDigits(currency);
    fmtCache.set(key, new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: d, maximumFractionDigits: d }));
  }
  return fmtCache.get(key).format(minorToDecimal(minor, minorDigits(currency)));
}

/** Sum integer minor units, refusing anything that is not an integer. */
export function sumMinor(values) {
  let total = 0;
  for (const v of values) {
    if (!Number.isSafeInteger(v)) throw new Error(`sumMinor needs integer minor units, got ${v}`);
    total += v;
  }
  if (!Number.isSafeInteger(total)) throw new Error('total is too large');
  return total;
}
