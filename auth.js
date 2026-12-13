import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup,
  sendPasswordResetEmail, updateProfile, signOut, setPersistence,
  browserLocalPersistence, browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const config = window.ATCN_FIREBASE_CONFIG || {};
const configured = config.apiKey && !String(config.apiKey).startsWith("REPLACE_") &&
  config.projectId && !String(config.projectId).startsWith("REPLACE_") &&
  config.appId && !String(config.appId).startsWith("REPLACE_");
const statusEl = document.getElementById("auth-status");
const form = document.getElementById("auth-form");
const page = document.body.dataset.authPage || "";
const provider = new GoogleAuthProvider();
let auth = null;

const message = (text, kind = "info") => {
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.dataset.kind = kind;
};
const friendlyError = error => {
  const map = {
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/user-disabled": "This account has been disabled. Contact ATCN staff.",
    "auth/user-not-found": "No account was found for that email address.",
    "auth/wrong-password": "The email or password is incorrect.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/email-already-in-use": "An account already exists with this email. Try signing in.",
    "auth/weak-password": "Choose a stronger password (at least 6 characters).",
    "auth/popup-closed-by-user": "The Google sign-in window was closed before completion.",
    "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a while and try again.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/unauthorized-domain": "This website domain is not authorised in Firebase yet."
  };
  return map[error.code] || error.message || "Something went wrong. Please try again.";
};
const go = file => { window.location.href = file; };

if (!configured) {
  message("Account service is not connected yet. ATCN needs its Firebase web configuration before accounts can be created.", "warning");
} else {
  try {
    const app = initializeApp(config);
    auth = getAuth(app);
  } catch (error) {
    message("Could not initialise the account service: " + friendlyError(error), "error");
  }
}

if (auth) {
  onAuthStateChanged(auth, user => {
    const name = document.getElementById("profile-name");
    const email = document.getElementById("profile-email");
    const avatar = document.getElementById("profile-avatar");
    if (page === "profile") {
      if (!user) { go("login.html?next=profile.html"); return; }
      if (name) name.textContent = user.displayName || "ATCN Driver";
      if (email) email.textContent = user.email || "";
      if (avatar) avatar.textContent = (user.displayName || user.email || "A").trim().charAt(0).toUpperCase();
    } else if ((page === "login" || page === "register") && user) {
      go("profile.html");
    }
  });

  if (form) form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.dataset.original = button.textContent; button.textContent = "PLEASE WAIT…"; }
    try {
      if (page === "register") {
        const displayName = String(data.get("displayName") || "").trim();
        if (password.length < 6) throw Object.assign(new Error("Choose a password with at least 6 characters."), {code:"auth/weak-password"});
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) await updateProfile(credential.user, {displayName});
        message("Your ATCN account has been created. Welcome aboard.", "success");
        go("profile.html");
      } else if (page === "login") {
        const persistence = data.get("remember") === "on" ? browserLocalPersistence : browserSessionPersistence;
        await setPersistence(auth, persistence);
        await signInWithEmailAndPassword(auth, email, password);
        go("profile.html");
      } else if (page === "forgot") {
        await sendPasswordResetEmail(auth, email);
        message("If an account exists for that address, Firebase has sent a password-reset email.", "success");
        form.reset();
      }
    } catch (error) {
      message(friendlyError(error), "error");
    } finally {
      if (button) { button.disabled = false; button.textContent = button.dataset.original || "SUBMIT"; }
    }
  });

  const google = document.getElementById("google-signin");
  if (google) google.addEventListener("click", async () => {
    google.disabled = true;
    try { await signInWithPopup(auth, provider); go("profile.html"); }
    catch (error) { message(friendlyError(error), "error"); google.disabled = false; }
  });

  const logout = document.getElementById("sign-out");
  if (logout) logout.addEventListener("click", async () => {
    try { await signOut(auth); go("login.html"); }
    catch (error) { message(friendlyError(error), "error"); }
  });
}
