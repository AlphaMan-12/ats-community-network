# ACN ATS dedicated server deployment kit

This folder contains a cautious Linux service wrapper for the official SCS ATS Dedicated Server (Steam tool App ID 2239530).

## Included
- `run-server.sh`: validates the two game-generated package files, then starts the SCS launch wrapper/binary.
- `acn-ats.service`: systemd service template with restart-on-failure behaviour.
- `install-service.sh`: creates a restricted `acn` service account and installs the service.

## Before using
1. Obtain the official ATS Dedicated Server with Steam or SteamCMD.
2. Run it once so it creates `server_config.sii`.
3. Export `server_packages.sii` and `server_packages.dat` from a running ATS game with the map loaded, using the console command `export_server_packages`.
4. Place the dedicated server files and both exported package files under `/opt/acn-ats-server`.
5. Edit `server_config.sii` privately. Configure a persistent server logon token generated for game App ID 270880, not the dedicated tool ID. Never commit the token.
6. Check and open the physical connection and query ports over TCP and UDP in the host firewall/network. SCS default examples are 27015 and 27016; follow the values in your generated config.
7. Review the service file paths and user permissions, then run `sudo scripts/install-service.sh` from this directory and `sudo systemctl enable --now acn-ats`.

The official SCS guide documents the required exported files, Linux Steam client library requirements, NAT behaviour, ports and configuration. See https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server

## Important limits
SCS documents a maximum of 8 players for the official Convoy dedicated server. This kit does not bypass that limit. A systemd restart policy improves recovery but is not a 24/7 uptime guarantee; the host, power, network and provider policy must support continuous operation.
