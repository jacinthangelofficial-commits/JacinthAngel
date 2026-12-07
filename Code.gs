/**
 * JACINTH ANGEL – Design to Freelance
 * Google Sheets registration endpoint.
 * Spreadsheet: NEW spreadsheet supplied by the owner.
 * Header row: 4 | First data row: 5
 * Deploy: Web app | Execute as: Me | Who has access: Anyone
 */
const SPREADSHEET_ID = '1yLZHYbI8_ASLvbSrsa3hEss1M5-B-3heE5ipTrj7flU';
const SHEET_NAME = 'Student Registrations';
const HEADER_ROW = 4;
const FIRST_DATA_ROW = 5;
const COURSE_FEE = 1499;

const REQUIRED_HEADERS = [
  'Registration Date', 'Student Name', 'WhatsApp Number', 'Email Address',
  'Program', 'Fee Amount (₹)', 'Payment Status', 'Occupation', 'Learning Goals'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 12000) throw new Error('Invalid submission.');
    const data = JSON.parse(raw);
    const student = {
      name: clean_(data.full_name, 100),
      email: clean_(data.email, 254).toLowerCase(),
      whatsapp: clean_(data.whatsapp, 20),
      program: clean_(data.course || data.program, 120),
      occupation: clean_(data.occupation, 80),
      goals: clean_(data.learning_goals, 1000)
    };
    if (!student.name || !student.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email) ||
        !student.whatsapp || !student.program) {
      throw new Error('Please provide a valid name, email, WhatsApp number and selected program.');
    }

    lock.waitLock(15000);
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error('Tab "' + SHEET_NAME + '" was not found. Check the tab name exactly.');
    const columns = ensureHeaders_(sheet);

    // Prevent rapid double-clicks and repeat submissions for the same email + WhatsApp + program.
    const lastRow = sheet.getLastRow();
    if (lastRow >= FIRST_DATA_ROW) {
      const existing = sheet.getRange(FIRST_DATA_ROW, 1, lastRow - FIRST_DATA_ROW + 1, sheet.getLastColumn()).getDisplayValues();
      const emailCol = columns.email - 1;
      const phoneCol = columns.whatsapp - 1;
      const programCol = columns.program - 1;
      const duplicate = existing.some(row =>
        String(row[emailCol] || '').trim().toLowerCase() === student.email &&
        normalizePhone_(row[phoneCol]) === normalizePhone_(student.whatsapp) &&
        String(row[programCol] || '').trim().toLowerCase() === student.program.toLowerCase()
      );
      if (duplicate) {
        return json_({ success: false, duplicate: true, message: 'This registration already exists. Please contact JACINTH ANGEL if you need to make a correction.' });
      }
    }

    const rowNumber = Math.max(sheet.getLastRow() + 1, FIRST_DATA_ROW);
    const row = new Array(sheet.getLastColumn()).fill('');
    row[columns.date - 1] = new Date();
    row[columns.name - 1] = safeCell_(student.name);
    row[columns.whatsapp - 1] = safeCell_(student.whatsapp);
    row[columns.email - 1] = safeCell_(student.email);
    row[columns.program - 1] = safeCell_(student.program);
    row[columns.fee - 1] = COURSE_FEE;
    row[columns.status - 1] = 'Pending';
    row[columns.occupation - 1] = safeCell_(student.occupation);
    row[columns.goals - 1] = safeCell_(student.goals);
    sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
    return json_({ success: true, message: 'Registration saved. Payment status: Pending.' });
  } catch (err) {
    return json_({ success: false, message: err && err.message ? err.message : 'Unable to save registration.' });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function doGet() {
  return json_({ success: true, service: 'JACINTH ANGEL registration endpoint is running.', spreadsheet: 'configured' });
}

function ensureHeaders_(sheet) {
  const currentLastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(HEADER_ROW, 1, 1, currentLastCol).getDisplayValues()[0];
  const map = {};
  headers.forEach((h, i) => { const key = normalizeHeader_(h); if (key) map[key] = i + 1; });
  const aliases = {
    date: ['registrationdate', 'date', 'timestamp'],
    name: ['studentname', 'fullname', 'name'],
    whatsapp: ['whatsappnumber', 'whatsapp', 'phonenumber', 'mobile'],
    email: ['emailaddress', 'email'],
    program: ['program', 'programname', 'selectedprogram', 'course', 'courseselection'],
    fee: ['feeamount', 'fee', 'coursefee', 'amount'],
    status: ['paymentstatus', 'payment'],
    occupation: ['occupation', 'currentoccupation'],
    goals: ['learninggoals', 'goals', 'learningobjective', 'notes']
  };
  const result = {};
  let nextCol = currentLastCol + 1;
  Object.keys(aliases).forEach(key => {
    const found = aliases[key].map(a => map[a]).find(Boolean);
    if (found) result[key] = found;
    else {
      const header = REQUIRED_HEADERS[{date:0,name:1,whatsapp:2,email:3,program:4,fee:5,status:6,occupation:7,goals:8}[key]];
      sheet.getRange(HEADER_ROW, nextCol).setValue(header);
      result[key] = nextCol++;
    }
  });
  return result;
}

function normalizeHeader_(value) { return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function normalizePhone_(value) { return String(value || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''); }
function clean_(value, max) { return String(value == null ? '' : value).replace(/[<>]/g, '').trim().slice(0, max); }
function safeCell_(value) { const s = String(value == null ? '' : value); return /^[=+@\-]/.test(s) ? "'" + s : s; }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
