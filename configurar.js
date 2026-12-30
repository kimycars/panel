// Deja el panel listo en este PC o lo quita. Lo lanza el instalador; también sirve a mano.
// Uso: node configurar.js            conecta los agentes y el arranque con el sistema
//      node configurar.js --quitar   deshace lo anterior
//      --sin-arranque                 no toca el arranque con el sistema
//      --agentes claude,codex         qué agentes conectar; a los demás se les quitan los hooks del panel.
//                                     Sin esta opción: Claude Code siempre, y Codex si está instalado (~/.codex).
// Hace copia del fichero de ajustes de cada agente antes de tocarlo y no borra nada que no haya puesto él.
const fs = require('fs');
const path = require('path');
const M = require('./idioma-pc');
const os = require('os');

const DIR = __dirname;
const NODE = process.execPath.replace(/\\/g, '/');
const CLAUDE = path.join(os.homedir(), '.claude');
const AJUSTES = path.join(CLAUDE, 'settings.json');
const ESTADO = path.join(CLAUDE, 'panel-state');
const quitar = process.argv.includes('--quitar');
const sinArranque = process.argv.includes('--sin-arranque'); // solo conecta Claude Code
const MIO = path.join(DIR, 'hook.js').replace(/\\/g, '/'); // así se reconocen los hooks que puso esta copia del panel
const q = (p) => '"' + p.replace(/\\/g, '/') + '"';
const HOOKS = { UserPromptSubmit: 'working', PostToolUse: 'working', Notification: 'waiting', Stop: 'done', SessionEnd: 'end' };
// Codex usa casi los mismos eventos; la espera es PermissionRequest (cuando va a pedir permiso).
const CODEX = path.join(os.homedir(), '.codex');
const AJUSTES_CODEX = path.join(CODEX, 'hooks.json');
const HOOKS_CODEX = { UserPromptSubmit: 'working', PostToolUse: 'working', PermissionRequest: 'waiting', Stop: 'done', SessionEnd: 'end' };
const iAg = process.argv.indexOf('--agentes');
const elegidos = iAg > 0 ? String(process.argv[iAg + 1] || '').split(',') : ['claude', ...(fs.existsSync(CODEX) ? ['codex'] : [])];

function leerAjustes(f = AJUSTES) {
  if (!fs.existsSync(f)) return {};
  const texto = fs.readFileSync(f, 'utf8');
  try { return JSON.parse(texto); } catch { console.error(M('No se ha podido leer ' + f + ' (no es JSON válido). No se ha tocado nada.', 'Could not read ' + f + ' (not valid JSON). Nothing was changed.')); process.exit(1); }
}

// Pone (o quita) los hooks de este panel en un fichero de ajustes con el formato { hooks: { Evento: [{ hooks: [...] }] } }.
function ponerHooks(f, eventos, agente, fuera) {
  const s = leerAjustes(f);
  if (fs.existsSync(f)) fs.copyFileSync(f, f + '.antes-del-panel');
  s.hooks = s.hooks || {};
  for (const [evento, estado] of Object.entries(eventos)) {
    const lista = (s.hooks[evento] || []).filter((g) => !(g.hooks || []).some((h) => String(h.command || '').includes(MIO)));
    if (!fuera) lista.push({ hooks: [{ type: 'command', command: q(NODE) + ' ' + q(path.join(DIR, 'hook.js')) + ' ' + estado + ' ' + agente, timeout: 5 }] });
    if (lista.length) s.hooks[evento] = lista; else delete s.hooks[evento];
  }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(s, null, 2));
}

function agentes() {
  fs.mkdirSync(ESTADO, { recursive: true });
  const claudeFuera = quitar || !elegidos.includes('claude');
  ponerHooks(AJUSTES, HOOKS, 'claude', claudeFuera);
  console.log(claudeFuera ? M('Claude Code: sin hooks del panel.', 'Claude Code: panel hooks removed.') : M('Claude Code: conectado.', 'Claude Code: connected.'));
  const codexFuera = quitar || !elegidos.includes('codex');
  if (codexFuera && !fs.existsSync(AJUSTES_CODEX)) return;
  ponerHooks(AJUSTES_CODEX, HOOKS_CODEX, 'codex', codexFuera);
  // Codex no ejecuta un hook nuevo hasta que se aprueba: hay que abrir Codex y aprobarlo en /hooks.
  console.log(codexFuera ? M('Codex: sin hooks del panel.', 'Codex: panel hooks removed.') : M('Codex: conectado. Abre Codex y aprueba los hooks del panel en /hooks.', 'Codex: connected. Open Codex and approve the panel hooks in /hooks.'));
}

// Mac: un LaunchAgent que arranca el panel al entrar y lo vuelve a abrir si se cae.
function arranqueMac() {
  const f = path.join(os.homedir(), 'Library', 'LaunchAgents', 'com.kimycars.panel.plist');
  const { execFileSync } = require('child_process');
  try { execFileSync('launchctl', ['unload', f], { stdio: 'ignore' }); } catch {}
  if (quitar) { fs.rmSync(f, { force: true }); return console.log(M('Arranque con el Mac: quitado.', 'Start with the Mac: removed.')); }
  const x = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.kimycars.panel</string>
  <key>ProgramArguments</key><array><string>${x(process.execPath)}</string><string>server.js</string></array>
  <key>WorkingDirectory</key><string>${x(DIR)}</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
</dict></plist>
`);
  try { execFileSync('launchctl', ['load', f]); } catch {}
  console.log(M('Arranque con el Mac: listo.', 'Start with the Mac: done.'));
}

// Linux: una entrada en ~/.config/autostart, que abren al entrar los escritorios habituales (GNOME, KDE, XFCE…).
function arranqueLinux() {
  const f = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'autostart', 'panel.desktop');
  if (quitar) { fs.rmSync(f, { force: true }); return console.log(M('Arranque con el sistema: quitado.', 'Start with the system: removed.')); }
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, ['[Desktop Entry]', 'Type=Application', 'Name=Panel', 'Comment=Panel para la tablet (lo creó configurar.js)',
    `Exec=sh -c 'cd "${DIR}" && exec "${process.execPath}" server.js'`, 'X-GNOME-Autostart-enabled=true', 'NoDisplay=true', ''].join('\n'));
  console.log(M('Arranque con el sistema: listo.', 'Start with the system: done.'));
}

function arranque() {
  if (process.platform === 'darwin') return arranqueMac();
  if (process.platform !== 'win32') return arranqueLinux();
  const inicio = path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'panel.vbs');
  if (quitar) { fs.rmSync(inicio, { force: true }); return console.log(M('Arranque con Windows: quitado.', 'Start with Windows: removed.')); }
  fs.writeFileSync(inicio, [
    "' Arranca el panel sin ventana al entrar en Windows. Lo creó configurar.js; bórralo para que no arranque.",
    'Set sh = CreateObject("WScript.Shell")',
    'sh.CurrentDirectory = "' + DIR + '"',
    'sh.Run """' + process.execPath + '"" server.js", 0, False',
  ].join('\r\n'));
  console.log(M('Arranque con Windows: listo.', 'Start with Windows: done.'));
}

agentes();
if (!sinArranque) arranque();
