// So hai thư mục (hoặc hai file) JSON do tools/computed-style-dump.js chụp.
// Chạy: node tools/computed-style-diff.js <trước> <sau> [--allow "<regex>"]  → in khác biệt gom theo "thuộc tính | trước => sau"; exit 1 khi còn khác biệt ngoài --allow.
const fs = require('fs');
const path = require('path');

const [a, b, ...rest] = process.argv.slice(2);
const allowIdx = rest.indexOf('--allow');
const allow = allowIdx >= 0 ? new RegExp(rest[allowIdx + 1]) : null;
if (!a || !b) {
  console.error('usage: node tools/computed-style-diff.js <before> <after> [--allow <regex>]');
  process.exit(2);
}

const pairs = fs.statSync(a).isDirectory()
  ? fs.readdirSync(a).filter(f => f.endsWith('.json')).map(f => [f.replace(/\.json$/, ''), path.join(a, f), path.join(b, f)])
  : [[path.basename(a), a, b]];

const align = (x, y) => {
  const out = [];
  let i = 0, j = 0;
  const look = 400;
  while (i < x.length && j < y.length) {
    if (x[i][0] === y[j][0]) { out.push([i++, j++]); continue; }
    let found = null;
    for (let d = 1; d <= look && !found; d++) {
      for (let k = 0; k <= d; k++) {
        const di = k, dj = d - k;
        if (i + di < x.length && j + dj < y.length && x[i + di][0] === y[j + dj][0] && (x[i + di + 1] || [])[0] === (y[j + dj + 1] || [])[0]) { found = [di, dj]; break; }
      }
    }
    if (!found) { out.push([i++, null]); out.push([null, j++]); continue; }
    for (let k = 0; k < found[0]; k++) out.push([i++, null]);
    for (let k = 0; k < found[1]; k++) out.push([null, j++]);
  }
  while (i < x.length) out.push([i++, null]);
  while (j < y.length) out.push([null, j++]);
  return out;
};

let bad = 0;
const report = {};
for (const [name, fa, fb] of pairs) {
  if (!fs.existsSync(fb)) { report[name] = 'MISSING after'; bad++; continue; }
  const A = JSON.parse(fs.readFileSync(fa, 'utf8'));
  const B = JSON.parse(fs.readFileSync(fb, 'utf8'));
  for (const d of [A, B]) for (const e of d.els) e[0] = e[0].replace(/-[0-9a-f]{12,}$/, '-*');
  const kinds = {};
  const removed = [], added = [];
  for (const [i, j] of align(A.els, B.els)) {
    if (j === null) { removed.push(A.els[i][0] + '.' + A.els[i][1] + ' [display ' + A.table[A.els[i][2]].el.display + ']'); continue; }
    if (i === null) { added.push(B.els[j][0] + '.' + B.els[j][1] + ' [display ' + B.table[B.els[j][2]].el.display + ']'); continue; }
    const ra = A.table[A.els[i][2]], rb = B.table[B.els[j][2]];
    if (ra === rb) continue;
    for (const ps of Object.keys({ ...ra, ...rb })) {
      const oa = ra[ps] || {}, ob = rb[ps] || {};
      for (const p of Object.keys({ ...oa, ...ob })) {
        if (oa[p] === ob[p]) continue;
        const key = p + (ps === 'el' ? '' : ps) + ' | ' + oa[p] + ' => ' + ob[p];
        (kinds[key] = kinds[key] || []).push(A.els[i][0] + '.' + A.els[i][1]);
      }
    }
  }
  const list = Object.entries(kinds).map(([k, v]) => ({ k, n: v.length, ex: [...new Set(v)].slice(0, 3) })).sort((p, q) => q.n - p.n);
  const real = list.filter(e => !(allow && allow.test(e.k + ' @ ' + e.ex.join(' ; '))));
  if (real.length || removed.length || added.length) {
    bad += real.length + removed.length + added.length;
    report[name] = { elements: [A.els.length, B.els.length], removed: removed.slice(0, 12), added: added.slice(0, 12), allowed: list.length - real.length, diffs: real.slice(0, 20).map(e => e.n + ' × ' + e.k.slice(0, 160) + '  @ ' + e.ex.join(' ; ').slice(0, 140)) };
  }
}
console.log(JSON.stringify({ states: pairs.length, differing: Object.keys(report).length, report }, null, 1));
process.exit(bad ? 1 : 0);
