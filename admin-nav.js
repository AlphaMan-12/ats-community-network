import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const cfg = window.ATCN_FIREBASE_CONFIG || {};
if (cfg.apiKey && cfg.projectId && cfg.appId) {
  try {
    const app = getApps().length ? getApp() : initializeApp(cfg);
    const auth = getAuth(app);
    onAuthStateChanged(auth, async user => {
      if (!user) return;
      try {
        const token = await user.getIdTokenResult();
        if (token.claims.admin !== true) return;
        const nav = document.getElementById("nav");
        if (!nav) return;
        let link = nav.querySelector('[data-admin-nav="true"]');
        if (!link) {
          link = document.createElement("a");
          link.href = "admin.html";
          link.dataset.adminNav = "true";
          link.textContent = "ADMIN CONTROL CENTER";
          nav.append(link);
        }
        link.hidden = false;
        link.setAttribute("aria-label", "Open private ATCN Admin Control Center");
      } catch (error) {
        console.warn("ATCN admin navigation check unavailable.", error);
      }
    });
  } catch (error) {
    console.warn("ATCN navigation authentication unavailable.", error);
  }
}
