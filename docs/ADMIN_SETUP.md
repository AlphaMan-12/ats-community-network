# ATCN administrator setup (one-time)

The website intentionally does not let a browser account promote itself. Administrator access is a Firebase Authentication custom claim assigned with the Firebase Admin SDK.

## 1. Publish Firestore rules

Open the Firebase Console for project `atcn-36a35` → Firestore Database → Rules. Publish the exact contents of the repository's `firestore.rules` file.

## 2. Find the account UID

Open Firebase Console → Authentication → Users. Find the administrator's own account by email and copy its **User UID**. Do not use the shortened member ID shown on the dashboard.

## 3. Assign the admin claim from Cloud Shell

Use the Google account that has Firebase Authentication Admin permissions on project `atcn-36a35`. In Cloud Shell, run:

```bash
mkdir -p ~/atcn-admin-setup && cd ~/atcn-admin-setup
npm init -y
npm install firebase-admin
gcloud auth application-default login
```

Create a file named `set-admin.cjs` with:

```js
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const projectId = 'atcn-36a35';
const uid = process.argv[2];
const expectedEmail = process.argv[3];

if (!uid || !expectedEmail) {
  throw new Error('Usage: node set-admin.cjs FIREBASE_UID YOUR_ACCOUNT_EMAIL');
}

initializeApp({ credential: applicationDefault(), projectId });

(async () => {
  const auth = getAuth();
  const user = await auth.getUser(uid);
  if ((user.email || '').toLowerCase() !== expectedEmail.toLowerCase()) {
    throw new Error('UID/email mismatch. No role was changed.');
  }
  await auth.setCustomUserClaims(uid, { ...(user.customClaims || {}), admin: true });
  console.log('Admin claim assigned to verified account:', user.email);
  process.exit(0);
})().catch(error => {
  console.error(error);
  process.exit(1);
});
```

Then run it with the UID copied from Firebase Authentication and the email belonging to your own account:

```bash
node set-admin.cjs YOUR_FULL_FIREBASE_UID YOUR_ACCOUNT_EMAIL
```

This preserves any existing custom claims and adds `admin: true`. Do not publish the UID or credentials in the public repository.

## 4. Refresh the session

Sign out of ATCN and sign back in, then open `convoy-requests.html`. Firebase refreshes the ID token at sign-in; the **ADMINISTRATION / REQUEST REVIEW** panel should appear.

## Important

- Never add `admin: true` to a member's Firestore profile document. The site ignores that field for authorization.
- Only the server-issued Firebase custom claim grants admin access.
- To remove this role later, use the Admin SDK to remove the `admin` property from the user's custom claims.
