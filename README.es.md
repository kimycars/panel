# Panel

[English](README.md) · Español

Convierte un iPad, una tablet o un móvil viejo en un panel de mando para tu PC. Enseña las sesiones de tus agentes de IA (Claude Code, Codex u otro) y cuál te está esperando, lo que suena, el volumen, la CPU, la GPU, la RAM y el ping, una fila de atajos y una tarjeta grande que eliges tú: el tiempo que han trabajado tus agentes, una lista de tareas o un cronómetro. Trae doce diseños en tres estilos (Coches, Calma y Tech): eliges un estilo al empezar y pasas de un diseño a otro deslizando a los lados.

Todo corre en tu ordenador: un servidor pequeño de Node, sin dependencias, sirve una página que la tablet abre por la wifi de casa. Tus datos no salen de casa: la página solo descarga de internet las letras y los iconos.

Está hecho para cambiarlo. Abre la carpeta con Claude Code (o cualquier agente) y pídele un diseño nuevo, un atajo o un dato más. `CLAUDE.md` le explica al agente cómo está hecho.

## Qué necesitas

- Windows 10 u 11, o Linux. En Linux el instalador también instala lo que necesitan la música, el volumen y las teclas (`playerctl`, `pactl`, `xdotool`, `ydotool`) con el gestor de paquetes; pide la contraseña una vez. Mac: beta, sin probar; al instalar manda una vez un informe anónimo (modelo de Mac, versión de macOS, qué herramientas hay y qué órdenes del panel funcionan, nada personal) para poder terminar la versión de Mac. Lo que manda se ve con `node diagnostico-mac.js`; para no mandarlo, `PANEL_SIN_INFORME=1`.
- Medidor de la GPU: cualquier marca. NVIDIA da más detalle; en AMD e Intel enseña el uso y la memoria de vídeo.
- Node.js 18 o más nuevo.
- Una gráfica NVIDIA para el medidor de GPU (`nvidia-smi`). Sin ella, ese medidor sale sin datos.
- La temperatura de la CPU necesita LibreHardwareMonitor como administrador (`lhm-arranque.ps1` lo deja listo). Es opcional.

## Arrancar

1. Doble clic en `Instalar.cmd`. Lo copia a `%LOCALAPPDATA%\Panel`, descarga Node.js si no lo tienes, conecta Claude Code, lo deja arrancando con Windows y abre una página con un código QR. Para quitarlo, `Desinstalar.cmd` en esa carpeta. Sin instalar: `node server.js` escribe la dirección con el código de acceso.
2. En la tablet, en la misma wifi, escanea el QR o abre la dirección completa en el navegador. En un iPad o iPhone, en Safari: Compartir, Añadir a pantalla de inicio. En Android, mantén pulsado un atajo, toca Personalizar y elige Descargar la app y después Abrir en la app: muestra el panel a pantalla completa y deja la pantalla encendida (la app es `public/panel.apk`, hecha desde `android/` con `android/construir.sh`).
   En Linux: `curl -fsSL https://www.kimycars.com/panel/instalar.sh | sh`. Lo instala en `~/.local/share/panel`, descarga Node.js si hace falta y arranca al entrar en el escritorio. Para quitarlo: `sh ~/.local/share/panel/desinstalar.sh`.
3. La primera vez, Windows pregunta por el cortafuegos: permítelo en redes privadas.

El código vive en `token.txt`. No lo compartas: quien lo tenga puede pulsar tus atajos.

## Personalizar

La primera vez que abres el panel te pregunta el estilo, qué va en la tarjeta grande y qué agentes usas. También el idioma: español, inglés o automático (cada pantalla usa el de su navegador). Para cambiarlo después, mantén pulsado cualquier atajo y toca Personalizar. Se guarda en el PC, así que todas tus pantallas se ven igual.

## Agentes

El instalador conecta Claude Code y, si lo tienes instalado, Codex. Al desinstalar lo deshace. También se conectan o desconectan desde Personalizar.

- **Claude Code**: hooks en `~/.claude/settings.json` que llaman a `hook.js` (`UserPromptSubmit` y `PostToolUse` con `working`, `Notification` con `waiting`, `Stop` con `done` y `SessionEnd` con `end`).
- **Codex**: los mismos en `~/.codex/hooks.json`, con `PermissionRequest` como espera. Codex no ejecuta un hook nuevo hasta que lo apruebas: abre Codex y apruébalos en `/hooks`.
- **Otro agente**: si tu agente puede lanzar un comando en cada evento, haz que llame a `node hook.js <working|waiting|done|end> <nombre>` y le pase por stdin un JSON con al menos `session_id` (y, si quieres, `cwd` y `prompt`). Con eso sale en el panel y cuenta en el tiempo.

El tiempo suma lo que trabaja cada sesión, en la terminal o en la app de escritorio. Las sesiones en paralelo suman cada una el suyo.

## Atajos

Mantén pulsado cualquier atajo para editarlos: nombre, icono (cualquier nombre de phosphoricons.com), qué abre (una web, una carpeta o un programa) o qué teclas pulsa. Los comandos con argumentos solo se escriben a mano en `config.json`, para que nadie pueda añadirlos desde la tablet.

`config.json` es tuyo y git no lo sigue. Se crea a partir de `config.ejemplo.json` la primera vez.

## Créditos

- Trazados de circuitos: [julesr0y/f1-circuits-svg](https://github.com/julesr0y/f1-circuits-svg), CC BY 4.0, © Jules Roy, datos de OpenStreetMap.
- Iconos: [Phosphor Icons](https://phosphoricons.com), MIT.
- Las imágenes de fondo y de los coches están generadas con Gemini.

## Licencia

MIT. Ver [LICENSE](LICENSE).
