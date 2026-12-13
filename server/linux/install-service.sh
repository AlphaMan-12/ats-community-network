#!/usr/bin/env bash
# Run on a supported Ubuntu/Debian host after placing the ATS dedicated-server
# files and exported server_packages.* into /opt/acn-ats-server.
set -euo pipefail
ROOT=/opt/acn-ats-server
if [[ $EUID -ne 0 ]]; then echo "Run with sudo." >&2; exit 1; fi
id acn >/dev/null 2>&1 || useradd --system --create-home --home-dir /home/acn --shell /usr/sbin/nologin acn
install -d -o acn -g acn "$ROOT/scripts"
install -m 0755 "$(dirname "$0")/run-server.sh" "$ROOT/scripts/run-server.sh"
chown -R acn:acn "$ROOT"
install -m 0644 "$(dirname "$0")/acn-ats.service" /etc/systemd/system/acn-ats.service
systemctl daemon-reload
echo "Installed service template. Review /opt/acn-ats-server/server_config.sii, add a private Steam token, then enable with:"
echo "  sudo systemctl enable --now acn-ats"
