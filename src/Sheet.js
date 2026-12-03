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
