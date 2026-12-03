const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const G = require('../docs/guest.js');
const S = require('../src/Sample.js');

const root = path.join(__dirname, '..');

test('info, steps (arriving vs leaving) and picks grouped by category', () => {
  const info = G.buildInfo(S.SAMPLE_INFO);
  assert.equal(info['wi-fi password'], 'bananaslug2026');
  const steps = G.buildSteps(G.objects(S.SAMPLE_STEPS));
  assert.deepEqual(steps.arriving.map((s) => s.step), ['Park in the driveway', 'Let yourself in', 'Heat']);
  assert.deepEqual(steps.leaving.map((s) => s.step), ['Strip the beds', 'Dishes', 'Lock up']);
  const picks = G.buildPicks(G.objects(S.SAMPLE_PICKS));
  assert.deepEqual(picks.map((g) => [g.category, g.items.length]), [['Coffee & breakfast', 1], ['Walks', 2], ['Beaches', 1], ['Rainy day', 1]]);
  assert.equal(picks[1].items[0].link, 'https://www.cityofarcata.org/');
});

test('"check-out" and "departure" also count as leaving steps', () => {
  const s = G.buildSteps([{ when: 'Check-out', step: 'A' }, { when: 'Departure', step: 'B' }, { when: '', step: 'C' }]);
  assert.deepEqual([s.leaving.length, s.arriving.length], [2, 1]);
});

test('only safe links make it onto the page', () => {
  assert.equal(G.safeLink('https://example.com'), 'https://example.com');
  assert.equal(G.safeLink('tel:7075550177'), 'tel:7075550177');
  assert.equal(G.safeLink('javascript:alert(1)'), '');
  assert.equal(G.safeLink('www.example.com'), '');
});

test('warns when a door, lockbox or alarm code is in the (link-readable) sheet', () => {
  const steps = G.objects(S.SAMPLE_STEPS);
  assert.deepEqual(G.sensitiveProblems(G.buildInfo(S.SAMPLE_INFO), steps), [], 'the sample says the code is in the booking app');
  const bad = steps.concat([{ when: 'Arriving', step: 'Lockbox', detail: 'Lockbox code is 4471' }]);
  assert.match(G.sensitiveProblems({}, bad)[0], /door, lockbox, gate or alarm code/);
  assert.equal(G.sensitiveProblems({ x: 'The gate pin 2468' }, []).length, 1);
});

test('the page has every element the script fills, the sheet script uses the same code, the demo is current', () => {
  const html = fs.readFileSync(path.join(root, 'docs', 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'docs', 'guest.js'), 'utf8');
  for (const id of new Set([...js.matchAll(/(?:getElementById|fill)\('([^']+)'/g)].map((m) => m[1]))) assert.match(html, new RegExp('id="' + id + '"'), '#' + id);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/, 'guest pages stay out of search engines');
  assert.equal(fs.readFileSync(path.join(root, 'src', 'GuestCore.js'), 'utf8'), js, 'run: cp docs/guest.js src/GuestCore.js');
  const { demoHtml } = require('../tools/make_demo.js');
  assert.equal(fs.readFileSync(path.join(root, 'docs', 'demo.html'), 'utf8'), demoHtml(), 'run npm run demo');
});

test('CSV the way Google writes it', () => {
  assert.deepEqual(G.parseCsv('"Question","Answer"\n"Wi-Fi?","Yes, ""fast"", 100 Mbps"'), [['Question', 'Answer'], ['Wi-Fi?', 'Yes, "fast", 100 Mbps']]);
  assert.equal(G.csvUrl('abc', 'FAQ'), 'https://docs.google.com/spreadsheets/d/abc/gviz/tq?tqx=out:csv&headers=1&sheet=FAQ');
});
