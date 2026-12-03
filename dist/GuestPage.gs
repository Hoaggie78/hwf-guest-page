/**
 * @OnlyCurrentDoc
 * Guest Page 0.1.0: a free Hoagie Work Force tool. https://github.com/Hoaggie78/hwf-guest-page
 * Paste this whole file into Extensions > Apps Script (replacing what is there), save, then reload the sheet.
 * Generated from src/ by tools/bundle.js. Edit src/, not this file.
 */
// ===== GuestCore.js =====
/**
 * Guest Page: reads your property info from a Google Sheet and draws the guest page.
 * You don't need to edit this file. Your settings are in config.js.
 */
(function (root) {
  function parseCsv(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim() !== ''; }); });
  }

  function objects(rows) {
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
    return rows.slice(1).map(function (r) {
      var o = {};
      head.forEach(function (h, i) { o[h] = String(r[i] === undefined ? '' : r[i]).trim(); });
      return o;
    });
  }

  function buildInfo(rows) {
    var info = {};
    rows.forEach(function (r) { if (r[0]) info[String(r[0]).trim().toLowerCase()] = String(r[1] === undefined ? '' : r[1]).trim(); });
    return info;
  }

  /** Steps rows {when, step, detail} → {arriving: [...], leaving: [...], other: [...]} keeping order. */
  function buildSteps(stepObjects) {
    var out = { arriving: [], leaving: [] };
    stepObjects.forEach(function (s) {
      if (!s.step) return;
      var when = /leav|check.?out|depart/i.test(s.when) ? 'leaving' : 'arriving';
      out[when].push({ step: s.step, detail: s.detail || '' });
    });
    return out;
  }

  /** Picks rows {category, name, why, link} → [{category, items}] keeping first-seen order. */
  function buildPicks(pickObjects) {
    var groups = [], by = {};
    pickObjects.forEach(function (p) {
      if (!p.name) return;
      var c = p.category || 'Our picks';
      if (!by[c]) { by[c] = { category: c, items: [] }; groups.push(by[c]); }
      by[c].items.push({ name: p.name, why: p['why we love it'] || p.why || '', link: safeLink(p.link) });
    });
    return groups;
  }

  /** Only http(s), tel:, sms: and mailto: links make it onto the page. */
  function safeLink(u) {
    var s = String(u || '').trim();
    return /^(https?:\/\/|tel:|sms:|mailto:)/i.test(s) ? s : '';
  }

  function digits(phone) { return String(phone || '').replace(/[^0-9+]/g, ''); }

  /** Things a host should never put in a sheet anyone with the link can read. */
  function sensitiveProblems(info, stepObjects) {
    var problems = [];
    var all = JSON.stringify(info) + JSON.stringify(stepObjects);
    if (/\b(door|lock|lockbox|key ?box|gate|garage|alarm)\b[^"]{0,40}\b(code|pin|combo|combination)\b[^"]{0,20}\d{3,}/i.test(all)) {
      problems.push('It looks like a door, lockbox, gate or alarm code is in the sheet. Anyone with the link can read it: send codes in your booking platform\'s messages instead.');
    }
    return problems;
  }

  function csvUrl(sheetId, tab) {
    return 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(sheetId) + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(tab);
  }

  var GuestCore = { parseCsv: parseCsv, objects: objects, buildInfo: buildInfo, buildSteps: buildSteps, buildPicks: buildPicks, safeLink: safeLink, sensitiveProblems: sensitiveProblems, csvUrl: csvUrl, digits: digits };
  if (typeof module !== 'undefined') { module.exports = GuestCore; return; }
  root.GuestCore = GuestCore;
  if (typeof document === 'undefined') return; // inside the Google Sheet's script: only the helpers are needed

  // ---------- In the browser ----------
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== undefined && attrs[k] !== '') e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function get(tab) {
    return fetch(csvUrl(root.SITE.sheetId, tab), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(tab); return r.text(); }).then(parseCsv);
  }
  function fill(id, kids) { var n = document.getElementById(id); n.innerHTML = ''; kids.forEach(function (k) { if (k) n.appendChild(k); }); }

  function draw(infoRows, stepRows, ruleRows, pickRows, faqRows) {
    var info = buildInfo(infoRows);
    var steps = buildSteps(objects(stepRows));
    document.title = (info['property name'] || 'Welcome') + ' · Guest guide';
    document.getElementById('name').textContent = info['property name'] || 'Welcome';
    document.getElementById('welcome').textContent = info['welcome line'] || '';
    var facts = [];
    if (info['check-in time']) facts.push(['Check-in', info['check-in time']]);
    if (info['check-out time']) facts.push(['Check-out', info['check-out time']]);
    if (info['wi-fi name']) facts.push(['Wi-Fi', info['wi-fi name']]);
    if (info['wi-fi password']) facts.push(['Wi-Fi password', info['wi-fi password']]);
    if (info.parking) facts.push(['Parking', info.parking]);
    fill('facts', facts.map(function (f) {
      var copy = /password|wi-fi/i.test(f[0]) ? el('button', { type: 'button', class: 'copy', 'data-copy': f[1] }, ['Copy']) : null;
      return el('div', { class: 'fact' }, [el('span', { class: 'label' }, [f[0]]), el('b', {}, [f[1]]), copy]);
    }));
    var host = [];
    if (info['host phone']) {
      host.push(el('a', { class: 'btn primary', href: 'tel:' + digits(info['host phone']) }, ['Call ' + (info['host name'] || 'your host')]));
      host.push(el('a', { class: 'btn', href: 'sms:' + digits(info['host phone']) }, ['Text']));
    }
    if (info.address) host.push(el('a', { class: 'btn', href: 'https://maps.google.com/?q=' + encodeURIComponent(info.address) }, ['Directions']));
    fill('host', host);
    function stepList(list) { return list.map(function (s) { return el('li', {}, [el('b', {}, [s.step]), s.detail ? el('p', {}, [s.detail]) : null]); }); }
    fill('arriving', stepList(steps.arriving));
    fill('leaving', stepList(steps.leaving));
    fill('rules', objects(ruleRows).filter(function (r) { return r.rule; }).map(function (r) { return el('li', {}, [r.rule]); }));
    fill('picks', buildPicks(objects(pickRows)).map(function (g) {
      return el('section', {}, [el('h3', {}, [g.category]), el('ul', {}, g.items.map(function (it) {
        return el('li', {}, [it.link ? el('a', { href: it.link }, [it.name]) : el('b', {}, [it.name]), it.why ? el('span', {}, [' · ' + it.why]) : null]);
      }))]);
    }));
    fill('faq', objects(faqRows).filter(function (f) { return f.question; }).map(function (f) {
      return el('details', {}, [el('summary', {}, [f.question]), el('p', {}, [f.answer])]);
    }));
    document.getElementById('emergency').textContent = info.emergency || 'In an emergency, call 911.';
    document.querySelectorAll('.copy').forEach(function (b) {
      b.addEventListener('click', function () {
        navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () { b.textContent = 'Copied ✓'; });
      });
    });
    ['arriving', 'leaving', 'rules', 'faq'].forEach(function (id) {
      var sec = document.getElementById(id).closest('section');
      if (sec && !document.getElementById(id).children.length) sec.hidden = true;
    });
  }

  root.addEventListener('DOMContentLoaded', function () {
    if (!root.SITE || !root.SITE.sheetId || /PASTE/.test(root.SITE.sheetId)) { document.getElementById('welcome').textContent = 'Setup needed: put your Sheet ID in config.js'; return; }
    Promise.all(['Info', 'Steps', 'Rules', 'Picks', 'FAQ'].map(get)).then(function (r) { draw(r[0], r[1], r[2], r[3], r[4]); })
      .catch(function () { document.getElementById('welcome').textContent = 'This page couldn\'t load right now. Please text your host.'; });
  });
})(typeof window !== 'undefined' ? window : this);

// ===== Sample.js =====
/**
 * Guest Page: a made-up cottage for the demo. Not a real property, host or phone number.
 */

var SAMPLE_INFO = [
  ['Field', 'Value'],
  ['Property name', 'Redwood Hollow Cottage (sample)'],
  ['Welcome line', 'Welcome! Everything you need for your stay is on this page.'],
  ['Address', '500 Example Ln, Arcata, CA 95521'],
  ['Host name', 'Jess'],
  ['Host phone', '(707) 555-0177'],
  ['Check-in time', 'After 3 pm'],
  ['Check-out time', 'By 11 am'],
  ['Wi-Fi name', 'RedwoodHollow-Guest'],
  ['Wi-Fi password', 'bananaslug2026'],
  ['Parking', 'Driveway, left side. One car, please.'],
  ['Emergency', 'Call 911. Nearest hospital: Mad River Community Hospital, 3800 Janes Rd, Arcata. Fuse box: laundry closet.'],
];

var SAMPLE_STEPS = [
  ['When', 'Step', 'Detail'],
  ['Arriving', 'Park in the driveway', 'Left side, behind the blue truck.'],
  ['Arriving', 'Let yourself in', 'The front door has a keypad. Your code is in your booking app messages.'],
  ['Arriving', 'Heat', 'The wall heater is in the hallway: turn the dial to 68.'],
  ['Leaving', 'Strip the beds', 'Leave sheets and towels in the bathroom basket.'],
  ['Leaving', 'Dishes', 'Run the dishwasher, no need to empty it.'],
  ['Leaving', 'Lock up', 'Press the lock button on the keypad on your way out.'],
];

var SAMPLE_RULES = [
  ['Rule'],
  ['Quiet hours 10 pm to 7 am: the neighbors are early birds.'],
  ['No smoking anywhere on the property.'],
  ['Well-behaved dogs welcome: please keep them off the beds.'],
  ['Trash and recycling bins are by the side gate.'],
];

var SAMPLE_PICKS = [
  ['Category', 'Name', 'Why we love it', 'Link'],
  ['Coffee & breakfast', 'Driftwood Café (sample)', 'Chowder, pie and the best latte in town', ''],
  ['Walks', 'Arcata Community Forest', 'Redwood trails 5 minutes away', 'https://www.cityofarcata.org/'],
  ['Walks', 'Arcata Marsh', 'Flat loop, great for birds at sunset', ''],
  ['Beaches', 'Moonstone Beach', 'Tide pools at low tide, 20 minutes north', ''],
  ['Rainy day', 'Arcata Plaza', 'Farmers market on Saturdays, bookstores and cafés', ''],
];

var SAMPLE_FAQ = [
  ['Question', 'Answer'],
  ['Is there a washer and dryer?', 'Yes, in the laundry closet off the kitchen. Detergent is on the shelf.'],
  ['Can we check in early?', 'Text Jess the day before. We\'ll do our best.'],
  ['Where are extra blankets?', 'The cedar chest at the foot of the bed.'],
];

if (typeof module !== 'undefined') {
  module.exports = { SAMPLE_INFO: SAMPLE_INFO, SAMPLE_STEPS: SAMPLE_STEPS, SAMPLE_RULES: SAMPLE_RULES, SAMPLE_PICKS: SAMPLE_PICKS, SAMPLE_FAQ: SAMPLE_FAQ };
}

// ===== Sheet.js =====
/**
 * Guest Page: the Google Sheet side (Apps Script only). It makes the five tabs the page reads
 * (Info, Steps, Rules, Picks, FAQ), checks them for mistakes, and gives you the code for config.js.
 */

var TABS = { 'Info': SAMPLE_INFO, 'Steps': SAMPLE_STEPS, 'Rules': SAMPLE_RULES, 'Picks': SAMPLE_PICKS, 'FAQ': SAMPLE_FAQ };

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Guest Page')
    .addItem('Set up (first time)', 'setUp')
    .addItem('Check my sheet for mistakes', 'checkSheet')
    .addItem('Get my page code', 'showSiteCode')
    .addSeparator()
    .addItem('Put the sample cottage back (demo)', 'loadSampleData')
    .addToUi();
}

function setUp() {
  var made = [];
  Object.keys(TABS).forEach(function (name) {
    var ss = SpreadsheetApp.getActive();
    var s = ss.getSheetByName(name);
    if (!s) { s = ss.insertSheet(name); made.push(name); }
    if (s.getLastRow() < 1) fill_(s, TABS[name]);
  });
  var first = SpreadsheetApp.getActive().getSheetByName('Sheet1');
  if (first && first.getLastRow() < 1 && SpreadsheetApp.getActive().getSheets().length > 1) SpreadsheetApp.getActive().deleteSheet(first);
  SpreadsheetApp.getActive().setActiveSheet(SpreadsheetApp.getActive().getSheetByName('Info'));
  SpreadsheetApp.getUi().alert('Set up. The tabs are filled with a made-up cottage: replace it with your own. Never put door, lockbox or alarm codes here (anyone with the link can read it). Then use Guest Page > Get my page code.');
}

function fill_(s, rows) {
  s.clear();
  s.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  s.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
  s.setFrozenRows(1);
  // Plain text for the whole tab, so prices, times and dates stay exactly as typed. (Google's CSV link drops
  // cells when a column mixes numbers and words, e.g. "12.95" and "Market price".)
  s.getRange(1, 1, s.getMaxRows(), Math.max(rows[0].length, 6)).setNumberFormat('@');
  s.autoResizeColumns(1, rows[0].length);
}

function loadSampleData() {
  var ui = SpreadsheetApp.getUi();
  if (ui.alert('Replace all five tabs with the made-up sample cottage?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  Object.keys(TABS).forEach(function (name) {
    var s = SpreadsheetApp.getActive().getSheetByName(name) || SpreadsheetApp.getActive().insertSheet(name);
    fill_(s, TABS[name]);
  });
}

function tabRows_(name) {
  var s = SpreadsheetApp.getActive().getSheetByName(name);
  if (!s || s.getLastRow() < 1) return [];
  return s.getDataRange().getDisplayValues();
}

/** Finds the mistakes that would show up wrong on the page, and codes that shouldn't be in the sheet. */
function checkSheet() {
  var problems = [];
  Object.keys(TABS).forEach(function (name) { if (!SpreadsheetApp.getActive().getSheetByName(name)) problems.push('The "' + name + '" tab is missing. Use Set up (first time).'); });
  var info = GuestCore.buildInfo(tabRows_('Info'));
  var steps = GuestCore.objects(tabRows_('Steps'));
  problems = problems.concat(GuestCore.sensitiveProblems(info, steps));
  if (!info['property name']) problems.push('Info tab: Property name is empty.');
  if (/\(sample\)/i.test(info['property name'] || '')) problems.push('Info tab: the name still says "(sample)".');
  if (!info['host phone']) problems.push('Info tab: Host phone is empty, so guests can\'t call or text you from the page.');
  GuestCore.objects(tabRows_('Picks')).forEach(function (p, i) {
    if (p.link && !GuestCore.safeLink(p.link)) problems.push('Picks row ' + (i + 2) + ': the link must start with https://');
  });
  var access = sharingOk_();
  if (!access.ok) problems.push(access.message);
  SpreadsheetApp.getUi().alert(problems.length ? 'Fix these and check again:\n\n• ' + problems.join('\n• ') : 'All good. Your guest page is ready.');
}

function sharingOk_() {
  try {
    var f = DriveApp.getFileById(SpreadsheetApp.getActive().getId());
    var a = f.getSharingAccess();
    if (a === DriveApp.Access.ANYONE_WITH_LINK || a === DriveApp.Access.ANYONE) return { ok: true };
  } catch (e) { /* can't tell; give the instruction anyway */ }
  return { ok: false, message: 'The page can\'t read this sheet yet. Click Share (top right) → General access → "Anyone with the link" → Viewer → Done.' };
}

function showSiteCode() {
  var id = SpreadsheetApp.getActive().getId();
  var access = sharingOk_();
  var html = HtmlService.createHtmlOutput(
    '<div style="font:14px system-ui">' +
    (access.ok ? '' : '<p style="color:#a33"><b>First:</b> ' + access.message + '</p>') +
    '<p>In your page\'s <b>docs/config.js</b>, replace the sheetId line with this:</p>' +
    '<textarea style="width:100%;height:40px" onclick="this.select()">  sheetId: \'' + id + '\',</textarea>' +
    '<p>Click the box to select it, then copy it (Ctrl+C, or ⌘+C on a Mac).</p></div>'
  ).setWidth(520).setHeight(230);
  SpreadsheetApp.getUi().showModalDialog(html, 'Your page code');
}
