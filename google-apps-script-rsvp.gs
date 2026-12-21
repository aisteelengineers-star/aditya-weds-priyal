/**
 * Google Apps Script — Aditya & Priyal Wedding RSVP Receiver
 *
 * One-time Setup (~1 minute):
 * 1. Create a new Google Sheet (https://sheets.new), e.g. "Aditya & Priyal - Wedding RSVP".
 * 2. In the menu bar, click: Extensions -> Apps Script.
 * 3. Delete any starter code, paste this entire file, and click Save (Ctrl+S).
 * 4. Click Deploy -> New deployment -> click the gear icon -> select "Web app".
 *    - Description: Wedding RSVP
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, grant permission when prompted, and copy the Web app URL (ends with /exec).
 * 6. Open app.js and paste that URL into RSVP_GOOGLE_SCRIPT_URL.
 */

const SPREADSHEET_ID = '1Y9RnX8GOpw74A76GY2mqCIuHjgR2_fKVybXttEucPXE';
const SHEET_NAME = 'RSVP';
const HEADERS = [
  'Submitted At (IST)',
  'Full Name',
  'Phone',
  'Attendance',
  'No. of Guests',
  'Events Attending',
  'Arrival / Stay Note',
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#fbf5e6');
    headerRange.setFontColor('#3b3a20');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    let data = {};
    if (e && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (_) {
        data = e.parameter || {};
      }
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    const sheet = getOrCreateSheet_();
    const istTimestamp = Utilities.formatDate(
      new Date(),
      'Asia/Kolkata',
      'dd MMM yyyy, hh:mm a'
    );

    const eventsText = Array.isArray(data.events)
      ? data.events.join(', ')
      : String(data.events || '');

    const isDeclining = data.attendance === 'Regretfully Declines';

    sheet.appendRow([
      istTimestamp,
      String(data.name || '').trim(),
      String(data.phone || '').trim(),
      String(data.attendance || '').trim(),
      isDeclining ? '0' : String(data.guests || '').trim(),
      isDeclining ? '—' : eventsText,
      isDeclining ? '—' : String(data.arrival || '').trim(),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, message: 'RSVP saved' })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, status: 'Wedding RSVP endpoint is active' })
  ).setMimeType(ContentService.MimeType.JSON);
}
