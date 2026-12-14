# ATCN Firebase Authentication Setup

This adds the initial ATCN website account flow: email/password registration and sign-in, Google sign-in, password reset, persistent login, and a protected member profile.

## Important boundaries

- Use a Firebase **Spark (no-cost)** project. Do not add a billing account or upgrade to Blaze.
- No vendor can promise today's free plan will remain free forever. ATCN will not intentionally add paid services or enable billing without the owner's explicit approval.
- The Firebase web config in `firebase-config.js` is public client configuration. Never commit service-account JSON, private keys, admin credentials, or server tokens.
- Public registration creates a normal member account. It cannot grant admin or moderator privileges.
- The existing homepage driver-interest form remains separate; it is not a login or password store.
- The first version is website-only. The Windows client does not yet authenticate ATCN accounts.

## Create the project (owner's Google account)

1. Open [Firebase Console](https://console.firebase.google.com/) and sign in with the Google account that should own ATCN's Firebase project.
2. Create a project named **ATCN** (or **ATCN Community Network**). Google Analytics is optional; skip it to keep setup simple.
3. In Project Overview, choose **Add app** and select the Web app (`</>`). Register it as **ATCN Website**. Hosting is not required; the site remains on GitHub Pages.
4. Copy the Firebase web app configuration object shown by the console.
5. In Firebase Console, open **Authentication → Get started → Sign-in method**. Enable **Email/Password** and **Google**, then save.
6. In **Authentication → Settings → Authorized domains**, ensure `alphaman-12.github.io` is listed. Add any future custom domain there too.
7. In the repository, edit `firebase-config.js` and replace the four placeholder values with the exact `apiKey`, `authDomain`, `projectId`, and `appId` from the Firebase web app config. The Firebase config may also contain measurement fields; they are not needed here.
8. Commit the file. Wait for GitHub Pages to publish, then test registration, sign-in, Google sign-in, password reset, refresh persistence, and sign-out.

## Pages

- `login.html` — member sign-in
- `register.html` — create account
- `forgot-password.html` — send password reset email
- `profile.html` — requires a signed-in user

## Free-plan guardrails

Stay on Spark. Do not click **Upgrade**, add a billing account, enable paid Identity Platform features, or turn on paid backend services. Check Firebase's current plan and quotas periodically because vendor terms can change.

Official docs:
- [Firebase Authentication for websites](https://firebase.google.com/docs/auth/web/start)
- [Add Firebase to a JavaScript project](https://firebase.google.com/docs/web/setup)
- [Google sign-in for web](https://firebase.google.com/docs/auth/web/google-signin)
- [Firebase pricing plans](https://firebase.google.com/pricing)

## Not included yet

There is no admin-role management, user directory, moderation dashboard, custom backend, or Windows client login in this first phase. Those require a separate security design; do not store privileged roles in public client-side configuration or trust role values submitted by a browser.


## Member database (Firestore)

After sign-in, the website now attempts to create or update a private member record at `members/{Firebase Auth UID}`. It stores the driver's display name, email, photo URL, sign-in provider IDs, creation timestamp, and last-seen timestamp. It never stores passwords or client-editable roles.

### Enable Firestore

1. Open [Firebase Console](https://console.firebase.google.com/) and select project `atcn-36a35`.
2. Open **Build → Firestore Database → Create database**.
3. Choose **Start in production mode**. Select a nearby location carefully; the database location cannot be changed later.
4. After creation, open the **Rules** tab.
5. Copy the complete contents of repository file `firestore.rules` into the Rules editor and click **Publish**.
6. Wait for GitHub Pages to publish, then sign in again and check the Driver Dashboard for the database sync confirmation.

Each signed-in user can read and update only their own member document. The rules deny public access, prevent deletion, and prevent browser clients from adding privileged roles. Do not switch to test mode or enable public reads.

If Firestore or its rules are not configured, authentication continues to work and the dashboard displays a setup warning.

### Current scope

This is the private member-directory foundation only. It does not yet provide a public member list, admin console, account suspension, convoy registration, driver statistics, or Windows-client linking. Those features need server-enforced authorization; never trust a role submitted by a browser client.


### Driver profile fields

The private `members/{uid}` document now includes:
- `displayName`: driver's editable account display name.
- `callsign`: driver's editable convoy callsign (maximum 32 characters).
- `email`, `photoURL`, and `providerIds`: identity details from Firebase Authentication.
- `createdAt` and `lastSeenAt`: server timestamps.

Drivers can update only their own display name and callsign through the protected dashboard. Member documents remain private to their owner. Member IDs displayed in the dashboard are derived from the Firebase Authentication UID; no separate user-supplied ID is trusted. Convoy attendance, mileage, achievements, and staff roles are not yet recorded and must be added only with trusted server-side event/admin workflows.
