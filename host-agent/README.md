# ATCN Private Host Agent — Preview 0.1

This is a separate Windows application for the PC that runs the ATS Dedicated Server. It is not the public ATCN driver client.

## What this preview does

- Signs in with a dedicated Firebase Auth host identity.
- Requires the Firebase custom claim `hostAgent: true`.
- Stores that identity's email/password in Windows Credential Manager.
- Writes a heartbeat to `hostAgents/{uid}` every 30 seconds.
- Marks itself offline on a normal shutdown. The website treats an old heartbeat as offline if the PC loses power or its network connection.

**This preview does not read or execute the operations queue, send ATS chat, control the server console, or send Discord announcements.** Those transports are separate work and must be implemented with explicit allowlists and tested before being enabled.

## Firebase setup

1. In Firebase Authentication, create a separate Email/Password user for this host agent. Do not use the administrator's personal login.
2. Assign only the custom claim `hostAgent: true` to that account using the Firebase Admin SDK in a trusted environment. Never put a service-account key in this repository or on the website.
3. Publish the repository's updated `firestore.rules` in Firebase Console. The new rule permits this identity to write only its own restricted heartbeat document. It does not grant access to member data or admin commands.
4. Build the application on the Windows host PC using the command below.
5. Run it and enter the dedicated host account credentials once. They are stored in Windows Credential Manager for the current Windows user.

Example trusted Admin SDK claim assignment (run only in an already authenticated, trusted Cloud Shell session, replacing the UID with the host account's actual UID):

```js
const { getAuth } = require("firebase-admin/auth");
await getAuth().setCustomUserClaims("HOST_ACCOUNT_UID", { hostAgent: true });
```

If that user already has other custom claims, preserve them in the object rather than replacing them.

## Build on Windows

Install the .NET 8 SDK, open PowerShell in this folder, then run:

```powershell
dotnet publish .\ATCN.HostAgent.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -o .\publish
```

Run `publish\ATCN.HostAgent.exe`. Keep the window open while hosting. This preview is a console application, not yet a Windows Service.

## Security boundaries

- The Firebase web API key is a public project identifier, not a service-account credential.
- Use a separate host identity; do not use the administrator's account.
- The agent never stores or requests the Discord webhook.
- Do not add Steam server tokens, passwords, service-account JSON, or webhook URLs to GitHub.
- The current agent performs heartbeat writes only. It cannot execute arbitrary Windows commands.
