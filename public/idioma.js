// Idioma del panel: español o inglés. El panel está escrito en español; aquí está la traducción al inglés de cada texto.
// Se elige en Personalizar (Automático, Español o English). En Automático cada pantalla usa el idioma de su navegador.
// tr('texto') devuelve el texto en el idioma elegido; tr('Volumen de {app}', { app }) rellena los huecos entre llaves.
// traducirPagina() traduce una vez el HTML fijo de index.html (textos, aria-label, title, placeholder y alt).
// Para añadir un idioma: otro diccionario como EN y una opción más en IDIOMAS de index.html.
const IDIOMA = (() => {
  let p = {}; try { p = JSON.parse(localStorage.getItem('panelPref')) || {}; } catch (e) {}
  if (p.idioma === 'es' || p.idioma === 'en') return p.idioma;
  return /^es\b/i.test(navigator.language || '') ? 'es' : 'en';
})();
// Para fechas y horas: en inglés, el formato del navegador si es inglés; si no, el de EE. UU.
const LOCALE = IDIOMA === 'es' ? 'es-ES' : /^en\b/i.test(navigator.language || '') ? navigator.language : 'en-US';
document.documentElement.lang = IDIOMA;

const EN = {
  'App de Android': 'Android app', 'Abrir en la app': 'Open in the app', 'A pantalla completa y sin la barra del navegador': 'Full screen, without the browser bar', 'Descargar la app': 'Download the app', 'La primera vez Android te pedirá permiso para instalarla': 'The first time, Android asks for permission to install it',
  // Generales y estado
  'ahora': 'now', 'espera ': 'waiting ', 'Ahora': 'Now', 'Hoy': 'Today', 'Semana': 'Week',
  'Sin conexión con el PC. Reintentando…': 'No connection to the PC. Retrying…',
  'Sin conexión con el PC. Toca para revisar': 'No connection to the PC. Tap to check',
  'Sin acceso: abre la URL del PC': 'No access: open the URL shown on the PC',
  'El PC no responde': 'The PC is not responding', 'No se ha podido guardar': 'Could not save',
  'No se ha podido abrir {x}': 'Could not open {x}', 'este atajo': 'this shortcut',
  'No se ha podido abrir {x}. Mantén pulsado el atajo para cambiarlo.': 'Could not open {x}. Press and hold the shortcut to change it.', 'No ha respondido ningún reproductor': 'No player responded',
  'Micrófono silenciado': 'Microphone muted', 'Micrófono activado': 'Microphone on',
  'Cerrar': 'Close', 'Guardar': 'Save', 'Listo': 'Done', 'Añadir': 'Add', 'Estado del PC': 'PC status',
  'Tu panel': 'Your panel', 'Personalizar': 'Customize',
  // Sesiones
  'Ninguna sesión abierta': 'No open sessions', 'Sesiones trabajando ahora': 'Sessions working now',
  'Toca una sesión para quitarla': 'Tap a session to remove it', 'Agentes': 'Agents',
  'Radio de equipo': 'Team radio', 'Acabo de entrar en boxes, te espero.': 'Just pitted, waiting for you.',
  'Te espero en boxes, llevo {t} parado.': 'Waiting for you in the pits, stopped for {t}.',
  'Sin mensajes': 'No messages', 'Nadie te espera en boxes.': 'Nobody is waiting in the pits.',
  'Avisos': 'Alerts', 'Avisarme cuando una sesión espere': 'Alert me when a session is waiting',
  'Quitar los avisos de sesiones que esperan': 'Turn off alerts for waiting sessions',
  // Música y sonido
  'Nada sonando': 'Nothing playing', 'Pon música en el PC': 'Play music on the PC', 'Sin título': 'Untitled',
  'Anterior': 'Previous', 'Siguiente': 'Next', 'Reproducir o pausar': 'Play or pause', 'Posición': 'Position',
  'Carátula': 'Cover art', 'Audio': 'Audio', 'Volumen': 'Volume', 'Sonido': 'Sound', 'Micro': 'Mic',
  'Mezclador': 'Mixer', 'Salida': 'Output', 'Entrada': 'Input', 'Aplicaciones': 'Apps', 'Silencio': 'Muted',
  'Silenciar el sonido': 'Mute sound', 'Silenciar micrófono': 'Mute microphone', 'Activar micrófono': 'Unmute microphone',
  'Salidas y volumen por app': 'Outputs and volume per app', 'No hay micrófonos conectados.': 'No microphones connected.',
  'Ninguna app está sonando ahora.': 'No app is playing sound right now.',
  'Volumen de {x}': '{x} volume', 'Silenciar {x}': 'Mute {x}',
  // Datos del PC
  'Núcleo más caliente {x}': 'Hottest core {x}', 'Abre LibreHardwareMonitor': 'Open LibreHardwareMonitor',
  'ventilador {x} %': 'fan {x} %', 'Sin datos de la GPU': 'No GPU data', 'Encendido {x}': 'Up {x}',
  '{x} de memoria': '{x} of memory',
  'sin datos': 'no data', ' grados': ' degrees',
  // Tarjeta grande
  'Tiempo': 'Time', 'Tareas': 'Tasks', 'Cronómetro': 'Stopwatch',
  'Horas de tus agentes trabajando hoy': 'Hours your agents worked today',
  '{n} sesión': '{n} session', '{n} sesiones': '{n} sessions', '{h} hoy': '{h} today', 'Aún nada hoy': 'Nothing yet today',
  'Añadir o editar tareas': 'Add or edit tasks', '{a} de {b} tareas hechas': '{a} of {b} tasks done', 'Sin tareas': 'No tasks',
  '{n} por hacer': '{n} to do', '{x} hecho': 'All {x}', 'Todo': 'done', 'todo hecho': 'all done', 'sin tareas': 'no tasks',
  'hechas': 'done', 'Añade tu primera tarea': 'Add your first task',
  'Pausar': 'Pause', 'Seguir': 'Resume', 'Empezar': 'Start', 'Poner a cero': 'Reset',
  'Pausar el cronómetro': 'Pause the stopwatch', 'Poner en marcha el cronómetro': 'Start the stopwatch',
  'En marcha': 'Running', 'En pausa': 'Paused', 'en marcha': 'running', 'en pausa': 'paused', 'listo': 'ready',
  // Hoja de tareas
  'Nueva tarea': 'New task', 'Quitar las hechas': 'Clear done', 'Hecha: {x}': 'Done: {x}', 'Texto de la tarea': 'Task text',
  'Quitar {x}': 'Remove {x}', 'Aún no hay tareas. Escribe la primera arriba.': 'No tasks yet. Type the first one above.',
  // Personalizar
  'Estilo': 'Style', 'Tarjeta grande': 'Big card', 'Agentes que usas': 'Agents you use', 'Idioma': 'Language',
  'Automático': 'Automatic', 'El de cada pantalla': 'Each screen uses its own',
  'Tiempo de tus agentes': 'Your agents’ time', 'Horas trabajando, hoy y en la semana': 'Hours worked, today and this week',
  'Lista de tareas': 'Task list', 'Lo que tienes pendiente, a mano': 'What you have to do, at hand',
  'Para medir lo que estás haciendo': 'To time what you are doing',
  'Conectado al guardar': 'Connected when you save', 'Sin conectar': 'Not connected',
  'Elige un diseño para empezar.': 'Pick a design to start.', 'Diseño': 'Design', 'Cómo se usa': 'How to use it', 'Saltar': 'Skip', 'Cómo se usa el panel · {x} de {n}': 'How the panel works · {x} of {n}', 'solo lectura, no hace falta hacer nada': 'just read, no need to do anything', 'Siguiente': 'Next', 'Entendido': 'Got it',
  'Cambiar de diseño': 'Change design', 'Cuando cierres esta guía, desliza el dedo a los lados en cualquier parte del panel y pasarás a otro diseño de tu temática.': 'Once you close this guide, swipe sideways anywhere on the panel to move to another design of your theme.',
  'Editar los atajos': 'Edit the shortcuts', 'Los botones de abajo son atajos. Si mantienes pulsado uno, se abre un editor para cambiar lo que abren, su icono o el orden.': 'The buttons at the bottom are shortcuts. Press and hold one to open an editor and change what they open, their icon or their order.',
  'Cambiar diseño, agentes o idioma': 'Change design, agents or language', 'En ese editor de atajos está el botón Personalizar: vuelve a esta pantalla de diseños, tarjeta grande, agentes e idioma.': 'That shortcut editor has a Customize button: it takes you back to the designs, big card, agents and language.',
  'Tus sesiones de Claude': 'Your Claude sessions', 'Carpeta: {x}': 'Folder: {x}', 'Cambiar el panel con Claude': 'Change the panel with Claude', 'El panel está en tu PC y su código es abierto. Abre Claude Code en la carpeta del panel y pídele lo que quieras: otro diseño, un medidor nuevo, otros botones.': 'The panel lives on your PC and its code is open. Open Claude Code in the panel folder and ask for anything: another design, a new gauge, other buttons.', 'Las sesiones de tus agentes salen solas en el panel. Si una ya no te interesa, al tocarla se quita de la lista.': 'Your agents\' sessions show up on the panel by themselves. If you no longer care about one, tapping it removes it from the list.', 'Instala la app del panel': 'Install the panel app', 'En Android el panel va mejor en su app: a pantalla completa, sin la barra del navegador y con avisos cuando un agente te espera.': 'On Android the panel works best in its app: full screen, without the browser bar, and with alerts when an agent is waiting for you.', 'Android te pedirá permiso para instalar apps de este navegador la primera vez. Después de instalarla, vuelve aquí y toca «Ya la tengo».': 'Android will ask for permission to install apps from this browser the first time. Once it is installed, come back here and tap «I have it».', 'Ya la tengo: abrir en la app': 'I have it: open in the app', 'Seguir en el navegador': 'Continue in the browser',
  'Codex pide aprobar los hooks nuevos: ábrelo y apruébalos en /hooks.': 'Codex asks you to approve new hooks: open it and approve them in /hooks.',
  'Puedes cambiarlo cuando quieras: mantén pulsado un atajo y toca Personalizar.': 'You can change this any time: press and hold a shortcut and tap Customize.',
  'Coches': 'Cars', 'Calma': 'Calm', 'Tech': 'Tech',
  'Salpicadero': 'Dashboard', 'Monoplaza': 'Formula car', 'Superdeportivo': 'Supercar', 'Hiperdeportivo': 'Hypercar',
  'Paisaje': 'Landscape', 'Habitación': 'Room', 'Jardín japonés': 'Japanese garden', 'Playa al atardecer': 'Beach at sunset',
  'Terminal retro': 'Retro terminal', 'Nave espacial': 'Spaceship', 'Ciberpunk': 'Cyberpunk', 'Plano técnico': 'Blueprint',
  // Coche y circuito
  'Coche': 'Car', 'Circuito': 'Track', 'Coche y circuito': 'Car and track', 'Cambiar de circuito': 'Change track',
  'Cambiar de coche o de circuito': 'Change car or track', 'Rojo': 'Red', 'Blanco y negro': 'Black and white',
  'Rojo y blanco': 'Red and white', 'Metal plateado. Cambiar a dorado': 'Silver metal. Switch to gold',
  'Metal dorado. Cambiar a plateado': 'Gold metal. Switch to silver',
  'Shanghái': 'Shanghai', 'Baréin': 'Bahrain', 'Yeda': 'Jeddah', 'Mónaco': 'Monaco', 'Bakú': 'Baku',
  'Singapur': 'Singapore', 'México': 'Mexico City',
  // Atajos y su editor
  'Atajos': 'Shortcuts', 'Editar atajos': 'Edit shortcuts', 'Nombre': 'Name', 'Tipo': 'Type', 'Abrir': 'Open',
  'Teclas': 'Keys', 'Destino': 'Target', 'Subir': 'Move up', 'Bajar': 'Move down', 'Buscar icono': 'Search icons',
  'Buscar: correo, música, carpeta…': 'Search: mail, music, folder…', 'Ningún icono con ese nombre.': 'No icon with that name.',
  'Cambiar el icono de {x}': 'Change the icon of {x}', 'Comando: se edita en config.json': 'Command: edit it in config.json',
  'https://… o C:\\carpeta': 'https://… or C:\\folder',
  'Toca el icono para cambiarlo. Abrir: una web, carpeta o programa. Teclas: por ejemplo ctrl+shift+s.': 'Tap the icon to change it. Open: a website, folder or program. Keys: for example ctrl+shift+s.',
  // Rótulos dibujados en los fondos
  'TRIPULACIÓN · {x}': 'CREW · {x}', 'HORAS DE VUELO': 'FLIGHT HOURS', 'MISIONES': 'MISSIONS', 'CRONÓMETRO': 'STOPWATCH',
  'TAREAS': 'TASKS', 'CRONO': 'TIMER', 'HOY': 'TODAY', 'TODO': 'TODO', 'AUDIO//EN.CURSO': 'AUDIO//NOW',
  'FIG. 1 · HORA LOCAL': 'FIG. 1 · LOCAL TIME', 'TABLA 1 · SESIONES DE {x}': 'TABLE 1 · {x} SESSIONS',
  'EST.': 'ST.', 'PROYECTO': 'PROJECT', 'VISTA ISOMÉTRICA EXPLOSIONADA · ESC. 1:1': 'EXPLODED ISOMETRIC VIEW · SCALE 1:1',
  'DETALLE A · REPRODUCCIÓN': 'DETAIL A · PLAYBACK', 'DETALLE B · VOLUMEN': 'DETAIL B · VOLUME',
  'ALZADO · TIEMPO CON {x}': 'ELEVATION · TIME WITH {x}', 'ALZADO · TAREAS': 'ELEVATION · TASKS', 'ALZADO · CRONÓMETRO': 'ELEVATION · STOPWATCH',
  'TÍTULO': 'TITLE', 'PANEL DEL PC': 'PC PANEL', 'DIBUJÓ': 'DRAWN BY', 'REVISÓ': 'CHECKED BY', 'TÚ': 'YOU',
  // Página para conectar la tablet (conectar.html)
  'Conectar el panel': 'Connect the panel', 'Abre el panel en tu tablet': 'Open the panel on your tablet',
  'Con la tablet en la misma wifi que este PC, apunta la cámara a este código.': 'With the tablet on the same wifi as this PC, point its camera at this code.',
  'Código QR con la dirección del panel': 'QR code with the panel address',
  'Abre la dirección en el navegador de la tablet.': 'Open the address in the tablet’s browser.',
  'En un iPad: Compartir, Añadir a pantalla de inicio, para tenerlo a pantalla completa.': 'On an iPad: Share, Add to Home Screen, to have it full screen.',
  'Si el ordenador pregunta por el cortafuegos, permítelo en redes privadas.': 'If your computer asks about the firewall, allow it on private networks.',
  'Para editar los atajos, mantén pulsado cualquiera de ellos.': 'To edit the shortcuts, press and hold any of them.',
  'No se ha encontrado la red de este PC. Comprueba que está conectado a la wifi y vuelve a abrir esta página.': 'Could not find this PC’s network. Check that it is connected to wifi and open this page again.',
  // Errores que devuelve el servidor
  'Lista no válida': 'Invalid list', 'Tipo no válido': 'Invalid type', 'Cada atajo necesita nombre y destino': 'Each shortcut needs a name and a target',
  'Ajustes no válidos': 'Invalid settings', 'Temática no válida': 'Invalid style', 'Tarjeta no válida': 'Invalid card',
  'Idioma no válido': 'Invalid language', 'Elige al menos un agente': 'Choose at least one agent',
  'Falta el código de acceso. Abre la URL completa que muestra el PC.': 'The access code is missing. Open the full URL shown on the PC.',
  'Atajo no encontrado': 'Shortcut not found',
  'de {n} GB': 'of {n} GB', 'LMXJVSD': 'MTWTFSS', '{n} te espera': '{n} waiting', '{n} te esperan': '{n} waiting',
  'ESCALA': 'SCALE', 'FECHA': 'DATE', 'ENLACE': 'LINK', 'RED': 'NET', 'agentes': 'agents',
};

// Decimal con coma en español y con punto en inglés.
function decimal(x, d = 1) { const s = x.toFixed(d); return IDIOMA === 'en' ? s : s.replace('.', ','); }

function tr(s, v) {
  let r = IDIOMA === 'en' && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s;
  if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  return r;
}
function traducirPagina(raiz = document.body) {
  if (IDIOMA === 'es') return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const s = n.nodeValue.trim();
    if (s && EN[s]) n.nodeValue = n.nodeValue.replace(s, EN[s]);
  }
  for (const el of raiz.querySelectorAll('[aria-label], [title], [placeholder], [alt]')) {
    for (const a of ['aria-label', 'title', 'placeholder', 'alt']) { const s = el.getAttribute(a); if (s && EN[s]) el.setAttribute(a, EN[s]); }
  }
}
