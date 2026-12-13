# ATCN Changelog

**Project:** American Truck Convoy Network  
**Current website milestone:** 1.3  
**Format:** Milestone-based. Patch-level commits are recorded in GitHub history; major feature groups are summarized below.

## Changelog 1.0 — Initial foundation

- Created the repository and project overview.
- Built the first homepage and responsive dark industrial visual system.
- Added public configuration for server status, server connection details, Discord invite, registration API, player count/capacity and region.
- Added frontend handling for status display, Discord link activation, mobile navigation and registration-interest form submission.
- Added a Google Apps Script registration-interest backend starter.
- Added server setup and GitHub Pages deployment documentation.
- Fixed registration email validation.
- Added the initial server README and deployment guidance.

## Changelog 1.1 — Community website and ATCN identity

### Website and community
- Added convoy joining guidance and community/event sections.
- Added the About page explaining the community's purpose and independent status.
- Added the Donations page with suggested amounts (1, 3, 5 and 10) and custom amount entry. Payment processing is not connected until an official donation URL is configured.
- Added the Downloads & Updates page and linked the official GitHub Releases page. The downloadable client is not yet published.
- Added the yellow-and-black UNDER CONSTRUCTION notice.
- Improved responsive styling for inner pages and navigation.
- Added the ATCN vector logo and cinematic ATCN artwork to the website branding.

### Dedicated-server groundwork
- Added ATS dedicated-server setup and hosting guidance.
- Added a Linux launch wrapper, systemd service template, installer and deployment instructions.
- Documented the default dedicated-server configuration; the later 1.3 milestone adds ATCN's experimental 128-player target. The server remains undeployed.

## Changelog 1.2 — Registration hardening and launch readiness

- Added a hidden honeypot field to discourage automated form submissions.
- Added duplicate-email checks that ignore letter case and a short per-email submission cooldown.
- Added spreadsheet-formula injection protection for submitted text.
- Improved registration feedback and clarified that the form is an interest list, not account creation.
- Updated registration deployment guidance and documented remaining launch requirements.

## Changelog 1.3 — 128-player target and Windows client preview

- Set the ATCN convoy target to 128 players, subject to validation on the current ATS build.
- Added the first Windows ATCN Client Preview to configure the local ATS Convoy size.
- Added timestamped configuration backups and restore functionality.
- Added an automated GitHub Actions build for a self-contained Windows x64 client package.
- Clarified that the preview is a configuration launcher, not a replacement multiplayer networking engine.
## Commit-by-commit development record

The following entries map the recorded GitHub commits to the work they introduced. Some page branding updates were committed separately, so they are listed separately here as well.

- [`7d3336a8`](https://github.com/AlphaMan-12/ats-community-network/commit/7d3336a8) — Initial repository commit.
- [`a8a4e06d`](https://github.com/AlphaMan-12/ats-community-network/commit/a8a4e06d) — Added the project overview and initial documentation.
- [`7900cb07`](https://github.com/AlphaMan-12/ats-community-network/commit/7900cb07) — Created the initial homepage structure.
- [`d3264ce1`](https://github.com/AlphaMan-12/ats-community-network/commit/d3264ce1) — Added the dark industrial visual theme and responsive styling.
- [`eca8a880`](https://github.com/AlphaMan-12/ats-community-network/commit/eca8a880) — Added public configuration settings for API, Discord, server address, status, capacity and region.
- [`8f8960d1`](https://github.com/AlphaMan-12/ats-community-network/commit/8f8960d1) — Added frontend behavior for server status, Discord link handling, mobile navigation and registration-interest form submission.
- [`64ebde82`](https://github.com/AlphaMan-12/ats-community-network/commit/64ebde82) — Added the Google Apps Script registration-interest backend starter.
- [`f99d7a10`](https://github.com/AlphaMan-12/ats-community-network/commit/f99d7a10) — Added dedicated-server setup notes.
- [`5e1db9d3`](https://github.com/AlphaMan-12/ats-community-network/commit/5e1db9d3) — Added website deployment instructions for GitHub Pages.
- [`a0ec593e`](https://github.com/AlphaMan-12/ats-community-network/commit/a0ec593e) — Fixed email validation in the registration backend.
- [`aae90c9a`](https://github.com/AlphaMan-12/ats-community-network/commit/aae90c9a) — Added convoy joining instructions and future community sections.
- [`c14c7574`](https://github.com/AlphaMan-12/ats-community-network/commit/c14c7574) — Added ATS dedicated-server setup and 24/7 hosting guidance, including SCS package, token and networking requirements.
- [`3a342d0c`](https://github.com/AlphaMan-12/ats-community-network/commit/3a342d0c) — Added the high-visibility yellow-and-black UNDER CONSTRUCTION banner.
- [`cbd4aa78`](https://github.com/AlphaMan-12/ats-community-network/commit/cbd4aa78) — Added the Linux ATS server launch wrapper.
- [`58fb062e`](https://github.com/AlphaMan-12/ats-community-network/commit/58fb062e) — Added a systemd service template for automatic server restart.
- [`ef6fd465`](https://github.com/AlphaMan-12/ats-community-network/commit/ef6fd465) — Added the Linux service installer.
- [`bdc1ea2d`](https://github.com/AlphaMan-12/ats-community-network/commit/bdc1ea2d) — Added Linux server deployment instructions.
- [`915553bb`](https://github.com/AlphaMan-12/ats-community-network/commit/915553bb) — Enhanced the construction banner and added responsive styles for inner pages.
- [`e4b527d8`](https://github.com/AlphaMan-12/ats-community-network/commit/e4b527d8) — Added the About page.
- [`cc7223ba`](https://github.com/AlphaMan-12/ats-community-network/commit/cc7223ba) — Added the Donations page with suggested and custom amount selection; payment link remains configurable.
- [`9ffaa76c`](https://github.com/AlphaMan-12/ats-community-network/commit/9ffaa76c) — Added the Downloads and Updates page with a link to official GitHub Releases.
- [`afc6c547`](https://github.com/AlphaMan-12/ats-community-network/commit/afc6c547) — Added a scalable ATCN vector logo.
- [`ce2f508a`](https://github.com/AlphaMan-12/ats-community-network/commit/ce2f508a) — Added the generated ATCN cinematic logo artwork as a site background asset.
- [`343c3636`](https://github.com/AlphaMan-12/ats-community-network/commit/343c3636) — Corrected project branding to ATCN — American Truck Convoy Network.
- [`48f47648`](https://github.com/AlphaMan-12/ats-community-network/commit/48f47648) — Applied the corrected ATCN full name to the About page.
- [`087831da`](https://github.com/AlphaMan-12/ats-community-network/commit/087831da) — Applied the corrected ATCN full name to the Donations page.
- [`3b44a185`](https://github.com/AlphaMan-12/ats-community-network/commit/3b44a185) — Applied the corrected ATCN full name to the Downloads page.
- [`2aee0781`](https://github.com/AlphaMan-12/ats-community-network/commit/2aee0781) — Updated project documentation to use the ATCN identity.
- [`716cd7cb`](https://github.com/AlphaMan-12/ats-community-network/commit/716cd7cb) — Applied the ATCN logo and finalized site naming on the homepage.
- [`4631bfee`](https://github.com/AlphaMan-12/ats-community-network/commit/4631bfee) — Applied the ATCN logo and finalized site naming on the About page.
- [`a3107ea4`](https://github.com/AlphaMan-12/ats-community-network/commit/a3107ea4) — Applied the ATCN logo and finalized site naming on the Donations page.
- [`746336bd`](https://github.com/AlphaMan-12/ats-community-network/commit/746336bd) — Applied the ATCN logo and finalized site naming on the Downloads page.
- [`f9860e6e`](https://github.com/AlphaMan-12/ats-community-network/commit/f9860e6e) — Added responsive sizing for the shared ATCN logo.
- [`456f3063`](https://github.com/AlphaMan-12/ats-community-network/commit/456f3063) — Finalized the full American Truck Convoy Network name across the homepage and documentation.
- [`517509b2`](https://github.com/AlphaMan-12/ats-community-network/commit/517509b2) — Updated frontend Discord wording to ATCN.
- [`431de089`](https://github.com/AlphaMan-12/ats-community-network/commit/431de089) — Finalized the full ATCN name in the README.
- [`d6537439`](https://github.com/AlphaMan-12/ats-community-network/commit/d6537439) — Applied the ATCN emblem and cinematic background to the homepage.
- [`e9c99ed6`](https://github.com/AlphaMan-12/ats-community-network/commit/e9c99ed6) — Applied the ATCN emblem and cinematic background to the About page.
- [`c3384211`](https://github.com/AlphaMan-12/ats-community-network/commit/c3384211) — Applied the ATCN emblem and cinematic background to the Donations page.
- [`54749b8b`](https://github.com/AlphaMan-12/ats-community-network/commit/54749b8b) — Applied the ATCN emblem and cinematic background to the Downloads page.
- [`821360a6`](https://github.com/AlphaMan-12/ats-community-network/commit/821360a6) — Applied the ATCN emblem and cinematic background consistently across site pages.

## Versioning policy

- **1.0, 1.1, 1.2…**: incremental public website and feature milestones.
- **2.0, 3.0…**: major project milestones or substantial architecture/release changes.
- Every future release must add its user-visible changes here and in the website changelog page.
- The version number describes the published project milestone; it does not imply that the multiplayer server or client is live unless explicitly stated.
