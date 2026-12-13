#!/usr/bin/env bash
set -euo pipefail
ROOT="${ACN_SERVER_ROOT:-$HOME/acn-ats-server}"
BIN="$ROOT/bin/linux_x64/server"
LAUNCH="$ROOT/bin/linux_x64/server_launch.sh"
for f in "$ROOT/server_packages.sii" "$ROOT/server_packages.dat"; do
  if [[ ! -s "$f" ]]; then echo "Missing required file: $f" >&2; exit 20; fi
done
if [[ -x "$LAUNCH" ]]; then exec "$LAUNCH" -homedir "$ROOT"
elif [[ -x "$BIN" ]]; then exec "$BIN" -homedir "$ROOT"
else echo "ATS dedicated server executable not found under $ROOT/bin/linux_x64" >&2; exit 21
fi
