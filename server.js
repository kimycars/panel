// Panel del iPad: servidor local sin dependencias.
// Arranque: node server.js  (abre la URL que imprime en el iPad, misma wifi)
const http = require('http');
const fs = require('fs');
const path = require('path');
const M = require('./idioma-pc');
const os = require('os');
const crypto = require('crypto');
const { spawn, exec } = require('child_process');

const ROOT = __dirname;
// Un fallo suelto (un sensor que no se deja leer, una orden que falla) no debe tumbar el panel: se apunta en panel.log y se sigue.
const logFallo = (e) => { try { fs.appendFileSync(path.join(__dirname, 'panel.log'), new Date().toISOString() + ' ' + ((e && e.stack) || e) + '\n'); } catch {} };
process.on('uncaughtException', logFallo);
process.on('unhandledRejection', logFallo);
const WIN = process.platform === 'win32';
const HOME = os.homedir();
const CFG_FILE = path.join(ROOT, 'config.json');
// config.json es del usuario y no va en el repositorio: la primera vez se copia del ejemplo.
// La primera vez: los atajos de ejemplo, con los nombres en inglés si el PC no está en español.
const NOMBRES_EN = { Navegador: 'Browser', Documentos: 'Documents', Descargas: 'Downloads', 'Mostrar escritorio': 'Show desktop', 'Captura de pantalla': 'Screenshot', Calculadora: 'Calculator', 'Bloquear el PC': 'Lock the PC' };
if (!fs.existsSync(CFG_FILE)) {
  const ej = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.ejemplo.json'), 'utf8'));
  if (M('es', 'en') === 'en') for (const a of ej.atajos || []) a.nombre = NOMBRES_EN[a.nombre] || a.nombre;
  // En Linux, los atajos de ejemplo que son de Windows se cambian por su equivalente.
  const LINUX = { claude: { valor: 'https://claude.ai' }, captura: { valor: 'print' }, bloquear: { valor: 'loginctl lock-session' } };
  if (process.platform === 'linux') for (const a of ej.atajos || []) Object.assign(a, LINUX[a.id] || {});
  fs.writeFileSync(CFG_FILE, JSON.stringify(ej, null, 2));
}
const STATE_DIR = path.join(HOME, '.claude', 'panel-state');
const SESS_DIR = path.join(HOME, '.claude', 'sessions');

const cfg = () => JSON.parse(fs.readFileSync(CFG_FILE, 'utf8'));

// Token de acceso: se crea una vez y vive fuera del repositorio de código (token.txt, ignorado).
const TOKEN_FILE = path.join(ROOT, 'token.txt');
if (!fs.existsSync(TOKEN_FILE)) fs.writeFileSync(TOKEN_FILE, crypto.randomBytes(9).toString('base64url'));
const TOKEN = fs.readFileSync(TOKEN_FILE, 'utf8').trim();
// El instalador y Desinstalar.cmd paran el panel con este número de proceso.
fs.writeFileSync(path.join(ROOT, 'panel.pid'), String(process.pid));

// ---------- Agente persistente: teclas, volumen, lo que suena ----------
// Windows usa agent.ps1 (PowerShell); Mac y Linux, agent-unix.js con las herramientas de cada sistema.
let agent, buf = '', seq = 0;
const pending = new Map();
function startAgent() {
  agent = WIN
    ? spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'agent.ps1')], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true })
    : spawn(process.execPath, [path.join(ROOT, 'agent-unix.js')], { stdio: ['pipe', 'pipe', 'ignore'] });
  agent.stdout.setEncoding('utf8');
  agent.stdout.on('data', (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      const sep = line.indexOf('|');
      const cb = pending.get(line.slice(0, sep));
      if (cb) { pending.delete(line.slice(0, sep)); try { cb(JSON.parse(line.slice(sep + 1))); } catch { cb(null); } }
    }
  });
  agent.on('exit', () => { pending.forEach((cb) => cb(null)); pending.clear(); setTimeout(startAgent, 2000); });
}
startAgent();
function pedir(cmd, arg = '') {
  return new Promise((resolve) => {
    const id = String(++seq);
    pending.set(id, resolve);
    agent.stdin.write(`${id}|${cmd}|${arg}\n`);
    setTimeout(() => { if (pending.delete(id)) resolve(null); }, 5000);
  });
}

const VK = { win: 0x5b, ctrl: 0x11, shift: 0x10, alt: 0x12, tab: 0x09, enter: 0x0d, esc: 0x1b, space: 0x20,
  playpause: 0xb3, next: 0xb0, prev: 0xb1, print: 0x2c };
function teclas(combo) {
  const codes = combo.toLowerCase().split('+').map((k) => VK[k] ?? (k.length === 1 ? k.toUpperCase().charCodeAt(0) : null));
  if (codes.some((c) => c == null)) return false;
  pedir('key', WIN ? codes.join(',') : combo.toLowerCase());
  return true;
}

// Lo que suena y el volumen se consultan cada segundo y medio; la carátula se guarda aparte.
let media = { hay: false }, cover = null, vol = { vol: 0, mute: false };
let audio = { salidas: [], entradas: [], mic: false, micMute: false, apps: [] };
const iconosApp = new Map();
async function refrescar() {
  const m = await pedir('media');
  if (m && !m.error) {
    if (m.cover !== null && m.cover !== undefined) cover = m.cover ? Buffer.from(m.cover, 'base64') : null;
    delete m.cover;
    m.conCover = !!cover;
    media = m;
  }
  const v = await pedir('vol');
  if (v && !v.error) vol = v;
  const au = await pedir('audio');
  if (au && !au.error) {
    for (const a of au.apps) { a.pids = [].concat(a.pids); if (a.icono) iconosApp.set(a.id, Buffer.from(a.icono, 'base64')); a.icono = iconosApp.has(a.id); }
    // Salidas que no son de verdad (monitores sin altavoces, virtuales): se ocultan por nombre desde config.json.
    // Cualquier dispositivo nuevo que se conecte sí aparece.
    const ocultas = cfg().salidasOcultas || [];
    au.salidas = au.salidas.filter((o) => !ocultas.some((n) => o.nombre.includes(n)));
    audio = au;
  }
  setTimeout(refrescar, 1500);
}
setTimeout(refrescar, 1500);

// Estado de atajos con "puerto" en config.json: encendido si algo escucha en ese puerto local.
// Tras pulsar, queda "cambiando" hasta que el estado da la vuelta (máximo 90 s).
const vivos = new Map(); // id -> { on, cambiando }
function sondearPuertos() {
  for (const a of cfg().atajos.filter((x) => x.puerto)) {
    const s = require('net').connect({ host: '127.0.0.1', port: a.puerto });
    const fin = (on) => {
      s.destroy();
      const prev = vivos.get(a.id) || {};
      const cambiando = prev.cambiando && Date.now() - prev.cambiando < 90e3 && prev.desde === on ? prev.cambiando : 0;
      vivos.set(a.id, { on, cambiando, desde: cambiando ? prev.desde : on });
    };
    s.setTimeout(1000, () => fin(false));
    s.once('connect', () => fin(true));
    s.once('error', () => fin(false));
  }
}
setInterval(sondearPuertos, 3000); sondearPuertos();

// Devuelve true si el PC lo ha hecho; si no, el panel avisa.
const hecho = (r) => { if (!r || r.error) console.error(M('Acción fallida:', 'Action failed:'), r ? r.error : M('el agente no responde', 'the agent is not responding')); return !!r && !r.error; };
async function accion(a) {
  if (a.puerto) { const v = vivos.get(a.id) || { on: false }; vivos.set(a.id, { on: v.on, cambiando: Date.now(), desde: v.on }); }
  if (a.tipo === 'teclas') return teclas(a.valor);
  if (a.tipo === 'abrir') return hecho(await pedir('open', a.valor.replace(/^~(?=[\\/]|$)/, HOME)));
  // Abre la app si no está en marcha; si lo está, la cierra del todo (también de la bandeja de iconos ocultos).
  if (a.tipo === 'alternar') return hecho(await pedir('toggle', a.proceso + '|' + a.valor));
  if (a.tipo === 'comando') { exec(a.valor, { shell: WIN ? 'cmd.exe' : true }); return true; }
  return false;
}

// ---------- Datos ----------
let lastCpu = os.cpus();
let cpuPct = 0;
setInterval(() => {
  const now = os.cpus();
  let idle = 0, total = 0;
  now.forEach((c, i) => {
    const p = lastCpu[i].times;
    for (const k in c.times) total += c.times[k] - p[k];
    idle += c.times.idle - p.idle;
  });
  cpuPct = total ? Math.round(100 * (1 - idle / total)) : 0;
  lastCpu = now;
  cpuHist.push(cpuPct); if (cpuHist.length > 90) cpuHist.shift();
}, 2000);
const cpuHist = [];

// La wifi ya no se lee: en Windows 11 "netsh wlan" cuenta como acceso a la ubicación y salía el aviso
// constante de "una app está usando tu ubicación". La tarjeta de wifi se quitó del panel.

// GPU. NVIDIA: nvidia-smi en bucle, una línea cada 2 s (Windows y Linux).
// Si no hay nvidia-smi, cualquier otra marca: en Windows los contadores del sistema (gpu-win.ps1),
// en Linux los ficheros del driver en /sys/class/drm y en Mac ioreg. Mientras nvidia-smi da datos, manda él.
let gpu = null, gpuNvidia = 0;
function startGpu() {
  const q = 'name,utilization.gpu,temperature.gpu,memory.used,memory.total,power.draw,power.limit,fan.speed,clocks.gr';
  const p = spawn('nvidia-smi', ['--query-gpu=' + q, '--format=csv,noheader,nounits', '-lms', '2000'], { windowsHide: true });
  p.stdout.setEncoding('utf8');
  // Las líneas pueden llegar partidas en dos trozos: solo se procesan líneas completas y con todos los campos.
  let gbuf = '';
  p.stdout.on('data', (d) => {
    gbuf += d;
    const lines = gbuf.split('\n'); gbuf = lines.pop();
    for (const line of lines) {
      const f = line.split(',').map((x) => x.trim());
      if (f.length < 9) continue;
      const [nombre, uso, temp, vramUsada, vramTotal, w, wMax, fan, mhz] = f;
      const n = (x) => (x !== '' && Number.isFinite(Number(x)) ? Number(x) : null);
      if (n(uso) == null || n(temp) == null) continue;
      gpu = { nombre, uso: n(uso), temp: n(temp), vram: n(vramUsada), vramTotal: n(vramTotal), w: n(w), wMax: n(wMax), fan: n(fan), mhz: n(mhz) };
      gpuNvidia = Date.now();
    }
  });
  p.on('error', () => {});
  // Sin nvidia-smi (otra marca), se reintenta cada minuto por si se instala el driver.
  p.on('exit', () => setTimeout(startGpu, gpuNvidia ? 10000 : 60000));
}
startGpu();
const nvidiaViva = () => Date.now() - gpuNvidia < 8000;
let gpuLhmTemp = null; // temperatura de una GPU que no es NVIDIA, si LibreHardwareMonitor la da (Windows)
function ponerGpu(g) { if (!nvidiaViva()) gpu = g ? { temp: gpuLhmTemp, w: null, wMax: null, fan: null, mhz: null, ...g } : null; }
if (WIN) {
  const arrancar = () => {
    if (nvidiaViva()) return setTimeout(arrancar, 30000);
    const p = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(ROOT, 'gpu-win.ps1')], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    let r = '';
    p.stdout.setEncoding('utf8');
    p.stdout.on('data', (d) => {
      r += d; const l = r.split('\n'); r = l.pop();
      for (const x of l) { try { ponerGpu(JSON.parse(x)); } catch {} }
      if (nvidiaViva()) p.kill();
    });
    p.on('exit', () => setTimeout(arrancar, 10000));
  };
  setTimeout(arrancar, 8000);
} else {
  const leerF = (f) => { try { return fs.readFileSync(f, 'utf8').trim(); } catch { return null; } };
  const num = (x) => (x != null && x !== '' && Number.isFinite(Number(x)) ? Number(x) : null);
  setInterval(async () => {
    if (nvidiaViva()) return;
    if (process.platform === 'darwin') {
      // ioreg da el uso de la GPU sin permisos de administrador (Apple Silicon e Intel). La temperatura no.
      const out = await new Promise((ok) => exec('ioreg -r -d 1 -w 0 -c IOAccelerator', (e, o) => ok(e ? '' : o)));
      const uso = out.match(/"Device Utilization %"=(\d+)/), mem = out.match(/"In use system memory"=(\d+)/), mod = out.match(/"model"\s*=\s*"([^"]+)"/);
      return ponerGpu(uso ? { nombre: mod ? mod[1] : 'GPU', uso: Number(uso[1]), vram: mem ? Math.round(Number(mem[1]) / 1048576) : null, vramTotal: null } : null);
    }
    // Linux: la primera tarjeta que diga cuánto se usa (AMD y las Intel recientes lo dan en gpu_busy_percent).
    for (const c of carpetas('/sys/class/drm').filter((d) => /^card\d+$/.test(d))) {
      const dev = '/sys/class/drm/' + c + '/device';
      const uso = num(leerF(dev + '/gpu_busy_percent'));
      if (uso == null) continue;
      const hw = carpetas(dev + '/hwmon')[0];
      const t = hw ? num(leerF(dev + '/hwmon/' + hw + '/temp1_input')) : null;
      const w = hw ? num(leerF(dev + '/hwmon/' + hw + '/power1_average')) : null;
      const vendor = { '0x1002': 'AMD', '0x8086': 'Intel' }[leerF(dev + '/vendor')] || 'GPU';
      const mb = (x) => (num(x) == null ? null : Math.round(num(x) / 1048576));
      return ponerGpu({ nombre: leerF(dev + '/product_name') || vendor, uso, temp: t != null ? t / 1000 : null, w: w != null ? w / 1e6 : null,
        vram: mb(leerF(dev + '/mem_info_vram_used')), vramTotal: mb(leerF(dev + '/mem_info_vram_total')) });
    }
    ponerGpu(null);
  }, 2000);
}

// Temperatura de la CPU: la lee LibreHardwareMonitor (arranca con Windows como administrador, ver lhm-arranque.ps1)
// y la sirve en http://localhost:8085/data.json. Se usa "CPU Package" y "Core Max".
let cpuTemp = null;
setInterval(async () => {
  if (!WIN) return leerTempUnix();
  try {
    const r = await fetch('http://localhost:8085/data.json', { signal: AbortSignal.timeout(1500) });
    const j = await r.json();
    const found = {};
    const walk = (n) => { if (n.SensorId) found[n.SensorId] = parseFloat(String(n.Value).replace(',', '.')); (n.Children || []).forEach(walk); };
    walk(j);
    const pkg = Object.keys(found).find((k) => /\/(intel|amd)cpu\/0\/temperature\//.test(k) && /temperature\/12$|tctl|package/i.test(k)) || '/intelcpu/0/temperature/12';
    const gt = Object.keys(found).find((k) => /\/(amdgpu|gpu-amd|intelgpu|gpu-intel)[^/]*\/\d+\/temperature\//i.test(k));
    gpuLhmTemp = gt && Number.isFinite(found[gt]) ? found[gt] : null;
    if (gpu && !nvidiaViva()) gpu.temp = gpuLhmTemp;
    cpuTemp = Number.isFinite(found[pkg]) ? { temp: found[pkg], max: found['/intelcpu/0/temperature/0'] ?? null } : null;
  } catch { cpuTemp = null; }
}, 2000);

// Linux: temperatura de la CPU en /sys/class/hwmon (coretemp en Intel, k10temp en AMD). En Mac no se lee sin permisos de administrador.
function leerTempUnix() {
  if (process.platform !== 'linux') return;
  try { leerTempUnix2(); } catch { cpuTemp = null; }
}
function leerTempUnix2() {
  for (const h of carpetas('/sys/class/hwmon')) {
    const d = '/sys/class/hwmon/' + h;
    let nom = ''; try { nom = fs.readFileSync(d + '/name', 'utf8').trim(); } catch {}
    if (!/coretemp|k10temp|zenpower|cpu_thermal/.test(nom)) continue;
    const temps = fs.readdirSync(d).filter((f) => /^temp\d+_input$/.test(f)).map((f) => Number(fs.readFileSync(d + '/' + f, 'utf8')) / 1000).filter(Number.isFinite);
    if (temps.length) { cpuTemp = { temp: temps[0], max: temps.length > 1 ? Math.max(...temps) : null }; return; }
  }
  cpuTemp = null;
}

// Red: bytes por segundo (bajada y subida) y ping a 1.1.1.1.
let net = { down: 0, up: 0 }, lastNet = null, ping = null;
async function leerRed() {
  const r = await pedir('net');
  if (r && !r.error) {
    const t = Date.now();
    if (lastNet) { const s = (t - lastNet.t) / 1000; net = { down: Math.max(0, (r.rx - lastNet.rx) / s), up: Math.max(0, (r.tx - lastNet.tx) / s) }; }
    lastNet = { t, rx: r.rx, tx: r.tx };
  }
}
setInterval(leerRed, 2000);
setInterval(() => {
  exec(WIN ? 'ping -n 1 -w 1000 1.1.1.1' : process.platform === 'darwin' ? 'ping -c 1 -t 2 1.1.1.1' : 'ping -c 1 -W 1 1.1.1.1', { windowsHide: true }, (err, out) => {
    // Windows da milisegundos enteros (time=5ms); Mac y Linux, con decimales (time=5.28 ms).
    const m = (out || '').match(/(?:tiempo|time)[=<]\s*(\d+(?:[.,]\d+)?)\s*ms/i);
    ping = m ? Math.round(Number(m[1].replace(',', '.'))) : null;
  });
}, 3000);

function disco() {
  try { const s = fs.statfsSync(WIN ? 'C:\\' : '/'); return { libre: Math.round(s.bavail * s.bsize / 1073741824), total: Math.round(s.blocks * s.bsize / 1073741824) }; } catch { return null; }
}

const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const leer = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const lista = (d) => { try { return fs.readdirSync(d).filter((f) => f.endsWith('.json')); } catch { return []; } };
const carpetas = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name); } catch { return []; } };

// Nombre que el usuario le pone a la sesión en la app: el transcript (.jsonl) guarda líneas {"type":"custom-title"}.
// Solo se leen los bytes nuevos desde la última vez, porque los transcripts crecen sin parar y pueden pesar varios MB.
const titulos = new Map();
function rutaTranscript(st) {
  if (st.transcript && fs.existsSync(st.transcript)) return st.transcript;
  const base = path.join(HOME, '.claude', 'projects');
  for (const d of carpetas(base)) { const p = path.join(base, d, st.id + '.jsonl'); if (fs.existsSync(p)) return p; }
  return null;
}
function tituloSesion(st) {
  let c = titulos.get(st.id);
  if (!c) { c = { ruta: rutaTranscript(st), leido: 0, titulo: '', resto: '' }; titulos.set(st.id, c); }
  if (!c.ruta) return '';
  try {
    const tam = fs.statSync(c.ruta).size;
    if (tam > c.leido) {
      const fd = fs.openSync(c.ruta, 'r'); const buf = Buffer.alloc(tam - c.leido);
      fs.readSync(fd, buf, 0, buf.length, c.leido); fs.closeSync(fd);
      c.leido = tam;
      const trozos = (c.resto + buf.toString('utf8')).split('\n'); c.resto = trozos.pop();
      for (const l of trozos) if (l.includes('"custom-title"')) { try { const j = JSON.parse(l); if (j.customTitle) c.titulo = j.customTitle; } catch {} }
    }
  } catch {}
  return c.titulo;
}

// Títulos de la app de escritorio: cada sesión tiene un local_*.json con "cliSessionId" y "title"
// (lo que el usuario ve y renombra en la barra lateral). Se relee cada 10 s.
const APP_SESS = path.join(process.env.LOCALAPPDATA || '', 'Claude-Data');
let titulosApp = new Map(), titulosAppT = 0;
function tituloApp(id) {
  if (Date.now() - titulosAppT > 10e3) {
    titulosAppT = Date.now();
    const m = new Map();
    for (const perfil of carpetas(APP_SESS)) {
      const base = path.join(APP_SESS, perfil, 'claude-code-sessions');
      for (const a of carpetas(base)) for (const b of carpetas(path.join(base, a))) {
        const dir = path.join(base, a, b);
        for (const f of lista(dir)) {
          if (!/^local_.*\.json$/.test(f)) continue;
          const j = leer(path.join(dir, f));
          if (j && j.cliSessionId && j.title) m.set(j.cliSessionId, j.title);
        }
      }
    }
    titulosApp = m;
  }
  return titulosApp.get(id) || '';
}

function sesiones() {
  const vivas = new Map();
  for (const f of lista(SESS_DIR)) {
    const s = leer(path.join(SESS_DIR, f));
    if (s && s.sessionId && vivo(s.pid)) vivas.set(s.sessionId, s);
  }
  const out = [];
  const now = Date.now();
  for (const f of lista(STATE_DIR)) {
    const st = leer(path.join(STATE_DIR, f));
    if (!st) continue;
    const viva = vivas.get(st.id);
    // Sin proceso vivo y sin noticias en 6 h: se considera cerrada.
    if (!viva && now - st.actualizado > 6 * 3600e3) continue;
    vivas.delete(st.id);
    // Fuera de la lista: las que ya viste (tocadas en el iPad) y las terminadas hace más de 20 min.
    if (st.estado === 'visto' || (st.estado === 'done' && now - st.desde > 20 * 60e3)) continue;
    out.push({ ...st, carpeta: tituloApp(st.id) || tituloSesion(st) || path.basename(st.proyecto || (viva && viva.cwd) || st.cwd || '') || 'sesión', app: viva ? viva.entrypoint : null });
  }
  // Las sesiones abiertas sin actividad registrada no se muestran: solo interesa lo que trabaja, espera o acaba de terminar.
  const orden = { waiting: 0, done: 1, working: 2, idle: 3 };
  return out.sort((a, b) => orden[a.estado] - orden[b.estado] || a.desde - b.desde);
}

// Tiempo trabajando con Claude: sale de actividad.log, que escribe hook.js (funciona en la app y en la terminal).
// Una sesión trabaja desde un evento "working" hasta el siguiente evento distinto. Si pasan más de 10 minutos
// sin noticias, se da por parada en el último evento. Las sesiones en paralelo suman cada una su tiempo.
const ACTIVIDAD = path.join(STATE_DIR, 'actividad.log');
const HUECO = 10 * 60e3;
let tiempoCache = { t: 0, v: null };
function tiempo() {
  const ahora = Date.now();
  if (ahora - tiempoCache.t < 15e3) return tiempoCache.v;
  let lineas = [];
  try { lineas = fs.readFileSync(ACTIVIDAD, 'utf8').split('\n').filter(Boolean); } catch {}
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  const corte = lunes.getTime() - 86400e3; // se guarda un día más por las sesiones que cruzan la medianoche
  const ev = lineas.map((l) => l.split(' ')).filter((p) => p.length === 3 && Number(p[2]) >= corte);
  // Recorta el fichero de vez en cuando para que no crezca.
  if (lineas.length > ev.length + 500) try { fs.writeFileSync(ACTIVIDAD, ev.map((p) => p.join(' ')).join('\n') + '\n'); } catch {}
  const porSesion = new Map();
  for (const [id, estado, t] of ev) { if (!porSesion.has(id)) porSesion.set(id, []); porSesion.get(id).push([estado, Number(t)]); }
  // dias: lo trabajado cada día de esta semana, de lunes a domingo (para las barras de la semana).
  const r = { hoy: 0, semana: 0, sesionesHoy: 0, sesionesSemana: 0, ahora: 0, dias: [0, 0, 0, 0, 0, 0, 0] };
  const inicios = Array.from({ length: 8 }, (_, k) => { const d = new Date(lunes); d.setDate(lunes.getDate() + k); return d.getTime(); });
  const sumar = (de, a) => {
    r.semana += Math.max(0, a - Math.max(de, lunes.getTime()));
    r.hoy += Math.max(0, a - Math.max(de, hoy.getTime()));
    for (let k = 0; k < 7; k++) r.dias[k] += Math.max(0, Math.min(a, inicios[k + 1]) - Math.max(de, inicios[k]));
  };
  for (const lista of porSesion.values()) {
    lista.sort((x, y) => x[1] - y[1]);
    let desde = null, ultimo = null, hoyS = false, semS = false;
    for (const [estado, t] of lista) {
      if (desde != null && t - ultimo > HUECO) { sumar(desde, ultimo); desde = null; }
      if (estado === 'working') { if (desde == null) desde = t; ultimo = t; if (t >= hoy) hoyS = true; if (t >= lunes) semS = true; }
      else if (desde != null) { sumar(desde, t); desde = null; }
    }
    if (desde != null) { const fin = ahora - ultimo > HUECO ? ultimo : ahora; sumar(desde, fin); if (fin === ahora) r.ahora++; }
    r.sesionesHoy += hoyS; r.sesionesSemana += semS;
  }
  tiempoCache = { t: ahora, v: r };
  return r;
}

function estado() {
  return {
    ahora: Date.now(),
    pc: { so: process.platform, cpu: cpuPct, cpuTemp, gpu, net, ping, disco: disco(), ram: Math.round(100 * (1 - os.freemem() / os.totalmem())), ramTotal: Math.round(os.totalmem() / 1073741824), uptime: os.uptime() },
    sesiones: sesiones(),
    tiempo: tiempo(),
    panel: panel(),
    media,
    vol,
    audio: { ...audio, apps: audio.apps.map(({ pids, ...a }) => a) },
    atajos: cfg().atajos.map(({ id, nombre, icono, imagen, color, zoom, insignia, pagina, puerto }) => {
      const v = puerto ? vivos.get(id) : null;
      const vivo = v ? (v.cambiando ? 'cambiando' : v.on ? 'on' : 'off') : undefined;
      return { id, nombre, icono, imagen, color, zoom, insignia, pagina: pagina || 1, vivo };
    }),
  };
}

// ---------- Direcciones y avisos ----------
// Direcciones por las que se llega a este PC: primero la red de casa y al final Tailscale (100.64.0.0/10), si está instalado.
const esTailscale = (ip) => /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip);
function direcciones() {
  return Object.entries(os.networkInterfaces())
    // Fuera las redes virtuales: Hyper-V, VirtualBox, VMware y WSL en Windows; Docker, Podman, libvirt y LXC en Linux.
    .filter(([n]) => !/vethernet|virtualbox|vmware|wsl|^docker|^br-|^veth|^virbr|^lxc|^lxd|^podman|^cni|^flannel|^vboxnet|^vmnet/i.test(n))
    .flatMap(([, l]) => l).filter((n) => n.family === 'IPv4' && !n.internal && !n.address.startsWith('169.254.'))
    .map((n) => n.address).sort((a, b) => esTailscale(a) - esTailscale(b));
}

// Avisos: un cliente (por ejemplo una app del móvil) deja abierta /api/avisos y el PC le escribe solo cuando cambia la lista de sesiones que esperan.
const oyentes = new Set();
const esperando = () => JSON.stringify(sesiones().filter((s) => s.estado === 'waiting').map((s) => ({ id: s.id, nombre: s.carpeta, mensaje: s.mensaje || '', desde: s.desde })));
let ultimoAviso = '';
const avisar = (txt) => oyentes.forEach((r) => r.write(txt));
setInterval(() => {
  if (!oyentes.size) return;
  const a = esperando();
  if (a !== ultimoAviso) { ultimoAviso = a; avisar(`data: ${a}\n\n`); }
}, 2000);
setInterval(() => avisar(': sigo aquí\n\n'), 4 * 60e3);

// ---------- HTTP ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.apk': 'application/vnd.android.package-archive' };
const MEDIA = ['playpause', 'next', 'prev'];

// Atajos editados desde el panel. Solo se aceptan "abrir" y "teclas": un "comando" nuevo podría ejecutar
// cualquier cosa en el PC, así que los comandos solo se escriben a mano en config.json y aquí se conservan tal cual.
function guardarAtajos(lista) {
  if (!Array.isArray(lista) || lista.length > 48) return 'Lista no válida';
  const c = cfg(), antes = new Map(c.atajos.map((a) => [a.id, a]));
  const usados = new Set(), nuevos = [];
  for (const x of lista) {
    const previo = x && antes.get(x.id);
    if (previo && previo.tipo === 'comando') { nuevos.push(previo); usados.add(previo.id); continue; }
    if (!x || !['abrir', 'teclas'].includes(x.tipo)) return 'Tipo no válido';
    const nombre = String(x.nombre || '').trim().slice(0, 40), valor = String(x.valor || '').trim().slice(0, 500);
    if (!nombre || !valor) return 'Cada atajo necesita nombre y destino';
    if (x.tipo === 'teclas' && !/^[a-z0-9]+(\+[a-z0-9]+)*$/i.test(valor)) return 'Teclas no válidas en ' + nombre;
    let id = String(x.id || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40) || nombre.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'atajo';
    while (usados.has(id)) id += '-2';
    usados.add(id);
    const icono = /^[a-z0-9-]{1,40}$/.test(x.icono || '') ? x.icono : 'square';
    // Lo que el panel no edita (imagen, zoom, página...) se conserva del atajo anterior.
    nuevos.push({ ...(previo || {}), id, nombre, icono, tipo: x.tipo, valor });
  }
  c.atajos = nuevos;
  fs.writeFileSync(CFG_FILE, JSON.stringify(c, null, 2));
  return null;
}
// Ajustes elegidos en el propio panel: temática, qué ocupa la tarjeta grande y qué agentes se conectan.
// También la lista de tareas y el cronómetro, que viven aquí para verse igual desde cualquier pantalla.
const TEMAS = ['coches', 'calma', 'tech'], TARJETAS = ['tiempo', 'tareas', 'crono'], AGENTES = ['claude', 'codex'];
function panel() {
  const c = cfg(), p = c.panel || {};
  return {
    tema: TEMAS.includes(p.tema) ? p.tema : null,
    tarjeta: TARJETAS.includes(p.tarjeta) ? p.tarjeta : 'tiempo',
    idioma: ['es', 'en'].includes(p.idioma) ? p.idioma : 'auto',
    agentes: Array.isArray(p.agentes) && p.agentes.length ? p.agentes.filter((a) => AGENTES.includes(a)) : ['claude'],
    tareas: Array.isArray(c.tareas) ? c.tareas : [],
    crono: c.crono && typeof c.crono === 'object' ? c.crono : { inicio: null, acumulado: 0 },
  };
}
function guardarPanel(x) {
  if (!x || typeof x !== 'object') return 'Ajustes no válidos';
  const c = cfg(), p = c.panel || {}, antes = JSON.stringify(panel().agentes);
  if ('tema' in x) { if (!TEMAS.includes(x.tema)) return 'Temática no válida'; p.tema = x.tema; }
  if ('tarjeta' in x) { if (!TARJETAS.includes(x.tarjeta)) return 'Tarjeta no válida'; p.tarjeta = x.tarjeta; }
  if ('idioma' in x) { if (!['auto', 'es', 'en'].includes(x.idioma)) return 'Idioma no válido'; p.idioma = x.idioma; }
  if ('agentes' in x) {
    const a = Array.isArray(x.agentes) ? AGENTES.filter((n) => x.agentes.includes(n)) : [];
    if (!a.length) return 'Elige al menos un agente';
    p.agentes = a;
  }
  if ('tareas' in x) {
    if (!Array.isArray(x.tareas) || x.tareas.length > 60) return 'Lista no válida';
    c.tareas = x.tareas.map((t, i) => ({ id: String(t && t.id || Date.now() + '-' + i).replace(/[^a-z0-9-]/gi, '').slice(0, 30), texto: String(t && t.texto || '').trim().slice(0, 120), hecha: !!(t && t.hecha) })).filter((t) => t.texto);
  }
  if ('crono' in x) {
    const k = x.crono || {};
    c.crono = { inicio: Number.isFinite(k.inicio) ? k.inicio : null, acumulado: Math.max(0, Number(k.acumulado) || 0) };
  }
  c.panel = p;
  fs.writeFileSync(CFG_FILE, JSON.stringify(c, null, 2));
  // Si cambian los agentes, configurar.js pone o quita los hooks de cada uno (solo los de este panel).
  if (JSON.stringify(p.agentes || ['claude']) !== antes) require('child_process').execFile(process.execPath, [path.join(ROOT, 'configurar.js'), '--sin-arranque', '--agentes', p.agentes.join(',')], () => {});
  return null;
}
const leerCuerpo = (req) => new Promise((ok) => { let b = ''; req.on('data', (d) => { b += d; if (b.length > 1e5) req.destroy(); }); req.on('end', () => { try { ok(JSON.parse(b)); } catch { ok(null); } }); });

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const ok = url.searchParams.get('t') === TOKEN || (req.headers.cookie || '').includes('t=' + TOKEN);
  const json = (code, data) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); };

  if (url.pathname.startsWith('/api/')) {
    // Sin código: solo dice que aquí hay un panel, para que la app lo encuentre en la wifi si cambia la IP.
    if (url.pathname === '/api/hola') return json(200, { panel: true, nombre: os.hostname() });
    if (!ok) return json(401, { error: 'Falta el código de acceso. Abre la URL completa que muestra el PC.' });
    if (url.pathname === '/api/estado') return json(200, estado());
    if (url.pathname === '/api/conexion') return json(200, { panel: true, nombre: os.hostname(), puerto: cfg().puerto, direcciones: direcciones(), carpeta: ROOT });
    if (url.pathname === '/api/avisos') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
      res.write(`data: ${esperando()}\n\n`);
      oyentes.add(res);
      res.on('error', () => oyentes.delete(res));
      return res.on('close', () => oyentes.delete(res));
    }
    if (url.pathname === '/api/cover') {
      if (!cover) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': cover[0] === 0x3c ? 'image/svg+xml' : 'image/png', 'Cache-Control': 'max-age=86400' });
      return res.end(cover);
    }
    if (url.pathname === '/api/visto' && req.method === 'POST') {
      const id = (url.searchParams.get('id') || '').replace(/[^\w-]/g, '');
      const f = path.join(STATE_DIR, id + '.json');
      const st = leer(f);
      // Solo se apartan las que no están trabajando; el próximo mensaje a esa sesión la vuelve a mostrar.
      if (st && st.estado !== 'working') fs.writeFileSync(f, JSON.stringify({ ...st, estado: 'visto', desde: Date.now() }));
      return json(200, { ok: !!st });
    }
    if (url.pathname === '/api/seek' && req.method === 'POST') {
      const s = Math.max(0, Number(url.searchParams.get('s')) || 0);
      if (media.hay) Object.assign(media, { pos: s, medido: Date.now() });
      pedir('seek', s);
      return json(200, { ok: true });
    }
    if (url.pathname === '/api/vol' && req.method === 'POST') {
      const v = Math.max(0, Math.min(100, Number(url.searchParams.get('v')) || 0));
      vol = { vol: v, mute: false };
      pedir('setvol', v);
      return json(200, { ok: true });
    }
    if (url.pathname === '/api/salida' && req.method === 'POST') {
      const id = url.searchParams.get('id');
      // Vale para salidas y entradas: Windows elige la lista por el propio dispositivo.
      const lista = [audio.salidas, audio.entradas || []].find((l) => l.some((s) => s.id === id));
      if (!lista) return json(404, { error: 'dispositivo desconocido' });
      lista.forEach((s) => (s.actual = s.id === id));
      pedir('usar', id);
      return json(200, { ok: true });
    }
    if (url.pathname === '/api/mic' && req.method === 'POST') {
      audio.micMute = !audio.micMute;
      pedir('micmute').then((r) => r && !r.error && (audio.micMute = r.micMute));
      return json(200, { ok: true });
    }
    if (url.pathname === '/api/app' && req.method === 'POST') {
      const a = audio.apps.find((x) => x.id === url.searchParams.get('id'));
      if (!a) return json(404, { error: 'app desconocida' });
      const v = url.searchParams.get('v'), m = url.searchParams.get('m');
      const vn = v === null ? '' : Math.max(0, Math.min(100, Number(v) || 0));
      if (vn !== '') a.vol = vn;
      if (m !== null) a.mute = m === '1';
      pedir('setapp', a.pids.join(',') + '|' + vn + '|' + (m === null ? '' : m === '1' ? 1 : 0));
      return json(200, { ok: true });
    }
    if (url.pathname === '/api/appicon') {
      const b = iconosApp.get(url.searchParams.get('id'));
      if (!b) return json(404, {});
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=86400' });
      return res.end(b);
    }
    if (url.pathname === '/api/panel') {
      if (req.method === 'GET') return json(200, panel());
      if (req.method === 'POST') return leerCuerpo(req).then((x) => { const e = guardarPanel(x); json(e ? 400 : 200, e ? { error: e } : panel()); });
    }
    if (url.pathname === '/api/atajos') {
      if (req.method === 'GET') return json(200, cfg().atajos.map(({ id, nombre, icono, imagen, tipo, valor }) => ({ id, nombre, icono, imagen, tipo, valor: tipo === 'comando' ? '' : valor })));
      if (req.method === 'PUT') return leerCuerpo(req).then((l) => { const e = guardarAtajos(l); json(e ? 400 : 200, e ? { error: e } : { ok: true }); });
    }
    if (url.pathname === '/api/accion' && req.method === 'POST') {
      const id = url.searchParams.get('id');
      if (id === 'mute') { pedir('mute').then((r) => r && (vol.mute = r.mute)); return json(200, { ok: true }); }
      // En Windows se manda al reproductor que enseña el panel; si no responde, la tecla multimedia de siempre.
      if (MEDIA.includes(id)) {
        if (!WIN) return json(200, { ok: teclas(id) });
        return pedir('ctl', id).then((r) => json(200, { ok: (r && r.ok) || teclas(id) }));
      }
      const a = cfg().atajos.find((x) => x.id === id);
      return a ? accion(a).then((ok) => json(200, { ok, nombre: a.nombre })) : json(404, { error: 'Atajo no encontrado' });
    }
    return json(404, { error: 'No existe' });
  }

  const file = path.join(ROOT, 'public', url.pathname === '/' ? 'index.html' : path.normalize(url.pathname).replace(/^([\\/]\.\.)+/, ''));
  if (!file.startsWith(path.join(ROOT, 'public'))) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('No encontrado'); }
    const head = { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' };
    // La cookie deja entrar al abrir el panel desde la pantalla de inicio del iPad sin el token en la URL.
    if (ok && url.searchParams.get('t')) head['Set-Cookie'] = `t=${TOKEN}; Max-Age=31536000; Path=/; SameSite=Strict`;
    res.writeHead(200, head);
    res.end(data);
  });
}).listen(cfg().puerto, '0.0.0.0', () => {
  console.log(M('Panel listo. Abre en la tablet:', 'Panel ready. Open on your tablet:'));
  direcciones().forEach((ip) => console.log(`  http://${ip}:${cfg().puerto}/?t=${TOKEN}`));
});
