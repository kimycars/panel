// Agente de Mac y Linux: hace lo mismo que agent.ps1 en Windows, con las herramientas de cada sistema.
// Habla con server.js por la entrada y la salida estándar: recibe "id|orden|argumento" y responde "id|{json}".
// Linux usa playerctl (lo que suena), wpctl o pactl (volumen y dispositivos) y xdotool (teclas).
// Mac usa osascript (Spotify y Música, volumen, teclas). Lo que falte en el sistema responde con un error y el panel lo enseña vacío.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, spawn } = require('child_process');

const MAC = process.platform === 'darwin';

// Ejecuta un programa y devuelve su salida, o null si no existe o falla.
const run = (cmd, args, timeout = 3000) => new Promise((ok) => {
  execFile(cmd, args, { timeout, encoding: 'utf8', maxBuffer: 8 << 20 }, (err, out) => ok(err ? null : out));
});
const osa = (script) => run('osascript', ['-e', script]);
const lanzar = (cmd, args) => new Promise((ok) => {
  const p = spawn(cmd, args, { detached: true, stdio: 'ignore' });
  p.on('error', () => ok(false)); p.on('spawn', () => { p.unref(); ok(true); });
});
// Calculadora: en Windows basta "calc"; en Linux depende del escritorio.
const CALC = ['gnome-calculator', 'kcalc', 'qalculate-gtk', 'galculator', 'mate-calc', 'xcalc'];
// Abre webs, carpetas y ficheros con la app que toque; si no es nada de eso, lo lanza como programa ("firefox", "code").
// En Linux las carpetas del usuario cambian de nombre con el idioma (~/Documentos, ~/Descargas...):
// si la ruta no existe, se pregunta a xdg-user-dir dónde están de verdad.
const XDG = { documents: 'DOCUMENTS', downloads: 'DOWNLOAD', desktop: 'DESKTOP', music: 'MUSIC', pictures: 'PICTURES', videos: 'VIDEOS' };
async function carpetaReal(ruta) {
  if (fs.existsSync(ruta)) return ruta;
  const xdg = XDG[path.basename(ruta).toLowerCase()];
  const r = xdg && (await run('xdg-user-dir', [xdg]));
  // Sin esa carpeta configurada, xdg-user-dir devuelve la carpeta personal: eso no cuenta.
  const d = r && r.trim();
  return d && d !== os.homedir() && fs.existsSync(d) ? d : null;
}
async function abrir(que) {
  // Mac: si la carpeta no existe, se avisa (open falla en silencio porque el panel no espera su respuesta).
  if (MAC) return que.startsWith('/') && !fs.existsSync(que) ? false : lanzar('open', [que]);
  if (que.startsWith('/')) { const r = await carpetaReal(que); return r ? lanzar('xdg-open', [r]) : false; }
  if (/^[a-z][a-z0-9+.-]*:/i.test(que) || fs.existsSync(que)) return lanzar('xdg-open', [que]);
  for (const c of que === 'calc' ? CALC : [que]) if (await lanzar(c, [])) return true;
  return false;
}

// ---------- Teclas ----------
// server.js manda los nombres de la combinación ("ctrl+shift+a"), no los códigos de Windows.
const XDO = { win: 'super', ctrl: 'ctrl', shift: 'shift', alt: 'alt', tab: 'Tab', enter: 'Return', esc: 'Escape', space: 'space',
  playpause: 'XF86AudioPlay', next: 'XF86AudioNext', prev: 'XF86AudioPrev', print: 'Print' };
// Códigos de tecla del núcleo de Linux, para ydotool.
const EV = { esc: 1, tab: 15, enter: 28, ctrl: 29, shift: 42, alt: 56, space: 57, win: 125, print: 99, playpause: 164, next: 163, prev: 165,
  ...Object.fromEntries('1234567890'.split('').map((c, i) => [c, i + 2])),
  ...Object.fromEntries(Object.entries({ q: 16, w: 17, e: 18, r: 19, t: 20, y: 21, u: 22, i: 23, o: 24, p: 25, a: 30, s: 31, d: 32, f: 33, g: 34, h: 35, j: 36, k: 37, l: 38, z: 44, x: 45, c: 46, v: 47, b: 48, n: 49, m: 50 })) };
const WT = { ctrl: 'ctrl', shift: 'shift', alt: 'alt', win: 'logo' };
const MAC_MOD = { win: 'command down', ctrl: 'control down', shift: 'shift down', alt: 'option down' };
const MAC_COD = { tab: 48, enter: 36, esc: 53, space: 49 };
async function tecla(combo) {
  const k = combo.toLowerCase().split('+');
  const media = { playpause: 'playpause', next: 'next track', prev: 'previous track' }[k[0]];
  if (MAC) {
    if (media) return { ok: !!(await reproductorMac(`${media}`)) };
    const mods = k.filter((x) => MAC_MOD[x]).map((x) => MAC_MOD[x]);
    const base = k.find((x) => !MAC_MOD[x]);
    if (!base) return { error: 'sin tecla' };
    const using = mods.length ? ` using {${mods.join(', ')}}` : '';
    const golpe = MAC_COD[base] != null ? `key code ${MAC_COD[base]}` : `keystroke "${base}"`;
    return (await osa(`tell application "System Events" to ${golpe}${using}`)) != null ? { ok: true } : { error: 'osascript' };
  }
  // Va al mismo reproductor que enseña el panel, no al que playerctl elija por su cuenta.
  if (media && (await run('playerctl', [...(reproductor ? ['-p', reproductor] : []), { playpause: 'play-pause', 'next track': 'next', 'previous track': 'previous' }[media]])) != null) return { ok: true };
  // X11: xdotool. Wayland: ydotool (cualquier escritorio, necesita su servicio ydotoold) o wtype (KDE, Sway, Hyprland).
  const wayland = process.env.XDG_SESSION_TYPE === 'wayland' || !process.env.DISPLAY;
  if (!wayland && (await run('xdotool', ['key', k.map((x) => XDO[x] || x).join('+')])) != null) return { ok: true };
  const cod = k.map((x) => EV[x] ?? null);
  if (!cod.includes(null) && (await run('ydotool', ['key', ...cod.map((c) => c + ':1'), ...[...cod].reverse().map((c) => c + ':0')])) != null) return { ok: true };
  const mods = k.filter((x) => WT[x]).map((x) => WT[x]), base = k.find((x) => !WT[x]);
  if (base && (await run('wtype', [...mods.flatMap((m) => ['-M', m]), '-k', XDO[base] || base, ...mods.flatMap((m) => ['-m', m])])) != null) return { ok: true };
  return { error: wayland ? 'falta ydotool o wtype' : 'falta xdotool' };
}

// ---------- Lo que suena ----------
// En Mac se pregunta a Spotify y a Música, solo si ya están abiertas (si no, osascript las abriría).
const APPS_MAC = ['Spotify', 'Music'];
let reproductor = null; // el reproductor que enseña el panel, para mandarle play, siguiente y anterior
async function abiertaMac(app) { return ((await run('pgrep', ['-x', app])) || '').trim() !== ''; }
async function reproductorMac(orden) {
  // Primero la app que enseña el panel; si aún no hay ninguna, la primera abierta.
  for (const app of reproductor && MAC ? [reproductor] : APPS_MAC) if (await abiertaMac(app)) return osa(`tell application "${app}" to ${orden}`);
  return null;
}
let ultimaClave = '';
async function caratula(url) {
  try {
    if (!url) return '';
    if (url.startsWith('file://')) return fs.readFileSync(decodeURIComponent(url.slice(7))).toString('base64');
    const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
    return Buffer.from(await r.arrayBuffer()).toString('base64');
  } catch { return ''; }
}
async function media() {
  let m = null;
  if (MAC) {
    for (const app of APPS_MAC) {
      if (!(await abiertaMac(app))) continue;
      const arte = app === 'Spotify' ? ' & tab & artwork url of current track' : ' & tab & ""';
      const dur = app === 'Spotify' ? '(duration of current track) / 1000' : 'duration of current track';
      const s = await osa(`tell application "${app}"
        if player state is stopped then return ""
        return (player state as text) & tab & name of current track & tab & artist of current track & tab & album of current track & tab & (${dur}) & tab & player position${arte}
      end tell`);
      if (!s || !s.trim()) continue;
      const [estado, titulo, artista, album, d, pos, arteUrl] = s.trim().split('\t');
      reproductor = app;
      m = { titulo, artista, album, app, sonando: estado === 'playing', pos: parseFloat(pos.replace(',', '.')) || 0, dur: parseFloat(d.replace(',', '.')) || 0, arte: arteUrl };
      break;
    }
  } else {
    // Un GIF en bucle de una web (p. ej. un vídeo de un segundo en un post de X) también se anuncia como reproductor:
    // se descartan los que duran menos de 10 s y, de los demás, gana el que está sonando.
    const lista = await run('playerctl', ['-a', 'metadata', '--format', '{{status}}\t{{title}}\t{{artist}}\t{{album}}\t{{mpris:length}}\t{{position}}\t{{mpris:artUrl}}\t{{playerName}}\t{{playerInstance}}']);
    const todos = (lista || '').split('\n').filter((l) => l.trim()).map((l) => {
      const [estado, titulo, artista, album, largo, pos, arte, app, instancia] = l.split('\t');
      return { titulo, artista, album, app, instancia, sonando: estado === 'Playing', pos: Number(pos) / 1e6 || 0, dur: Number(largo) / 1e6 || 0, arte };
    }).filter((x) => !(x.dur > 0 && x.dur < 10));
    m = todos.find((x) => x.sonando) || todos[0] || null;
    reproductor = m ? m.instancia || m.app : null;
    if (m) delete m.instancia;
  }
  if (!m) return { hay: false };
  const clave = `${m.titulo}|${m.artista}`;
  let cover = null;
  if (clave !== ultimaClave) { ultimaClave = clave; cover = await caratula(m.arte); }
  delete m.arte;
  return { hay: true, ...m, medido: Date.now(), clave, cover };
}

// ---------- Volumen y dispositivos ----------
async function volumen() {
  if (MAC) {
    const s = await osa('set v to get volume settings\nreturn ((output volume of v) as text) & "," & ((output muted of v) as text)');
    if (!s) return { error: 'osascript' };
    const [v, mu] = s.trim().split(',');
    return { vol: Number(v) || 0, mute: mu === 'true' };
  }
  const w = await run('wpctl', ['get-volume', '@DEFAULT_AUDIO_SINK@']);
  if (w) return { vol: Math.round(parseFloat(w.split(':')[1]) * 100), mute: /MUTED/.test(w) };
  const v = await run('pactl', ['get-sink-volume', '@DEFAULT_SINK@']);
  const mu = await run('pactl', ['get-sink-mute', '@DEFAULT_SINK@']);
  if (!v) return { error: 'falta wpctl o pactl' };
  return { vol: Number((v.match(/(\d+)%/) || [0, 0])[1]), mute: /yes|sí/i.test(mu || '') };
}
async function fijarVolumen(n) {
  if (MAC) return osa(`set volume output volume ${n} without output muted`);
  if (await run('wpctl', ['set-volume', '@DEFAULT_AUDIO_SINK@', (n / 100).toFixed(2)]) != null) return run('wpctl', ['set-mute', '@DEFAULT_AUDIO_SINK@', '0']);
  await run('pactl', ['set-sink-volume', '@DEFAULT_SINK@', n + '%']);
  return run('pactl', ['set-sink-mute', '@DEFAULT_SINK@', '0']);
}
async function silenciar() {
  if (MAC) { await osa('set volume output muted (not (output muted of (get volume settings)))'); return volumen(); }
  if (await run('wpctl', ['set-mute', '@DEFAULT_AUDIO_SINK@', 'toggle']) == null) await run('pactl', ['set-sink-mute', '@DEFAULT_SINK@', 'toggle']);
  return volumen();
}
// Icono de una app del mezclador: el que dice PulseAudio (application.icon_name) o el nombre del programa,
// buscado en los temas de iconos instalados. Se guarda para no buscarlo cada vez.
const iconos = new Map();
function icono(nombres) {
  const clave = nombres.join('|');
  if (iconos.has(clave)) return iconos.get(clave);
  let b64 = '';
  const bases = [os.homedir() + '/.local/share/icons/hicolor', '/usr/share/icons/hicolor'];
  buscar: for (const n of nombres.filter(Boolean)) {
    for (const base of bases) for (const t of ['64x64', '48x48', '128x128', '256x256', '32x32', 'scalable']) {
      for (const ext of ['png', 'svg']) {
        const f = base + '/' + t + '/apps/' + n + '.' + ext;
        if (fs.existsSync(f)) { b64 = fs.readFileSync(f).toString('base64'); break buscar; }
      }
    }
    for (const ext of ['png', 'svg']) if (fs.existsSync('/usr/share/pixmaps/' + n + '.' + ext)) { b64 = fs.readFileSync('/usr/share/pixmaps/' + n + '.' + ext).toString('base64'); break buscar; }
  }
  iconos.set(clave, b64);
  return b64;
}

// Salidas, entradas y volumen por app: solo en Linux con PulseAudio o PipeWire (pactl con salida JSON).
const pjson = async (que) => { try { return JSON.parse(await run('pactl', ['-f', 'json', 'list', que])); } catch { return null; } };
async function dispositivos() {
  const vacio = { salidas: [], entradas: [], mic: false, micMute: false, apps: [] };
  if (MAC) return vacio;
  const [sinks, sources, inputs] = await Promise.all([pjson('sinks'), pjson('sources'), pjson('sink-inputs')]);
  if (!sinks) return vacio;
  const defS = ((await run('pactl', ['get-default-sink'])) || '').trim();
  const defE = ((await run('pactl', ['get-default-source'])) || '').trim();
  const entradas = (sources || []).filter((s) => !/\.monitor$/.test(s.name));
  const micAct = entradas.find((s) => s.name === defE);
  const pct = (v) => { const c = Object.values(v || {})[0]; return c ? parseInt(c.value_percent) : 100; };
  const grupos = new Map();
  for (const i of inputs || []) {
    const p = i.properties || {};
    const id = p['application.process.binary'] || p['application.name'] || String(i.index);
    if (!grupos.has(id)) grupos.set(id, { id, nombre: p['application.name'] || id, vol: pct(i.volume), mute: i.mute, pids: [], icono: icono([p['application.icon_name'], p['application.process.binary'], (p['application.name'] || '').toLowerCase()]) });
    grupos.get(id).pids.push(i.index);
  }
  return {
    salidas: sinks.map((s) => ({ id: s.name, nombre: s.description, actual: s.name === defS })),
    entradas: entradas.map((s) => ({ id: s.name, nombre: s.description, actual: s.name === defE })),
    mic: !!micAct, micMute: micAct ? !!micAct.mute : false, apps: [...grupos.values()],
  };
}

// ---------- Red ----------
async function red() {
  if (MAC) {
    // netstat -ibn: una fila "Link#" por interfaz con los bytes recibidos (Ibytes) y enviados (Obytes).
    const s = await run('netstat', ['-ibn']);
    if (!s) return { error: 'netstat' };
    const filas = s.trim().split('\n'); const cab = filas.shift().trim().split(/\s+/);
    const iR = cab.indexOf('Ibytes'), iT = cab.indexOf('Obytes');
    let rx = 0, tx = 0; const vistas = new Set();
    for (const f of filas) {
      const c = f.trim().split(/\s+/);
      if (!/^<Link#/.test(c[2] || '') || c[0].startsWith('lo') || vistas.has(c[0])) continue;
      vistas.add(c[0]);
      // Algunas filas no tienen dirección: las columnas se corren una a la izquierda.
      const d = c.length < cab.length ? 1 : 0;
      rx += Number(c[iR - d]) || 0; tx += Number(c[iT - d]) || 0;
    }
    return { rx, tx };
  }
  let rx = 0, tx = 0;
  for (const l of fs.readFileSync('/proc/net/dev', 'utf8').split('\n').slice(2)) {
    const [nom, datos] = l.split(':'); if (!datos || nom.trim() === 'lo') continue;
    const c = datos.trim().split(/\s+/); rx += Number(c[0]); tx += Number(c[8]);
  }
  return { rx, tx };
}

// ---------- Órdenes ----------
async function orden(cmd, arg) {
  switch (cmd) {
    case 'key': return tecla(arg);
    case 'open': return (await abrir(arg)) ? { ok: true } : { error: 'no se ha podido abrir ' + arg };
    case 'toggle': {
      const [nombre, ruta] = arg.split('|');
      if (((await run('pgrep', ['-x', nombre])) || '').trim()) { await run('pkill', ['-x', nombre]); return { abierto: false }; }
      abrir(ruta); return { abierto: true };
    }
    case 'media': return media();
    case 'seek':
      if (MAC) return { ok: (await reproductorMac(`set player position to ${Number(arg)}`)) != null };
      return { ok: (await run('playerctl', ['position', String(Number(arg))])) != null };
    case 'vol': return volumen();
    case 'setvol': await fijarVolumen(Math.round(Number(arg))); return { ok: true };
    case 'mute': return { mute: (await silenciar()).mute };
    case 'audio': return dispositivos();
    case 'usar': {
      const s = await pjson('sinks');
      await run('pactl', [(s || []).some((x) => x.name === arg) ? 'set-default-sink' : 'set-default-source', arg]);
      return { ok: true };
    }
    case 'micmute': await run('pactl', ['set-source-mute', '@DEFAULT_SOURCE@', 'toggle']); return { micMute: (await dispositivos()).micMute };
    case 'setapp': {
      const [ids, v, m] = arg.split('|');
      for (const id of ids.split(',')) {
        if (v !== '') await run('pactl', ['set-sink-input-volume', id, Math.round(Number(v)) + '%']);
        if (m !== '') await run('pactl', ['set-sink-input-mute', id, m === '1' ? '1' : '0']);
      }
      return { ok: true };
    }
    case 'net': return red();
    default: return { error: 'orden desconocida' };
  }
}

let resto = '', enCurso = 0, cerrado = false;
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => {
  resto += d;
  let i;
  while ((i = resto.indexOf('\n')) >= 0) {
    const linea = resto.slice(0, i).trim(); resto = resto.slice(i + 1);
    if (!linea) continue;
    const [id, cmd, ...r] = linea.split('|');
    enCurso++;
    orden(cmd, r.join('|'))
      .catch((e) => ({ error: String(e.message || e) }))
      .then((res) => { process.stdout.write(`${id}|${JSON.stringify(res)}${os.EOL}`); if (--enCurso === 0 && cerrado) process.exit(0); });
  }
});
// Al cerrarse la entrada (el servidor se ha parado) se termina, después de responder lo pendiente.
process.stdin.on('end', () => { cerrado = true; if (enCurso === 0) process.exit(0); });
