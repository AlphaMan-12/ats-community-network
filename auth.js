import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { initializeFirestore, doc, getDoc, setDoc, serverTimestamp, collection, addDoc, query, where, orderBy, onSnapshot, updateDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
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


const setupConvoyRequests = user => {
  const requestForm = document.getElementById("convoy-request-form");
  const formStatus = document.getElementById("convoy-form-status");
  const ownList = document.getElementById("request-list");
  const ownCount = document.getElementById("request-count");
  const adminPanel = document.getElementById("admin-review");
  const adminList = document.getElementById("admin-request-list");
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const renderCard = (id, data, admin) => {
    const status = String(data.status || "pending");
    const date = escapeHtml(data.proposedDate || "Date not set");
    const card = document.createElement("article");
    card.className = "request-item";
    card.innerHTML = '<h3>'+escapeHtml(data.eventName)+'</h3><div class="request-meta">'+escapeHtml(data.startLocation)+' → '+escapeHtml(data.destination)+'<br>'+date+' · '+escapeHtml(data.startTime)+' UTC · '+escapeHtml(data.expectedDrivers)+' drivers'+(admin?'<br>Requested by '+escapeHtml(data.requesterName)+' ('+escapeHtml(data.requesterEmail)+')':'')+'</div><p class="request-description">'+escapeHtml(data.description)+'</p><span class="request-status '+escapeHtml(status)+'">'+escapeHtml(status.toUpperCase())+'</span>';
    if(admin){
      const actions=document.createElement("div");actions.className="request-actions";
      for(const [label,next,cls] of [["APPROVE","approved",""],["MARK PENDING","pending",""],["DECLINE","declined","reject"]]){
        const button=document.createElement("button");button.type="button";button.textContent=label;button.className=cls;
        button.addEventListener("click",async()=>{button.disabled=true;try{await updateDoc(doc(db,"convoyRequests",id),{status:next,reviewedAt:serverTimestamp()});}catch(error){button.disabled=false;alert("Could not update request: "+(error.code||error.message));}});
        actions.append(button);
      }
      card.append(actions);
    }
    return card;
  };
  if(requestForm){
    requestForm.addEventListener("submit",async event=>{
      event.preventDefault();
      const submit=requestForm.querySelector('button[type="submit"]');
      const data=Object.fromEntries(new FormData(requestForm).entries());
      data.expectedDrivers=Number(data.expectedDrivers);
      data.requesterUid=user.uid;data.requesterName=user.displayName||"ATCN Driver";data.requesterEmail=user.email||"";
      data.status="pending";data.createdAt=serverTimestamp();
      submit.disabled=true;submit.textContent="SUBMITTING…";
      try{await addDoc(collection(db,"convoyRequests"),data);requestForm.reset();if(formStatus)formStatus.textContent="Your convoy proposal has been submitted and is awaiting staff review.";}
      catch(error){if(formStatus)formStatus.textContent="Submission failed: "+(error.code||error.message);}
      finally{submit.disabled=false;submit.textContent="SUBMIT CONVOY REQUEST ↗";}
    });
  }
  const ownQuery=query(collection(db,"convoyRequests"),where("requesterUid","==",user.uid));
  onSnapshot(ownQuery,snapshot=>{
    if(ownList){ownList.replaceChildren();if(!snapshot.size){ownList.innerHTML='<p class="muted">You have not submitted any convoy requests yet.</p>';}else [...snapshot.docs].sort((a,b)=>(b.data().createdAt?.toMillis?.()||0)-(a.data().createdAt?.toMillis?.()||0)).forEach(item=>ownList.append(renderCard(item.id,item.data(),false)));}
    if(ownCount)ownCount.textContent=snapshot.size+" REQUEST"+(snapshot.size===1?"":"S");
  },error=>{if(ownList)ownList.textContent="Could not load your requests: "+(error.code||error.message);});
  user.getIdTokenResult(true).then(token=>{
    if(!token.claims.admin||!adminPanel||!adminList)return;
    adminPanel.hidden=false;
    onSnapshot(query(collection(db,"convoyRequests"),orderBy("createdAt","desc")),snapshot=>{
      adminList.replaceChildren();
      if(!snapshot.size){adminList.innerHTML='<p class="muted">No convoy requests have been submitted yet.</p>';return;}
      snapshot.forEach(item=>adminList.append(renderCard(item.id,item.data(),true)));
    },error=>{adminList.textContent="Admin request feed unavailable: "+(error.code||error.message);});
  }).catch(error=>console.error("ATCN admin claim check failed:",error));
};

if (auth) {
  onAuthStateChanged(auth, user => {
    const name = document.getElementById("profile-name");
    const email = document.getElementById("profile-email");
    const avatar = document.getElementById("profile-avatar");
    if (page === "profile" || page === "convoys") {
      if (!user) { go("login.html?next=profile.html"); return; }
      if (page === "profile") { syncMemberProfile(user); user.getIdTokenResult().then(token => { const adminLink = document.getElementById("admin-console-link"); if (adminLink) adminLink.hidden = token.claims.admin !== true; }).catch(() => {}); }
      if (page === "convoys") setupConvoyRequests(user);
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
