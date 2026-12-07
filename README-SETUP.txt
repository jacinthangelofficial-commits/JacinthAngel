JACINTH ANGEL – DESIGN TO FREELANCE WEBSITE
==========================================

UPDATED FEATURES
----------------
- Existing navy, white and gold website design, logo and trainer photo retained.
- Registration form is connected to Google Apps Script / Google Sheets.
- Each successful registration is appended to the 'Student Registrations' tab.
- Payment Status is recorded as Pending by default.
- The ₹1,499 Pay Now button is visible on the website and opens the supplied Razorpay link.

FILES
-----
index.html              Website page
styles.css              Existing responsive website styling (preserved)
script.js               Google Sheets registration + Razorpay button behaviour
config.js               Paste the deployed Apps Script URL here
Code.gs                 Google Apps Script backend; paste into Apps Script editor
logo.png                Original JACINTH ANGEL logo
trainer-photo.jpeg      Trainer photo
supabase-schema.sql     Legacy file; not required for this Google Sheets setup

A. CONNECT GOOGLE SHEETS (REQUIRED BEFORE FORM SUBMISSIONS CAN BE SAVED)
------------------------------------------------------------------------
Spreadsheet ID (new sheet only): 1yLZHYbI8_ASLvbSrsa3hEss1M5-B-3heE5ipTrj7flU
Tab: Student Registrations | Header row: 4 | First data row: 5
1. Open the Google Sheet:
   https://docs.google.com/spreadsheets/d/1yLZHYbI8_ASLvbSrsa3hEss1M5-B-3heE5ipTrj7flU/edit
2. Confirm the tab is named exactly: Student Registrations
   Header row is row 4 and student records start at row 5. The script matches common header names automatically and adds missing columns at the end of row 4 when needed. Required data fields: Registration Date, Student Name, WhatsApp Number, Email Address, Program, Fee Amount (₹), Payment Status, Occupation and Learning Goals.
3. In the Google Sheet choose Extensions > Apps Script.
4. Open the Code.gs file included in this ZIP, copy all its contents, and paste
   into the Apps Script editor, replacing the starter code. Save.
5. Click Deploy > New deployment. Select type: Web app.
6. Set 'Execute as' to Me and 'Who has access' to Anyone.
7. Click Deploy, complete Google's authorization prompts, and copy the Web app URL.
   It must look like https://script.google.com/macros/s/....../exec
8. Open config.js and replace PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE
   with the exact URL you copied. Keep the quotation marks.
9. Save config.js and upload ALL website files together to your hosting provider.
10. Test one registration and confirm a new row appears from row 5 onward in
    Student Registrations with Fee Amount 1499 and Payment Status Pending.
11. Submit the same email + WhatsApp + program again; the endpoint should reject
    the duplicate instead of adding another row.

If you change Code.gs after deployment, use Deploy > Manage deployments > Edit,
select a new version, and deploy again. Keep the same web app URL if possible.

B. RAZORPAY PAYMENT
-------------------
The visible Pay Now button is already connected to:
https://rzp.io/rzp/egJYQvp
The website displays ₹1,499 and opens the new fixed-amount Razorpay link.
Verify the link amount and status in Razorpay Dashboard before publishing.
Changing the website display does NOT change the Razorpay link amount.

C. IMPORTANT PAYMENT STATUS NOTE
--------------------------------
The registration endpoint writes Pending. Clicking Pay Now or returning from
Razorpay does not prove payment succeeded. Verify the transaction in Razorpay
Dashboard, then update Payment Status to Paid manually and enter the Razorpay
Payment ID in the sheet. Automatic payment verification/webhooks are not part
of this version. Never mark a payment Paid based only on a student screenshot.

D. PUBLISH / TEST
-----------------
Upload index.html, styles.css, script.js, config.js, logo.png and trainer-photo.jpeg
(and keep them in the same folder). Use HTTPS. After publishing, test:
- Pay Now opens the configured Razorpay page.
- A test registration creates a row in the Google Sheet.
- The new row starts with Payment Status = Pending.

SECURITY
--------
Do not put Razorpay secret keys or Google account passwords in website files.
The Apps Script URL is a public form endpoint; it validates and appends submitted
fields but does not provide advanced spam protection. Add CAPTCHA/rate limiting
before advertising the form widely.

CONTACT
-------
Email: jacinthangelofficial@gmail.com
WhatsApp: +91 8499847227
LinkedIn: https://www.linkedin.com/company/jacinth-angel/
