/** ATCN driver-interest registration API.
 * Script Properties: SHEET_ID. This is not an account/login system.
 */
function setupSheets() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  if (!id) throw new Error("Set SHEET_ID in Script Properties first.");
  const ss = SpreadsheetApp.openById(id);
  let sh = ss.getSheetByName("Registrations");
  if (!sh) sh = ss.insertSheet("Registrations");
  if (sh.getLastRow() === 0) {
    sh.appendRow(["CreatedAt", "DisplayName", "Email", "Discord", "Region", "Consent", "Status"]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, 7).setFontWeight("bold");
  }
}

function doGet() {
  return output({ ok: true, service: "ATCN registration API", status: "ready" });
}

function doPost(e) {
  try {
    const p = JSON.parse(e && e.postData && e.postData.contents || "{}");
    if (p.action !== "registerInterest") return output({ ok: false, message: "Unsupported request." });

    // Quietly accept honeypot submissions so automated form fillers do not learn the trap.
    if (clean(p.website, 120)) return output({ ok: true });

    const name = clean(p.displayName, 40);
    const email = clean(p.email, 120).toLowerCase();
    const discord = clean(p.discord, 60);
    const region = clean(p.region, 40);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || p.consent !== true) {
      return output({ ok: false, message: "Please provide a valid name, email and consent." });
    }

    const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
    if (!id) throw new Error("Backend not configured.");
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sh = SpreadsheetApp.openById(id).getSheetByName("Registrations");
      if (!sh) throw new Error("Run setupSheets() first.");
      const last = sh.getLastRow();
      if (last > 1) {
        const emails = sh.getRange(2, 3, last - 1, 1).getValues().flat().map(v => String(v).trim().toLowerCase());
        if (emails.includes(email)) return output({ ok: true, message: "This email is already registered." });
      }

      const cache = CacheService.getScriptCache();
      const rateKey = "reg_" + Utilities.base64EncodeWebSafe(
        Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email)
      ).slice(0, 32);
      if (cache.get(rateKey)) return output({ ok: false, message: "Please wait a moment before trying again." });
      cache.put(rateKey, "1", 60);

      sh.appendRow([new Date(), sheetSafe(name), sheetSafe(email), sheetSafe(discord), sheetSafe(region), true, "Pending"]);
    } finally {
      lock.releaseLock();
    }
    return output({ ok: true, message: "Your interest has been recorded." });
  } catch (err) {
    return output({ ok: false, message: "The request could not be processed. Please try again later." });
  }
}

function clean(value, maxLength) {
  return String(value == null ? "" : value).replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, maxLength);
}

// Prevent user-supplied text from being interpreted as a spreadsheet formula.
function sheetSafe(value) {
  const text = String(value == null ? "" : value).replace(/[\u0000-\u001f\u007f]/g, "");
  return /^[=+@-]/.test(text) ? "'" + text : text;
}

function output(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
