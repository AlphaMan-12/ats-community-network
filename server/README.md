# ATS Multiplayer Server Workstream

**Status: NOT DEPLOYED.** The ACN website and the ATS dedicated server are separate services.

## Confirmed SCS Convoy architecture

SCS provides a free American Truck Simulator Dedicated Server tool (Steam app ID **2239530**). It runs separately from the game client and, unlike a player-hosted convoy, a dedicated session can remain running with zero players online. SCS's official documentation currently specifies **max_players: 8**. ACN must not advertise 128 slots on the standard dedicated server.

Official references:
- SCS dedicated-server documentation: https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server
- SCS announcement explaining persistent dedicated sessions: https://blog.scssoft.com/2022/12/convoy-dedicated-servers-support.html

## How drivers join

1. Launch ATS and open **Convoys**.
2. Search for the ACN lobby name, or use the dedicated server's search ID.
3. Confirm the required ATS version and server package compatibility.
4. Join using the published password policy, if one is configured.

A Steam game-server logon token can provide a persistent server ID. Never publish that token in this repository or in website JavaScript.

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
- Phase 2: public test at the officially documented 8-player limit.
- Phase 3: measure CPU, memory, network quality and stability.
- Phase 4: investigate any legitimate, supported route to higher capacity. Do not modify clients or server binaries to bypass SCS limits, and do not promise 128 players unless a compatible server implementation is proven in repeatable tests.

## Security

Keep Steam tokens, server passwords, admin credentials and any private keys out of GitHub and all public frontend files. Use environment variables or a private host-side configuration file.
