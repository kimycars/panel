# Panel: guía para agentes

Panel de mando para una tablet que se conecta al PC por la wifi. Lee esto antes de cambiar nada. Los textos de la interfaz van en español.

**Regla: todo arreglo se hace en los tres sistemas (Windows, Linux y Mac).** Si un fallo aparece en uno, se revisa y se arregla también en los otros dos (`agent.ps1` para Windows, `agent-unix.js` para Linux y Mac) en el mismo cambio. Kimy lo pidió el 30-12-2026, después de arreglar solo Windows un fallo que un probador había visto en Linux.

## Piezas

- `server.js`: servidor HTTP de Node sin dependencias. Sirve `public/` y la API (`/api/estado` cada 1,5 s, `/api/accion`, `/api/atajos`, audio, avisos). Todo pide el código de `token.txt`.
- `agent.ps1` + `audio.cs`: proceso de PowerShell que el servidor mantiene abierto en Windows. Lee lo que suena y el volumen, y pulsa teclas.
- `agent-unix.js`: lo mismo en Linux (y en Mac, sin probar), con el mismo protocolo `id|orden|argumento`. Usa playerctl, wpctl o pactl, y xdotool (X11) o ydotool/wtype (Wayland). Las órdenes deben dar la misma forma de respuesta que `agent.ps1`.
- GPU: nvidia-smi si existe; si no, `gpu-win.ps1` (contadores de Windows, cualquier marca), `/sys/class/drm` en Linux e `ioreg` en Mac.
- `instalar.sh` / `desinstalar.sh`: instalador de Linux y Mac (`curl -fsSL https://www.kimycars.com/panel/instalar.sh | sh`). `PANEL_TAR=file://...` prueba con una copia local. La web sirve una copia en `kimycars/web/panel/instalar.sh`: al cambiar `instalar.sh` hay que copiarlo allí y desplegar la web.
- `hook.js`: hook común de los agentes (Claude Code, Codex u otro; el agente va como segundo argumento). Guarda el estado de cada sesión en `~/.claude/panel-state/<id>.json`.
- Idioma: `public/idioma.js` (español e inglés). El panel está escrito en español y cada texto visible pasa por `tr('texto')`; su traducción va en el diccionario `EN`. El HTML fijo lo traduce `traducirPagina()` al cargar. Los textos con huecos usan llaves: `tr('Volumen de {x}', { x })`. Un texto nuevo sin entrada en `EN` sale en español en inglés: añádela siempre. Los mensajes del PC usan `idioma-pc.js`.
- Icono: `icono.py` dibuja la P con el medidor y escribe los PNG de la web y de Android (con icono adaptable en `mipmap-anydpi-v26`). Se cambia ahí, no en los PNG.
- App de Android: `android/` (una sola actividad con un WebView, sin Gradle ni dependencias). Se compila con `bash android/construir.sh`, que deja `public/panel.apk`. La dirección del panel le llega una vez por el enlace `panel://abrir?u=...` desde el botón «Abrir en la app» de Personalizar, o se pega a mano. La clave de firma va fuera del repositorio (`PANEL_KEYSTORE`); sin ella el script crea una local en `android/build/`. Si cambias la clave, Android no deja actualizar la app instalada.
- `configurar.js`: pone o quita los hooks de cada agente (`--agentes claude,codex`) y el arranque con Windows.
- Personalizar (`/api/panel`, en `config.json` bajo `panel`, `tareas` y `crono`): temática (`TEMAS` en disenos.js filtra `DISENOS`), tarjeta grande (`tiempo`, `tareas` o `crono`, la pinta `renderTarjeta` en index.html usando las mismas piezas: `marcador`, `reinicio`, `limites` y `semana`) y agentes. El navegador guarda una copia en `localStorage.panelPref` y recarga si el PC dice otra cosa, porque los fondos rotulan el agente y la tarjeta al montarse (`rotulo()` en disenos.js).
- `configurar.js`: conecta los hooks y el arranque con Windows (lo usa el instalador).
- El tiempo de Claude sale de `~/.claude/panel-state/actividad.log`, que escribe `hook.js`; `tiempo()` en `server.js` lo resume.
- `config.ejemplo.json`: atajos por defecto. `config.json` es del usuario: no lo subas a git ni lo pises.
- `public/index.html`: estructura, lógica y el diseño Salpicadero, que es la base.
- `public/disenos/disenos.js`: los otros cinco diseños y el cambio entre ellos.
- `public/disenos/disenos.css`: colores, letras y materiales de cada diseño, bajo `[data-d="..."]`.
- `versiones/`: scripts de Python que prepararon imágenes y trazados. No se ejecutan al arrancar.

## Cómo está hecho el panel

Es un solo panel con las mismas piezas en todos los diseños. Al deslizar, cada pieza viaja de su sitio en un diseño a su sitio en el otro mientras cambia de aspecto. Así que un diseño no es una página: es una lista de posiciones más un bloque de CSS.

- `DISENOS`: id, nombre y color de fondo de cada diseño.
- `PIEZAS`: el selector de cada pieza.
- `SITIOS`: dónde va cada pieza en un lienzo de 1180 × 820 que se escala a la pantalla: `[x, y, ancho, alto, tamaño de letra]`. Una pieza que no está en `SITIOS` no se enseña en ese diseño.
- `MEDIDORES`: cómo se dibujan CPU, GPU, RAM y ping en cada diseño (SVG).
- `FONDOS`: el fondo de cada diseño (imagen o SVG).
- En vertical y en el móvil, todos los diseños usan la rejilla del Salpicadero con su propio material.

## Recetas

**Añadir un diseño.** Añade una entrada en `DISENOS`, `SITIOS`, `MEDIDORES` y `FONDOS`, y un bloque `[data-d="tu-id"]` en `disenos.css`. Copia un diseño parecido y cambia lo que haga falta. Prueba con `?d=tu-id` en la dirección. Comprueba a 1180 × 820 (iPad en horizontal) y a 375 de ancho (móvil).

**Añadir o cambiar un atajo.** El usuario lo hace manteniendo pulsado un atajo en el panel. A mano, en `config.json`: `{ "id", "nombre", "icono" (nombre de Phosphor) o "imagen" (ruta en public/icons/), "tipo": "abrir" | "teclas" | "comando", "valor" }`. `abrir` acepta webs, carpetas (con `~` para la carpeta del usuario) y programas.

**Añadir un dato al panel.** Léelo en `server.js` y añádelo a lo que devuelve `estado()`. Píntalo en `render()` de `index.html`. Para que salga en los diseños, dale un sitio en `SITIOS`.

## Reglas

- La fluidez del cambio entre diseños se midió en un iPad. No quites `will-change` ni metas `filter` en piezas que se mueven sin volver a medir. Las animaciones al soltar el dedo van con `element.animate` (solo `transform` y `opacity`).
- Nada baja de opacidad 0,002: Safari no dibuja lo que está a 0 y luego aparece tarde.
- Una forma regular (círculo, hexágono) lleva ancho y alto explícitos, no `aspect-ratio` con `max-height`: Safari las deforma.
- Sin marcas ni logotipos de terceros en las imágenes.
- Los atajos de tipo `comando` no se pueden crear desde el panel, a propósito: quien tenga el código podría ejecutar cualquier cosa. No quites esa limitación.

## Publicar una versión nueva (desde el 30-12-2026)
No se sustituyen los ficheros de una versión ya publicada (`gh release upload --clobber`): GitHub pone a cero el contador de descargas de un fichero sustituido. Cada actualización es una versión nueva con su número (`gh release create v1.0.N instalador/salida/Panel-Windows.exe instalador/salida/Panel-Mac.zip instalador/salida/Panel-Android.apk --repo kimycars/panel --title v1.0.N --notes "..."`). Los enlaces de la web usan `/releases/latest/download/...` y siguen valiendo. Las descargas totales son la suma de todas las versiones: `gh api repos/kimycars/panel/releases --jq '[.[].assets[].download_count] | add'`.
