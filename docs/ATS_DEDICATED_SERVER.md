# ATS Multiplayer Server Workstream

**Status: NOT DEPLOYED.** The ATCN website and the ATS dedicated server are separate services.

## Confirmed SCS Convoy architecture

SCS provides a free American Truck Simulator Dedicated Server tool (Steam app ID **2239530**). It runs separately from the game client and, unlike a player-hosted convoy, a dedicated session can remain running with zero players online. SCS's official documentation currently specifies **max_players: 8**. ATCN must not advertise 128 slots on the standard dedicated server.

Official references:
- SCS dedicated-server documentation: https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server
- SCS announcement explaining persistent dedicated sessions: https://blog.scssoft.com/2022/12/convoy-dedicated-servers-support.html

## How drivers join

1. Launch ATS and open **Convoys**.
2. Search for the ATCN lobby name, or use the dedicated server's search ID.
3. Confirm the required ATS version and server package compatibility.
4. Join using the published password policy, if one is configured.

A Steam game-server logon token can provide a persistent server ID. Never publish that token in this repository or in website JavaScript.

## ATCN 128-player configuration target

The community-reported larger-Convoy setup requires matching values on the host and every driver:

- ATS client: Documents/American Truck Simulator/config.cfg → uset g_max_convoy_size "128".
- Dedicated server: config_ds.cfg → uset g_max_convoy_size "128" where supported by the installed server build.
- Session: server_config.sii → max_players: 128 where accepted by the installed server build.
- Every joining driver must use the same client-side setting and a compatible ATS version.

ATCN Client Preview is being built to back up and set the local client value automatically. The setting alone does not prove that the server build accepts 128. The server must start, expose the intended capacity and pass a real multi-client test. If the installed build rejects the setting, we will record that result rather than claim 128 is live.

## Requirements before the first public session

1. Install the ATS Dedicated Server (Steam app ID 2239530) using Steam or SteamCMD.
2. Run it once to generate its configuration.
3. In ATS, enable the game console and run `export_server_packages`; copy the generated `server_packages.sii` and `server_packages.dat` to the server's home directory.
4. Configure lobby name, description, ports, password policy and trusted moderator Steam IDs.
5. Set up a persistent Steam game-server token privately.
6. Test direct search and public session discovery from a network outside the host.
7. Add process supervision, restart-on-crash, log rotation, backups and patch/update checks.
8. Connect a separate health monitor to the website's status display only after it can reliably verify the real server.

SCS documentation notes that the server requires the exported package files, and that public listing requires a public IP or port forwarding. Direct search can work behind NAT, but it does not eliminate the need for a reachable host.

## 24/7 availability

A dedicated server stays available only while its host machine and network remain online. A GitHub Pages website cannot run the game process. Free cloud services commonly sleep, impose resource limits, or prohibit persistent game-server workloads; do not assume a free tier can guarantee 24/7 uptime. The hosting provider must explicitly allow game servers and provide stable inbound networking.

## Capacity roadmap

- Phase 1: private technical test with a small group.
- Phase 2: private test of the 128-player configuration, beginning with a small number of clients.
- Phase 3: measure CPU, memory, network quality and stability.
- Phase 4: scale up in controlled groups, measure desync, server load and network quality, and publish only the highest capacity that passes repeatable tests. Do not modify ATS game binaries.

## Security

Keep Steam tokens, server passwords, admin credentials and any private keys out of GitHub and all public frontend files. Use environment variables or a private host-side configuration file.


## Free-hosting assessment (December 2026)

The website and the game server have different hosting needs. GitHub Pages is suitable for the static website, but it cannot run the ATS server process.

| Provider / route | What the free offer provides | Suitability for an always-on ATS dedicated server |
|---|---|---|
| Google Cloud Compute Engine | One eligible non-preemptible e2-micro VM in selected US regions, 30 GB standard disk and 1 GB monthly outbound transfer under the Free Tier | Technically a general-purpose VM, but the tiny shared VM, US-only free regions and very small outbound allowance make it an unproven and likely poor fit for an ATS session. Billing account and eligibility conditions apply. |
| Render free web service | Free web services for testing, with 750 workspace instance-hours monthly | Not suitable: free web services sleep after 15 minutes without inbound traffic, have no persistent disk, and are not a general-purpose UDP game-server VM. |
| AWS Free Tier | Time-limited free credits/benefits for eligible new accounts | Not a permanent zero-cost hosting plan; do not use as the long-term 24/7 promise. |
| Existing Windows/Linux PC | No cloud compute bill if the machine is already owned | Practical fallback for a test server, but it is online only while the PC, power and internet connection stay available; public access may require router port forwarding. |

Official provider limits can change. Recheck the linked terms before creating a cloud resource:
- Google Cloud Free Tier: https://docs.cloud.google.com/free/docs/free-cloud-features
- Render free service limitations: https://render.com/docs/free
- AWS EC2 Free Tier: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-free-tier-usage.html

**Decision:** Do not deploy the ATS server to Render's free web-service tier. Keep GitHub Pages for the website. Treat Google Cloud's e2-micro as a possible lab experiment only, not a confirmed production host. No provider has been verified as offering a permanently free, adequately sized, publicly reachable ATS dedicated server with guaranteed 24/7 uptime. The server remains **NOT DEPLOYED** until an actual host passes the external-join test.
