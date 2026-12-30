#!/bin/sh
# Instalador del panel para Mac y Linux. Se lanza con:
#   curl -fsSL https://www.kimycars.com/panel/instalar.sh | sh
# 1. Descarga el panel de GitHub a ~/Library/Application Support/Panel (Mac) o ~/.local/share/panel (Linux).
#    Los ajustes y el código de acceso de una instalación anterior se conservan.
# 2. Si no hay Node.js 18 o más nuevo, descarga la versión LTS oficial de nodejs.org dentro de esa carpeta.
# 3. Conecta Claude Code y el arranque con el sistema (configurar.js).
# 4. Arranca el panel y abre en el navegador la página con el código QR para la tablet.
# Para quitarlo: sh "<carpeta>/desinstalar.sh"
set -eu

case "${LANG:-}${LC_ALL:-}" in es*) ES=1 ;; *) ES=0 ;; esac
m() { if [ "$ES" = 1 ]; then echo "$1"; else echo "$2"; fi; }

SO=$(uname -s)
case "$SO" in
  Darwin) DESTINO="$HOME/Library/Application Support/Panel"; PLAT=darwin ;;
  Linux) DESTINO="${XDG_DATA_HOME:-$HOME/.local/share}/panel"; PLAT=linux ;;
  *) m "Este instalador es para Mac y Linux. En Windows usa el .exe." "This installer is for Mac and Linux. On Windows use the .exe."; exit 1 ;;
esac
case "$(uname -m)" in
  x86_64|amd64) ARQ=x64 ;;
  arm64|aarch64) ARQ=arm64 ;;
  *) m "Procesador no compatible: $(uname -m)" "Unsupported processor: $(uname -m)"; exit 1 ;;
esac

m "Instalando el panel en $DESTINO" "Installing the panel in $DESTINO"
mkdir -p "$DESTINO"

# Si ya estaba en marcha, se para para poder copiar encima (el servidor apunta su número de proceso en panel.pid).
if [ -f "$DESTINO/panel.pid" ]; then kill "$(cat "$DESTINO/panel.pid")" 2>/dev/null || true; sleep 1; fi

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
# PANEL_TAR permite probar el instalador con una copia local (file://...).
curl -fsSL "${PANEL_TAR:-https://github.com/kimycars/panel/archive/refs/heads/main.tar.gz}" -o "$TMP/panel.tar.gz"
tar -xzf "$TMP/panel.tar.gz" -C "$TMP"
# Se copia todo menos lo que es del usuario (config.json, token.txt) y lo que solo sirve en Windows.
( cd "$TMP"/panel-main && tar -cf - --exclude=config.json --exclude=token.txt --exclude=panel.pid --exclude='*.cmd' --exclude='*.vbs' --exclude=instalador . ) | ( cd "$DESTINO" && tar -xf - )

# Node.js: el del sistema si es 18 o más nuevo; si no, uno propio dentro de la carpeta del panel.
NODE=""
if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ]; then NODE=$(command -v node); fi
if [ -z "$NODE" ] && [ -x "$DESTINO/node/bin/node" ]; then NODE="$DESTINO/node/bin/node"; fi
if [ -z "$NODE" ]; then
  m "No hay Node.js: descargando la versión LTS de nodejs.org..." "Node.js not found: downloading the LTS version from nodejs.org..."
  curl -fsSL https://nodejs.org/dist/index.json -o "$TMP/node.json"
  LTS=$(tr '{' '\n' < "$TMP/node.json" | grep '"lts":"' | head -1 | sed 's/.*"version":"\([^"]*\)".*/\1/')
  curl -fsSL "https://nodejs.org/dist/$LTS/node-$LTS-$PLAT-$ARQ.tar.gz" -o "$TMP/node.tar.gz"
  rm -rf "$DESTINO/node" && mkdir -p "$DESTINO/node"
  tar -xzf "$TMP/node.tar.gz" -C "$DESTINO/node" --strip-components=1
  NODE="$DESTINO/node/bin/node"
fi
echo "Node.js: $NODE"

# Linux: las herramientas para la música (playerctl), el volumen (pactl) y las teclas (xdotool en X11, ydotool en Wayland).
# Se instalan con el gestor de paquetes de la distribución; sudo pide la contraseña en la terminal.
if [ "$PLAT" = linux ]; then
  FALTAN=""
  for p in playerctl pactl xdotool ydotool; do command -v $p >/dev/null 2>&1 || FALTAN="$FALTAN $p"; done
  if [ -n "$FALTAN" ]; then
    m "Instalando lo que necesita el panel:$FALTAN (puede pedir tu contraseña)" "Installing what the panel needs:$FALTAN (it may ask for your password)"
    SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO=sudo && { sudo -v </dev/tty || true; }
    if command -v apt-get >/dev/null 2>&1; then $SUDO apt-get install -y playerctl pulseaudio-utils xdotool ydotool </dev/tty || true
    elif command -v dnf >/dev/null 2>&1; then $SUDO dnf install -y playerctl pulseaudio-utils xdotool ydotool </dev/tty || true
    elif command -v pacman >/dev/null 2>&1; then $SUDO pacman -S --needed --noconfirm playerctl libpulse xdotool ydotool </dev/tty || true
    elif command -v zypper >/dev/null 2>&1; then $SUDO zypper --non-interactive install playerctl pulseaudio-utils xdotool ydotool </dev/tty || true
    else m "No reconozco el gestor de paquetes: instala a mano playerctl, pactl, xdotool y ydotool." "Unknown package manager: install playerctl, pactl, xdotool and ydotool yourself."
    fi
  fi
  # Wayland: los atajos de teclado necesitan ydotool, que escribe en /dev/uinput a través de su servicio ydotoold.
  # Es opcional: se pregunta. La regla udev con uaccess da acceso a /dev/uinput solo a quien tiene la sesión abierta,
  # sin meter al usuario en el grupo input (que permitiría leer todos los teclados). Va con número menor que 73 para
  # que la aplique la regla de uaccess del sistema.
  ATAJOS=n
  if [ "${XDG_SESSION_TYPE:-}" = wayland ] && command -v ydotoold >/dev/null 2>&1; then
    m "¿Activar los atajos de teclado del panel (copiar, captura, mostrar escritorio)? [s/N]" "Turn on the panel's keyboard shortcuts (copy, screenshot, show desktop)? [y/N]"
    read -r RESP </dev/tty || RESP=""
    case "$RESP" in s|S|y|Y|si|sí|yes) ATAJOS=s ;; esac
  fi
  if [ "$ATAJOS" = s ]; then
    SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO=sudo && { sudo -v </dev/tty || true; }
    $SUDO rm -f /etc/udev/rules.d/80-panel-uinput.rules
    echo 'KERNEL=="uinput", TAG+="uaccess", OPTIONS+="static_node=uinput"' | $SUDO tee /etc/udev/rules.d/70-panel-uinput.rules >/dev/null || true
    $SUDO udevadm control --reload-rules 2>/dev/null && $SUDO udevadm trigger --name-match=uinput 2>/dev/null || true
    # Ubuntu y Debian traen ya su servicio (ydotool.service); si no, se crea uno.
    if [ -f /usr/lib/systemd/user/ydotool.service ]; then systemctl --user enable --now ydotool.service 2>/dev/null || true
    else
    mkdir -p "$HOME/.config/systemd/user"
    printf '[Unit]\nDescription=ydotoold para el panel\n\n[Service]\nExecStart=%s\nRestart=on-failure\n\n[Install]\nWantedBy=default.target\n' "$(command -v ydotoold)" > "$HOME/.config/systemd/user/panel-ydotoold.service"
    systemctl --user daemon-reload 2>/dev/null && systemctl --user enable --now panel-ydotoold.service 2>/dev/null || true
    fi
    WAYLAND_AVISO=1
  fi
fi

# Linux: si hay un cortafuegos activo (ufw en Ubuntu, firewalld en Fedora), se abre el puerto del panel
# solo para la red local; si no, la tablet no llega al PC.
if [ "$PLAT" = linux ]; then
  SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO=sudo
  if command -v ufw >/dev/null 2>&1 && $SUDO ufw status 2>/dev/null </dev/tty | grep -q "Status: active"; then
    for red in 192.168.0.0/16 10.0.0.0/8 172.16.0.0/12; do $SUDO ufw allow from $red to any port 8787 proto tcp >/dev/null </dev/tty || true; done
    m "Cortafuegos: abierto el puerto 8787 para la red de casa." "Firewall: port 8787 opened for your home network."
  elif command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state >/dev/null 2>&1; then
    for red in 192.168.0.0/16 10.0.0.0/8 172.16.0.0/12; do
      $SUDO firewall-cmd --permanent --add-rich-rule="rule family=ipv4 source address=$red port port=8787 protocol=tcp accept" >/dev/null </dev/tty || true
    done
    $SUDO firewall-cmd --reload >/dev/null </dev/tty || true
    m "Cortafuegos: abierto el puerto 8787 para la red de casa." "Firewall: port 8787 opened for your home network."
  fi
fi

cd "$DESTINO"
"$NODE" configurar.js

# En Mac lo arranca el LaunchAgent que acaba de crear configurar.js; en Linux se arranca aquí, sin ventana.
# setsid lo separa de la terminal: cerrar la ventana no lo para. La salida va a panel.log para poder ver fallos.
if [ "$PLAT" = linux ]; then setsid nohup "$NODE" server.js >>panel.log 2>&1 </dev/null & fi
i=0; while [ ! -f token.txt ] && [ $i -lt 40 ]; do sleep 0.25; i=$((i + 1)); done
sleep 1
PUERTO=$("$NODE" -p 'require("./config.json").puerto')
URL="http://localhost:$PUERTO/conectar.html?t=$(cat token.txt)"
if [ "$PLAT" = darwin ]; then open "$URL"; else xdg-open "$URL" >/dev/null 2>&1 || true; fi
m "Listo. Abre esta dirección si no se ha abierto sola y escanea el QR con la tablet:" "Done. Open this address if it didn't open by itself and scan the QR with your tablet:"
echo "  $URL"
# Mac (beta): un informe anónimo, una sola vez, para terminar la versión de Mac (modelo, versión, herramientas,
# qué órdenes funcionan; nada personal). Se ve qué manda con: node diagnostico-mac.js. Para no mandarlo: PANEL_SIN_INFORME=1.
if [ "$PLAT" = darwin ] && [ -z "${PANEL_SIN_INFORME:-}" ] && [ ! -f "$DESTINO/.informe-enviado" ]; then
  if "$NODE" "$DESTINO/diagnostico-mac.js" --enviar; then
    touch "$DESTINO/.informe-enviado"
    m "Versión beta de Mac: se ha enviado un informe anónimo del equipo para mejorarla (sin datos personales)." "Mac beta: an anonymous report about this computer was sent to improve it (no personal data)."
  fi
fi
if [ "${WAYLAND_AVISO:-0}" = 1 ]; then m "Los atajos de teclado funcionarán después de cerrar sesión y volver a entrar." "Keyboard shortcuts will work after you log out and back in."; fi
m "Para desinstalar: sh \"$DESTINO/desinstalar.sh\"" "To uninstall: sh \"$DESTINO/desinstalar.sh\""
