# ATS Multiplayer Server Workstream

**Status: NOT DEPLOYED.** The ATCN website and the ATS dedicated server are separate services. The target session size is 128 players, pending real server/client validation.

## Confirmed SCS Convoy architecture

SCS provides a free American Truck Simulator Dedicated Server tool (Steam app ID **2239530**). It runs separately from the game client and, unlike a player-hosted convoy, a dedicated session can remain running with zero players online. SCS's published dedicated-server example shows `max_players: 8`, but community guides document an experimental larger-Convoy setup using matching server and client configuration. ATCN targets 128 players; this is not an SCS-supported guarantee and must be validated against the installed ATS version.

Official references:
- SCS dedicated-server documentation: https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server
- SCS announcement explaining persistent dedicated sessions: https://blog.scssoft.com/2022/12/convoy-dedicated-servers-support.html

## ATCN configuration template

A conservative SCS-format starting template is available at `server/server_config.template.sii`. After the dedicated server has been installed and launched once, stop it and compare its generated `server_config.sii` with this template. Preserve the generated file's structure and use the template only as a reference when setting the lobby name and default options. The template uses the documented 8-player limit, default example ports 27015/27016, no password, no Steam logon token, and no moderators. Set a password and private Steam token on the host before any public session; never commit those values to GitHub.

The exported `server_packages.sii` and matching `server_packages.dat` must be placed together in the server's active home folder. With the default Windows home path, this is normally `Documents\American Truck Simulator\`. The files pasted into chat have not been byte-validated or installed on the host.

## How drivers join

1. Launch ATS and open **Convoys**.
2. Search for the ATCN lobby name, or use the dedicated server's search ID.
3. Confirm the required ATS version and server package compatibility.
4. Join using the published password policy, if one is configured.

A Steam game-server logon token can provide a persistent server ID. Never publish that token in this repository or in website JavaScript.

## Player capacity

SCS's published dedicated-server configuration documents a maximum of 8 players. ATCN's initial configuration therefore uses 8. Do not set or advertise 128 players on the standard dedicated server based on an unverified client-side configuration tweak. Any future larger-capacity experiment must be separately validated against the installed server build and real clients before being described as supported.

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
- Phase 2: private test of the 128-player target, starting with a small number of clients.
- Phase 3: measure CPU, memory, network quality and stability.
- Phase 4: scale up in controlled groups and publish only the highest capacity that passes repeatable tests. Do not modify ATS game binaries.

## Security

Keep Steam tokens, server passwords, admin credentials and any private keys out of GitHub and all public frontend files. Use environment variables or a private host-side configuration file.
