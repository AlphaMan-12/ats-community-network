# ATCN — American Truck Convoy Network

Independent American Truck Simulator community portal and multiplayer infrastructure project.

## Status
- Website foundation: in progress
- Google Sheets registration backend: starter included
- Multiplayer server: not deployed
- ATCN convoy target: 128 players, experimental and awaiting server/client validation
- Windows ATCN Client Preview: source added; automated executable build is in progress

## Publish the website
In repository Settings → Pages, select Deploy from a branch, branch `main`, folder `/(root)`. The homepage is `index.html`.

## Registration backend
1. Create a Google Sheet and open Extensions → Apps Script.
2. Paste `apps-script/Code.gs`.
3. Add Script Properties `SHEET_ID` and `SITE_ORIGIN`.
4. Run `setupSheets()` once and authorize.
5. Deploy as a Web App and place its URL in `config.js` as `apiUrl`.

This starter collects driver-interest registrations only. It is not a login system. It includes a honeypot, duplicate-email check, per-email cooldown and spreadsheet-formula protection. Never store passwords or admin secrets in Sheets or frontend files.

## Multiplayer technical gate
ATCN's target is 128 players. The experimental configuration requires matching g_max_convoy_size and session capacity settings on the server, plus g_max_convoy_size=128 on every joining player's ATS client. The Windows configuration utility is in client/. This does not make 128 a guaranteed or SCS-supported capacity; see docs/ATS_DEDICATED_SERVER.md and validate the exact game build with real clients.

## Hosting assessment\nSee [docs/FREE_HOSTING_ASSESSMENT.md](docs/FREE_HOSTING_ASSESSMENT.md) for the current comparison of free hosting options. The website is hosted separately from the game server.\n\n## Principles
No Oracle Cloud, Supabase, Floot, or mandatory paid subscriptions. Website and game-server infrastructure are separate.


## Changelog
- Current website milestone: **1.2**
- Full history: [CHANGELOG.md](CHANGELOG.md)
- Public page: https://alphaman-12.github.io/ats-community-network/changelog.html
- Future milestones will be recorded in both places. Major milestones advance to 2.0, 3.0, etc.
