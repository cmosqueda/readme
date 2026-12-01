/**
 * Art Gallery sync — Google Apps Script
 *
 * Scans the `portfolio-showcase` Drive folder (all subfolders), writes one row
 * per image/PDF to a Google Sheet, and serves that sheet as JSON (Web App) so
 * the portfolio site can read it.
 *
 * ─── SETUP (one time) ────────────────────────────────────────────────────────
 * 1. Paste this whole file into your Apps Script project (replace Code.gs).
 * 2. Select `syncGallery` in the function dropdown and click Run.
 *    Approve the permission prompts (Drive + Sheets). On first run a
 *    spreadsheet called "Art Gallery Index" is created INSIDE the
 *    portfolio-showcase folder and remembered automatically.
 *    (If this script is bound to a Sheet via Extensions > Apps Script,
 *    that Sheet is used instead.)
 * 3. Run `setupTrigger` once to auto-sync every hour.
 * 4. Deploy > New deployment > type "Web app"
 *      Execute as: Me
 *      Who has access: Anyone
 *    Copy the /exec URL — the website's serverless function will call it.
 *
 * ─── DAILY USE ───────────────────────────────────────────────────────────────
 * - Upload files to any subfolder. They appear in the sheet at the next sync
 *   (hourly), or immediately via Run > syncGallery / the "Gallery" menu.
 * - Edit ONLY the manual columns in the sheet: title, description, order,
 *   visible. They are keyed by file ID, so they survive every sync.
 * - `order`: lower numbers first; blank = after ordered items, newest first.
 * - `visible`: uncheck to hide a work from the website without deleting it.
 * - Don't insert/reorder columns; the script owns columns A–G.
 *
 * Optional: set a Script Property API_TOKEN (Project Settings > Script
 * properties). When set, the JSON endpoint requires ?token=<value>.
 */

// ── Config ───────────────────────────────────────────────────────────────────
var ROOT_FOLDER_ID = '1mLm8XyfcoI6SqxMo9kNonh2YYIepAh2b';
var SHEET_NAME = 'Gallery';
var INDEX_FILE_NAME = 'Art Gallery Index';

// Columns A–G are written by the script; H–K are yours (preserved by file id).
var HEADERS = [
  'id', 'name', 'category', 'path', 'type', 'kind', 'modified',
  'title', 'description', 'order', 'visible'
];
var COL = {};
HEADERS.forEach(function (h, i) { COL[h] = i; });

// mimeType -> kind used by the website
var ALLOWED = {
  'image/png': 'image',
  'image/jpeg': 'image',
  'image/webp': 'image',
  'image/gif': 'gif',
  'application/pdf': 'pdf'
};

// ── Menu / triggers ──────────────────────────────────────────────────────────
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Gallery')
      .addItem('Sync now', 'syncGallery')
      .addItem('Enable hourly auto-sync', 'setupTrigger')
      .addToUi();
  } catch (err) {
    // Not bound to a spreadsheet — ignore.
  }
}

function setupTrigger() {
  removeTriggers();
  ScriptApp.newTrigger('syncGallery').timeBased().everyHours(1).create();
}

function removeTriggers() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'syncGallery') ScriptApp.deleteTrigger(t);
  });
}

// ── Sync ─────────────────────────────────────────────────────────────────────
function syncGallery() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return; // another sync is already running
  try {
    var sheet = getSheet_();
    var manual = readManual_(sheet);

    var files = [];
    walk_(DriveApp.getFolderById(ROOT_FOLDER_ID), [], files);
    files.sort(function (a, b) {
      return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
    });

    var rows = files.map(function (f) {
      var m = manual[f.id] || {};
      return [
        f.id, f.name, f.category, f.path, f.type, f.kind, f.modified,
        m.title || '',
        m.description || '',
        m.order === undefined ? '' : m.order,
        m.visible === undefined ? true : m.visible
      ];
    });

    writeRows_(sheet, rows);
  } finally {
    lock.releaseLock();
  }
}

function walk_(folder, pathParts, out) {
  var files = folder.getFiles();
  while (files.hasNext()) {
    var file = files.next();
    var mime = file.getMimeType();
    var kind = ALLOWED[mime];
    if (!kind) continue;
    out.push({
      id: file.getId(),
      name: file.getName(),
      category: pathParts[0] || 'general',
      path: pathParts.join('/'),
      type: mime,
      kind: kind,
      modified: file.getLastUpdated().toISOString()
    });
  }
  var subs = folder.getFolders();
  while (subs.hasNext()) {
    var sub = subs.next();
    walk_(sub, pathParts.concat(sub.getName()), out);
  }
}

// ── Sheet helpers ────────────────────────────────────────────────────────────
function getSheet_() {
  var props = PropertiesService.getScriptProperties();
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    var id = props.getProperty('SHEET_ID');
    if (id) {
      try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
    }
  }

  if (!ss) {
    ss = SpreadsheetApp.create(INDEX_FILE_NAME);
    props.setProperty('SHEET_ID', ss.getId());
    var file = DriveApp.getFileById(ss.getId());
    DriveApp.getFolderById(ROOT_FOLDER_ID).addFile(file);
    DriveApp.getRootFolder().removeFile(file);
  }

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets().length === 1 && ss.getSheets()[0].getLastRow() === 0
      ? ss.getSheets()[0].setName(SHEET_NAME)
      : ss.insertSheet(SHEET_NAME);
  }

  var header = sheet.getRange(1, 1, 1, HEADERS.length);
  header.setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return sheet;
}

function readManual_(sheet) {
  var map = {};
  var last = sheet.getLastRow();
  if (last < 2) return map;
  var values = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  values.forEach(function (r) {
    var id = r[COL.id];
    if (!id) return;
    map[id] = {
      title: r[COL.title],
      description: r[COL.description],
      order: r[COL.order],
      visible: toBool_(r[COL.visible])
    };
  });
  return map;
}

function writeRows_(sheet, rows) {
  var last = sheet.getLastRow();
  if (last > 1) {
    var old = sheet.getRange(2, 1, last - 1, HEADERS.length);
    old.clearContent();
    old.clearDataValidations();
  }
  if (!rows.length) return;
  sheet.getRange(2, 1, rows.length, HEADERS.length).setValues(rows);
  sheet.getRange(2, COL.visible + 1, rows.length, 1).insertCheckboxes();
}

function toBool_(v) {
  if (v === false) return false;
  if (typeof v === 'string' && v.trim().toLowerCase() === 'false') return false;
  return true;
}

// ── JSON endpoint (Web App) ──────────────────────────────────────────────────
function doGet(e) {
  var token = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  if (token && (!e || !e.parameter || e.parameter.token !== token)) {
    return json_({ error: 'unauthorized' });
  }

  var sheet = getSheet_();
  var last = sheet.getLastRow();
  var items = [];

  if (last > 1) {
    var values = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
    values.forEach(function (r) {
      if (!r[COL.id] || !toBool_(r[COL.visible])) return;
      var order = r[COL.order];
      items.push({
        id: String(r[COL.id]),
        name: String(r[COL.name]),
        title: String(r[COL.title] || '') || stripExt_(String(r[COL.name])),
        description: String(r[COL.description] || ''),
        category: String(r[COL.category]),
        path: String(r[COL.path]),
        kind: String(r[COL.kind]),
        type: String(r[COL.type]),
        modified: String(r[COL.modified]),
        order: order === '' || isNaN(Number(order)) ? null : Number(order)
      });
    });
  }

  items.sort(function (a, b) {
    var aHas = a.order !== null, bHas = b.order !== null;
    if (aHas && bHas && a.order !== b.order) return a.order - b.order;
    if (aHas !== bHas) return aHas ? -1 : 1;
    return b.modified.localeCompare(a.modified);
  });

  var categories = [];
  items.forEach(function (i) {
    if (categories.indexOf(i.category) === -1) categories.push(i.category);
  });

  return json_({
    updatedAt: new Date().toISOString(),
    categories: categories,
    items: items
  });
}

function stripExt_(name) {
  return name.replace(/\.[^.]+$/, '');
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
