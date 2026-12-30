# ATS Multiplayer Server Workstream

**Target capacity: 128 players.** ATS Convoy has supported larger sessions since game version 1.50, but every client that needs to discover/join the session must enable the larger convoy size. Large sessions remain experimental and should be load-tested.

## Required 128-player configuration

The 128-player setup requires matching values on the dedicated server and on every driver's ATS client.

### Dedicated server

1. Stop the ATS Dedicated Server process completely.
2. In the server's active home folder, open `config_ds.cfg` and set:
   ```cfg
   uset g_max_convoy_size "128"
   ```
   Add the line if it does not exist.
3. Open the active `server_config.sii` and set:
   ```sii
   max_players: 128
   ```
4. Save both files and restart the dedicated server.
5. Check the server console at startup. It should report a maximum of 128 players. If it still reports 8, the server is reading a different configuration location or the installed build is not accepting the value; do not assume the change applied.

The templates `server/server_config.template.sii` and `server/config_ds.template.cfg` provide the matching 128-player server settings. It is a reference only; do not overwrite the live server config blindly. Preserve its generated structure, lobby details, ports, token and moderator entries.

### Every driver (including the admin)

Close ATS before editing:
- File: `Documents\American Truck Simulator\config.cfg`
- Setting:
  ```cfg
  uset g_max_convoy_size "128"
  ```

The ATCN Windows driver client currently changes this player-side `config.cfg` setting only. It does **not** change the dedicated server's `config_ds.cfg` or `server_config.sii`; those are host-side settings and will be managed by the separate admin application/host agent.

## Confirming the live capacity

After restarting, read the dedicated server startup log/console line:
`[MP] Maximum number of players: 128`

A lobby displaying 8 means the live server configuration has not yet taken effect. Check that the process was stopped before editing, verify the exact active files, and restart. Also confirm every driver has changed their own client config to 128, otherwise larger sessions may not appear in their Convoy browser.

## Important compatibility note

SCS forum instructions state that since ATS/ETS2 version 1.50 the game can discover Convoy sessions up to 128 when the client setting is raised. Larger player counts are experimental; they can increase desynchronization, CPU and network load. Test with a small group first, then increase attendance in stages. Never claim 128 simultaneous players are proven until a real 128-slot session has been verified.

## Dedicated server basics

- SCS Dedicated Server Steam app ID: **2239530**.
- Keep the server process running while the session is available.
- Keep the Steam server logon token, lobby password and private moderator details out of GitHub.
- Standard example ports are 27015/27016; verify the actual generated server config and Windows Firewall/router rules.
- The exported `server_packages.sii` and matching `server_packages.dat` must be placed together in the server's active home folder.

Official references:
- [SCS Dedicated Server documentation](https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server)
- [SCS forum: instructions to discover 128-player servers](https://forum.scssoft.com/viewtopic.php?p=1940611)

## Admin application and host operations

The admin application is a separate Windows program, not the public driver client. It must require Firebase sign-in and a server-verified `admin: true` custom claim before showing or executing admin controls. The host agent runs on the PC hosting the dedicated server and performs only explicitly authorized local operations. No Steam token, server password, Discord webhook, or privileged credential may be stored in this public repository or browser code.

The website Admin Control Center and the private admin Windows application will use the same authenticated operations backend. Until the host agent is installed and connected, chat, console and server actions must remain visibly disconnected rather than simulated.

## Security

Never commit Steam tokens, server passwords, Firebase service-account keys, Discord webhooks, or other secrets. Keep private operational configuration on the host machine or in server-side secret storage.
