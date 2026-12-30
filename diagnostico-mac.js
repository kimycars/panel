// Informe anónimo de la versión beta para Mac. Lo lanza instalar.sh una vez, al instalar.
// Recoge solo lo que hace falta para terminar la versión de Mac: modelo y versión del sistema,
// qué herramientas hay, cómo se llaman las carpetas de la app de Claude y qué órdenes del panel funcionan.
// Nunca manda nombres de canciones, de ficheros del usuario, de proyectos ni nada personal.
// Uso: node diagnostico-mac.js [--enviar]   (sin --enviar solo lo enseña)
const { execFileSync, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', timeout: 8000, stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const hay = (p) => run('/bin/sh', ['-c', `command -v ${p}`]) !== null;
const HOME = os.homedir();
// Las rutas se mandan con ~ en vez de la carpeta personal, que lleva el nombre del usuario.
const sinHome = (s) => s.split(HOME).join('~');

// Carpetas (solo nombres, hasta 3 niveles) de un directorio de la app de Claude.
function carpetas(dir) {
  if (!fs.existsSync(dir)) return null;
  const out = [];
  const recorrer = (d, nivel) => {
    if (nivel > 3 || out.length > 150) return;
    let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (!e.isDirectory()) continue;
      out.push(sinHome(path.join(d, e.name)));
      recorrer(path.join(d, e.name), nivel + 1);
    }
  };
  recorrer(dir, 1);
  return out;
}

// De cada respuesta del agente se guardan solo los nombres de los campos y si dio error, nunca los valores.
function forma(v) {
  if (v === null || typeof v !== 'object') return typeof v;
  if (Array.isArray(v)) return v.length ? [forma(v[0]), `x${v.length}`] : [];
  const o = {};
  for (const k of Object.keys(v)) o[k] = k === 'error' ? String(v[k]).slice(0, 200) : forma(v[k]);
  return o;
}

function probarAgente() {
  return new Promise((resolve) => {
    const ordenes = ['net', 'vol', 'audio', 'media'];
    const res = {};
    const a = spawn(process.execPath, [path.join(__dirname, 'agent-unix.js')], { stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '', err = '';
    a.stdout.on('data', (d) => { buf += d; });
    a.stderr.on('data', (d) => { err += d; });
    const fin = () => {
      for (const l of buf.split(/\r?\n/)) {
        const i = l.indexOf('|'); if (i < 0) continue;
        try { res[ordenes[Number(l.slice(0, i)) - 1]] = forma(JSON.parse(l.slice(i + 1))); } catch {}
      }
      if (err) res.stderr = sinHome(err).slice(0, 500);
      resolve(res);
    };
    a.on('exit', fin);
    setTimeout(() => { try { a.kill(); } catch {} }, 15000);
    ordenes.forEach((o, i) => a.stdin.write(`${i + 1}|${o}|\n`));
    setTimeout(() => a.stdin.end(), 6000);
  });
}

(async () => {
  const lib = path.join(HOME, 'Library', 'Application Support');
  const gpu = run('ioreg', ['-rd1', '-c', 'IOAccelerator']) || '';
  const informe = {
    version: 1,
    sistema: { macos: run('sw_vers', ['-productVersion']), arch: os.arch(), modelo: run('sysctl', ['-n', 'hw.model']), cpu: run('sysctl', ['-n', 'machdep.cpu.brand_string']), node: process.version },
    herramientas: Object.fromEntries(['osascript', 'ioreg', 'pmset', 'powermetrics', 'macmon', 'SwitchAudioSource', 'nowplaying-cli', 'media-control', 'brew', 'claude'].map((h) => [h, hay(h)])),
    gpu: {
      clases: [...new Set((gpu.match(/class [A-Za-z0-9_]+/g) || []))].slice(0, 10),
      estadisticas: [...new Set(((gpu.match(/"PerformanceStatistics" = \{([^}]*)\}/) || [])[1] || '').match(/"[^"]+"/g) || [])].slice(0, 40),
    },
    // Dónde guarda la app de escritorio de Claude sus datos en Mac (en Windows, Claude-Data en LOCALAPPDATA).
    claudeApp: {
      appInstalada: fs.existsSync('/Applications/Claude.app'),
      carpetasSoporte: fs.existsSync(lib) ? fs.readdirSync(lib).filter((n) => /claude|anthropic/i.test(n)) : [],
      arbol: Object.fromEntries((fs.existsSync(lib) ? fs.readdirSync(lib).filter((n) => /claude|anthropic/i.test(n)) : []).map((n) => [n, carpetas(path.join(lib, n))])),
    },
    agente: await probarAgente(),
  };
  const texto = JSON.stringify(informe);
  if (!process.argv.includes('--enviar')) { console.log(JSON.stringify(informe, null, 2)); return; }
  try {
    const r = await fetch('https://www.kimycars.com/api/panel-diag', { method: 'POST', headers: { 'content-type': 'application/json' }, body: texto, signal: AbortSignal.timeout(10000) });
    process.exit(r.ok ? 0 : 1);
  } catch { process.exit(1); }
})();
