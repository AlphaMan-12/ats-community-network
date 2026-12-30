# ATCN 128-Player ATS Convoy Setup

**Target:** 128 simultaneous drivers  
**Mode:** Experimental native ATS Convoy / Dedicated Server  
**Current live status:** Not yet verified. The repository templates and ATCN client are configured for the 128-player target, but the running server must still be changed and tested.

ATS Convoy defaults to 8. Larger sessions require matching settings on the dedicated server and on every driver's own ATS installation. Drivers who leave their local setting at 8 may not see or join the larger session. Larger sessions are experimental; do not promise stable 128-player performance until a full load test has passed.

## 1. Configure the dedicated server (host PC)

1. Shut down ATS Dedicated Server completely.
2. Open the active dedicated-server home folder. Find **config_ds.cfg** and change or add:
   ```cfg
   uset g_max_convoy_size "128"
   ```
3. In the same active server folder, open **server_config.sii**. Change the existing `max_players` value to:
   ```sii
   max_players: 128
   ```
4. Save both files. Preserve all other generated settings, ports, package references, moderator entries and private server token.
5. Start the dedicated server again.

ATCN's reference templates are [server_config.template.sii](../server/server_config.template.sii) and [config_ds.template.cfg](../server/config_ds.template.cfg). It is a reference, not a file to blindly overwrite the live config with.

**Important:** the active file locations depend on how the dedicated server was installed/launched. Edit the files belonging to the actual server instance, not a separate ATS player profile. If the console still reports 8, stop and verify which files the running process reads before trying again.

## 2. Configure every driver

This includes the server owner/admin. Close ATS first.

1. Press **Windows + R**.
2. Enter:
   ```
   %USERPROFILE%\\Documents\\American Truck Simulator
   ```
   If Documents is redirected to OneDrive, use the corresponding OneDrive Documents folder.
3. Open **config.cfg** in Notepad.
4. Find `uset g_max_convoy_size` and set it to:
   ```cfg
   uset g_max_convoy_size "128"
   ```
5. Save the file and start ATS.

The ATCN Windows Client can make this player-side change and create a backup. It does not change the dedicated server's files.

## 3. Verify before inviting the community

- Confirm the server startup console reports **Maximum number of players: 128**.
- Confirm the Convoy browser shows the ATCN session with 128 slots.
- Join from a second PC/account whose client config is also set to 128.
- Test progressively: 2, 4, 8, 16, 32, 64, then larger groups.
- Monitor CPU, memory, upload bandwidth, latency, disconnects and desynchronization at each stage.
- Do not advertise 128 concurrent drivers as proven until the full target has been reached and held in a repeatable test.

If the server still shows 8, do not change random settings or overwrite files. Re-check the exact active `config_ds.cfg` and `server_config.sii`, confirm the server was fully stopped before editing, and restart it.

## 4. Capacity and stability notes

A 128-slot configuration is not a guarantee that one PC or internet connection can reliably host 128 drivers. The host needs sufficient CPU headroom, memory, upload capacity and a stable public network path. Traffic/AI settings may need to be reduced during large events. Test the server from outside the host's local network.

SCS's public dedicated-server documentation has historically described the standard 8-player configuration. Community hosting guides describe the larger 128-player configuration as an experimental setting that also requires every client to opt in. Treat it as experimental and validate against the exact ATS/server build in use.

## References

- [SCS Dedicated Server documentation](https://modding.scssoft.com/wiki/Documentation/Tools/Dedicated_Server)
- [SCS forum discussion on larger Convoy sessions](https://forum.scssoft.com/viewtopic.php?p=1940611)
- [NodePlay: configure ATS for up to 128 players](https://nodeplay.net/en-US/support/article/how-to-increase-the-number-of-players-on-a-american-truck-simulator-server-and-make-it-visible)
- [Loafhosts: more than 8 ATS Convoy players](https://loafhosts.com/guides/ats-convoy-more-than-8-players/)

## Security

Never commit the Steam server logon token, server password, Firebase credentials, Discord webhook or private moderator data to GitHub. Keep live server configuration and secrets on the host PC.
