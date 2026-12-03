// Writes docs/demo.html: the real page, with the made-up sample cottage built in instead of a Google Sheet,
// so anyone can see the site working at https://hoaggie78.github.io/hwf-guest-page/demo.html. Run: npm run demo
const fs = require('node:fs');
const path = require('node:path');
const S = require('../src/Sample.js');

const root = path.join(__dirname, '..');
const csv = (rows) => rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
const tabs = { 'Info': S.SAMPLE_INFO, 'Steps': S.SAMPLE_STEPS, 'Rules': S.SAMPLE_RULES, 'Picks': S.SAMPLE_PICKS, 'FAQ': S.SAMPLE_FAQ };
const data = Object.fromEntries(Object.entries(tabs).map(([k, v]) => [k, csv(v)]));
const shim = '<script>window.SITE = { sheetId: "demo" };\n' +
  'window.DEMO_TABS = ' + JSON.stringify(data) + ';\n' +
  'window.fetch = function (u) { var t = decodeURIComponent(String(u).split("sheet=")[1]); return Promise.resolve({ ok: true, text: function () { return Promise.resolve(window.DEMO_TABS[t]); } }); };</script>';

function demoHtml() {
  const html = fs.readFileSync(path.join(root, 'docs', 'index.html'), 'utf8');
  return html
    .replace('<script src="config.js"></script>', shim)
    .replace('<body>', '<body>\n  <p style="margin:0;padding:8px;text-align:center;background:#2f6f4e;color:#fff;font:14px system-ui">Demo with a made-up cottage. <a style="color:#fff" href="https://github.com/Hoaggie78/hwf-guest-page">Get this page free</a></p>');
}

if (require.main === module) {
  fs.writeFileSync(path.join(root, 'docs', 'demo.html'), demoHtml());
  console.log('wrote docs/demo.html');
}
module.exports = { demoHtml };
