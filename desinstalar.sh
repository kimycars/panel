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
# Linux: se quita lo que el instalador tocó fuera de la carpeta (regla udev y puerto del cortafuegos).
if [ "$(uname)" = Linux ]; then
  SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO=sudo
  if [ -f /etc/udev/rules.d/70-panel-uinput.rules ] || [ -f /etc/udev/rules.d/80-panel-uinput.rules ]; then
    $SUDO rm -f /etc/udev/rules.d/70-panel-uinput.rules /etc/udev/rules.d/80-panel-uinput.rules </dev/tty || true
    $SUDO udevadm control --reload-rules 2>/dev/null || true
  fi
  if command -v ufw >/dev/null 2>&1 && $SUDO ufw status 2>/dev/null </dev/tty | grep -q 8787; then
    for red in 192.168.0.0/16 10.0.0.0/8 172.16.0.0/12; do $SUDO ufw delete allow from $red to any port 8787 proto tcp >/dev/null </dev/tty || true; done
  elif command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state >/dev/null 2>&1; then
    for red in 192.168.0.0/16 10.0.0.0/8 172.16.0.0/12; do
      $SUDO firewall-cmd --permanent --remove-rich-rule="rule family=ipv4 source address=$red port port=8787 protocol=tcp accept" >/dev/null </dev/tty 2>&1 || true
    done
    $SUDO firewall-cmd --permanent --remove-port=8787/tcp >/dev/null </dev/tty 2>&1 || true
    $SUDO firewall-cmd --reload >/dev/null </dev/tty || true
  fi
  # Las versiones anteriores al 30-12-2026 añadían al usuario al grupo input. No se quita solo, porque puede que ya
  # estuviera antes por otro motivo.
  if id -nG | tr ' ' '\n' | grep -qx input; then
    echo "Si el panel te añadió al grupo input y no lo usas para otra cosa: sudo gpasswd -d $(id -un) input"
    echo "If the panel added you to the input group and you don't need it: sudo gpasswd -d $(id -un) input"
  fi
fi
rm -rf "$DIR"
echo "Panel desinstalado. / Panel uninstalled."
