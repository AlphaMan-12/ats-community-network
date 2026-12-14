import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { initializeFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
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
let db = null;

const syncMemberProfile = async user => {
  const status = document.getElementById("auth-status");
  if (!user) return;
  if (status) {
    status.textContent = "Signed in. Checking the ATCN member database…";
    status.dataset.kind = "info";
  }
  if (!db) {
    if (status) {
      status.textContent = "Account sign-in is active, but Firestore did not initialise. Please report this message to ATCN.";
      status.dataset.kind = "error";
    }
    return;
  }
  const memberRef = doc(db, "members", user.uid);
  const providerIds = (user.providerData || []).map(item => item.providerId);
  const profileData = {
    displayName: user.displayName || "ATCN Driver",
    callsign: user.displayName || "ATCN Driver",
    email: user.email || "",
    photoURL: user.photoURL || "",
    providerIds,
    lastSeenAt: serverTimestamp()
  };
  try {
    const existing = await getDoc(memberRef);
    if (!existing.exists()) profileData.createdAt = serverTimestamp();
    else profileData.callsign = existing.data().callsign || profileData.callsign;
    const callsignDisplay = document.getElementById("profile-callsign");
    const memberIdDisplay = document.getElementById("member-id");
    const displayNameInput = document.getElementById("edit-display-name");
    const callsignInput = document.getElementById("edit-callsign");
    if (callsignDisplay) callsignDisplay.textContent = profileData.callsign;
    if (memberIdDisplay) memberIdDisplay.textContent = user.uid.slice(0, 8).toUpperCase();
    if (displayNameInput) displayNameInput.value = profileData.displayName;
    if (callsignInput) callsignInput.value = profileData.callsign;
    await setDoc(memberRef, profileData, { merge: true });
    if (status) {
      status.textContent = "Member profile synced to ATCN database.";
      status.dataset.kind = "success";
    }
  } catch (error) {
    console.error("ATCN member profile sync failed:", error);
    if (status) {
      const detail = error && (error.code || error.message)
        ? String(error.code || "firestore/error") + (error.message ? ": " + String(error.message) : "")
        : "Unknown Firestore error";
      status.textContent = "Member profile could not be saved — " + detail;
      status.dataset.kind = "error";
    }
  }
};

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
    db = initializeFirestore(app, { experimentalForceLongPolling: true }, "default");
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
      syncMemberProfile(user);
      const displayName = user.displayName || "ATCN Driver";
      if (name) name.textContent = displayName;
      if (email) email.textContent = user.email || "";
      if (avatar) avatar.textContent = displayName.trim().charAt(0).toUpperCase();
      const welcome = document.getElementById("welcome-name");
      if (welcome) welcome.textContent = displayName.split(/\s+/)[0].toUpperCase();
      const emailStatus = document.getElementById("email-status");
      if (emailStatus) {
        emailStatus.textContent = user.emailVerified ? "VERIFIED" : "NOT VERIFIED";
        emailStatus.classList.toggle("profile-active", !!user.emailVerified);
      }
      const providers = (user.providerData || []).map(item => item.providerId === "google.com" ? "GOOGLE" : item.providerId === "password" ? "EMAIL / PASSWORD" : item.providerId.toUpperCase());
      const method = document.getElementById("signin-method");
      if (method) method.textContent = providers.join(" + ") || "UNKNOWN";
      const formatDate = value => value ? new Date(value).toLocaleDateString(undefined, {day:"2-digit",month:"short",year:"numeric"}) : "—";
      const created = document.getElementById("member-since");
      if (created) created.textContent = formatDate(user.metadata && user.metadata.creationTime);
      const last = document.getElementById("last-signin");
      if (last) last.textContent = formatDate(user.metadata && user.metadata.lastSignInTime);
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

  const profileForm = document.getElementById("profile-edit-form");
  if (profileForm) profileForm.addEventListener("submit", async event => {
    event.preventDefault();
    const user = auth.currentUser;
    if (!user || !db) {
      message("Your account or member database is not ready. Please refresh and try again.", "error");
      return;
    }
    const data = new FormData(profileForm);
    const displayName = String(data.get("displayName") || "").trim();
    const callsign = String(data.get("callsign") || "").trim();
    if (!displayName || displayName.length > 100 || !callsign || callsign.length > 32) {
      message("Enter a display name (up to 100 characters) and callsign (up to 32 characters).", "error");
      return;
    }
    const saveButton = profileForm.querySelector('button[type="submit"]');
    if (saveButton) { saveButton.disabled = true; saveButton.textContent = "SAVING…"; }
    try {
      await setDoc(doc(db, "members", user.uid), {
        displayName,
        callsign,
        lastSeenAt: serverTimestamp()
      }, { merge: true });
      await updateProfile(user, { displayName });
      const name = document.getElementById("profile-name");
      const welcome = document.getElementById("welcome-name");
      const avatar = document.getElementById("profile-avatar");
      const callsignDisplay = document.getElementById("profile-callsign");
      if (name) name.textContent = displayName;
      if (welcome) welcome.textContent = displayName.split(/\\s+/)[0].toUpperCase();
      if (avatar) avatar.textContent = displayName.trim().charAt(0).toUpperCase();
      if (callsignDisplay) callsignDisplay.textContent = callsign;
      message("Driver profile updated successfully.", "success");
    } catch (error) {
      console.error("ATCN profile update failed:", error);
      message("Profile update failed — " + (error.code || error.message || "Unknown error"), "error");
    } finally {
      if (saveButton) { saveButton.disabled = false; saveButton.textContent = "SAVE PROFILE"; }
    }
  });

  const logout = document.getElementById("sign-out");
  if (logout) logout.addEventListener("click", async () => {
    try { await signOut(auth); go("login.html"); }
    catch (error) { message(friendlyError(error), "error"); }
  });
}
