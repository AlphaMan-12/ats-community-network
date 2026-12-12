# Deployment

## GitHub Pages
Open repository Settings → Pages. Select Deploy from a branch, branch `main`, folder `/(root)`, then Save. Wait for the Pages build.

## Google Sheets backend
1. Create a Google Sheet and open Extensions → Apps Script.
2. Paste `apps-script/Code.gs`.
3. In Script Properties add `SHEET_ID` (spreadsheet ID).
4. Run `setupSheets()` once and authorize.
5. Deploy as a Web App, execute as you, and choose an access policy suitable for public form submissions.
6. Copy the Web App URL into `config.js` as `apiUrl`.
7. Test with a non-sensitive sample registration.

Never put passwords, OAuth secrets or admin tokens in frontend files or Google Sheets. Add spam protection and a reviewed privacy notice before promoting the form. Apps Script quotas apply.