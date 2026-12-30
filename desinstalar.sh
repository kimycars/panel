#!/bin/sh
# Quita el panel de Mac o Linux: para el servidor, quita los hooks y el arranque con el sistema, y borra la carpeta.
set -eu
DIR=$(cd "$(dirname "$0")" && pwd)
NODE=node
[ -x "$DIR/node/bin/node" ] && NODE="$DIR/node/bin/node"
"$NODE" "$DIR/configurar.js" --quitar
[ -f "$DIR/panel.pid" ] && kill "$(cat "$DIR/panel.pid")" 2>/dev/null || true
systemctl --user disable --now panel-ydotoold.service 2>/dev/null || true
rm -f "$HOME/.config/systemd/user/panel-ydotoold.service"
rm -rf "$DIR"
echo "Panel desinstalado. / Panel uninstalled."
