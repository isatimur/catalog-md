// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/catalog-md/scripts/catalog-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'catalog-md.mjs');
const ENGINE = path.join(root, 'skills', 'catalog-md', 'scripts', 'catalog-md.mjs');
const example = path.join(root, 'examples', 'hallbo-ceramics', 'catalog.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'catalog-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid: 12 products in 4 sections/);
  const bad = run(['validate', write('bad.json', { brand: '', currency: 'gbp', products: 'p.csv', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  const broken = run(['validate', write('broken.json', '{ "brand": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const noCsv = run(['validate', write('nocsv.json', { brand: 'B', currency: 'GBP', products: 'nope.csv' })]);
  assert.equal(noCsv.status, 1);
  assert.match(noCsv.stderr, /cannot read the products file nope\.csv/);
});

test('validate: CSV row errors name the row; --products overrides the JSON path', () => {
  write('rows.csv', 'sku,name,wholesale_price\nA,One,12.505\nA,Two,1\n');
  const r = run(['validate', write('shop.json', { brand: 'B', currency: 'GBP', products: 'rows.csv' })]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /rows\.csv row 1 \(A\): "wholesale_price"/);
  assert.match(r.stderr, /rows\.csv row 2 \(A\): SKU "A" repeats row 1/);
  write('good.csv', 'sku,name,image\nA,One,missing.png\n');
  const ok = run(['validate', path.join(tmp, 'shop.json'), '--products', path.join(tmp, 'good.csv')]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stderr, /warning: .*missing\.png: no such file; a placeholder shows instead/);
});

test('render writes the HTML file; format, theme, paper and orientation flags apply', () => {
  const out = path.join(tmp, 'out', 'sheet.html');
  const r = run(['render', example, '--format', 'pricelist', '--theme', 'noir', '--paper', 'letter', '--orientation', 'landscape', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /pricelist, theme noir, US Letter landscape, prices both, \d+ pages?/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="doc theme-noir fmt-pricelist or-landscape"/);
  assert.match(html, /@page\{size:279.4mm 215.9mm/);
});

test('render defaults the output next to the input file', () => {
  write('p.csv', 'sku,name\nA,One\n');
  const input = write('note.json', { brand: 'B', currency: 'EUR', products: 'p.csv' });
  const r = run(['render', input, '--format', 'lookbook']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(tmp, 'note-lookbook.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders three themes by default, or the ones chosen', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="pv"/g) || []).length, 3);
  assert.equal(run(['preview', example, '--themes', 'kraft,noir', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="pv"/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--format', 'poster']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['validate', example, '--products']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
