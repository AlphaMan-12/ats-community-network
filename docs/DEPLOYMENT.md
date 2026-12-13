# Deployment

## GitHub Pages
Open repository Settings → Pages. Select Deploy from a branch, branch `main`, folder `/(root)`, then Save. Wait for the Pages build.

## Google Sheets backend
1. Create a Google Sheet and open Extensions → Apps Script.
2. Paste the complete contents of `apps-script/Code.gs` into the Apps Script editor.
3. In Project Settings → Script Properties, add `SHEET_ID` (the spreadsheet ID).
4. Run `setupSheets()` once and authorize.
5. Deploy as a Web App, execute as you, and choose an access policy suitable for public form submissions.
6. Copy the Web App URL into `config.js` as `apiUrl`.
7. Test with a non-sensitive sample registration, then verify that the row appears in the `Registrations` sheet.\n\nThe form includes a hidden honeypot, case-insensitive duplicate-email detection, a 60-second per-email cooldown and protection against spreadsheet formula injection. These are basic safeguards, not a substitute for a dedicated abuse-prevention service. The form collects interest only; it does not create user accounts.

Never put passwords, OAuth secrets or admin tokens in frontend files or Google Sheets. Add spam protection and a reviewed privacy notice before promoting the form. Apps Script quotas apply.