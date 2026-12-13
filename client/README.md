# ATCN Client Preview

A Windows x64 configuration utility for American Truck Simulator.

## What it does

- Locates or lets you select the ATS Documents config.cfg.
- Changes g_max_convoy_size to 128.
- Creates a timestamped backup before changing the file.
- Restores the newest ATCN backup.
- Launches ATS through Steam.

## Build

Requires .NET 8 SDK on Windows:

    dotnet publish ATCN.Client.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o publish

## Important

This is an ATCN configuration launcher, not a replacement multiplayer networking engine. Each participant must configure their own ATS client, and the server must be configured to match. The 128-player route is experimental and is not an SCS-supported guarantee. Test with a small group before public events.

The application does not modify ATS game binaries, install drivers, collect telemetry, or require administrator privileges.