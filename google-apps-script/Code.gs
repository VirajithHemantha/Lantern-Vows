/**
 * The Midnight Lantern Journey: saves RSVP replies in a Google Sheet.
 *
 * 1. Create a new Google Sheet, then Extensions → Apps Script, and paste this file.
 * 2. Deploy → New deployment → Web app. Execute as: Me. Who has access: Anyone.
 * 3. Put the /exec address in a file named .env.local (and in Vercel's environment variables):
 *      VITE_RSVP_ENDPOINT=https://script.google.com/macros/s/…/exec
 */
const SHEET_NAME = 'RSVP';
const HEADERS = ['Date', 'Time', 'Guest Name', 'Attending', 'Number of Guests', 'Message'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#202D45').setFontColor('#FFDDA3');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Stops a guest's text from being read as a spreadsheet formula */
function plain_(value, max) {
  const s = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = plain_(data.name, 80);
    if (!name) return json_({ ok: false, error: 'Name is required' });
    const yes = data.attending === 'yes';
    const now = new Date();
    getSheet_().appendRow([
      Utilities.formatDate(now, 'Asia/Colombo', 'dd/MM/yyyy'),
      Utilities.formatDate(now, 'Asia/Colombo', 'hh:mm a'),
      name,
      yes ? 'Yes' : 'No',
      yes ? Math.max(1, Math.min(20, Number(data.guests) || 1)) : 0,
      plain_(data.message, 600),
    ]);
    SpreadsheetApp.flush();
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  getSheet_();
  return json_({ ok: true, message: 'RSVP is ready' });
}
