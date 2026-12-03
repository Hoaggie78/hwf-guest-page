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
