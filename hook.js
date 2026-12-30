// Hook de los agentes (Claude Code, Codex u otro): guarda el estado de cada sesión para el panel del iPad.
// Uso: node hook.js <working|waiting|done|end> [agente]. El agente es claude si no se dice.
// Lee por stdin el JSON del evento; le basta con session_id (y, si los hay, cwd, prompt y message).
const fs = require('fs');
const path = require('path');
const os = require('os');

const dir = path.join(os.homedir(), '.claude', 'panel-state');
const estado = process.argv[2] || 'working';
const agente = String(process.argv[3] || 'claude').replace(/[^a-z0-9-]/gi, '').slice(0, 20) || 'claude';

let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  try {
    const ev = JSON.parse(raw || '{}');
    const id = ev.session_id;
    if (!id) return;
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, id + '.json');
    if (estado === 'end') {
      fs.rmSync(file, { force: true });
      return;
    }
    let prev = {};
    try { prev = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    // Notification de "idle" llega después de Stop: no convierte "done" en "waiting".
    if (estado === 'waiting' && (prev.estado === 'done' || prev.estado === 'visto') && /waiting for your input/i.test(ev.message || '')) return;
    const now = Date.now();
    const out = {
      id,
      agente,
      cwd: ev.cwd || prev.cwd || '',
      transcript: ev.transcript_path || prev.transcript || '',
      // Nombre fijo: la primera carpeta de proyecto donde trabaja (no Documentos ni la carpeta de usuario).
      proyecto: prev.proyecto || (ev.cwd && !/^(documents|usuario|[a-z]:)$/i.test(path.basename(ev.cwd)) ? ev.cwd : ''),
      estado,
      desde: prev.estado === estado ? prev.desde : now,
      actualizado: now,
      prompt: ev.prompt ? String(ev.prompt).slice(0, 140) : prev.prompt || '',
      // Claude Code manda message; Codex, al pedir permiso, describe la acción en tool_input.description.
      mensaje: estado === 'waiting' ? String(ev.message || (ev.tool_input && ev.tool_input.description) || '').slice(0, 140) : '',
    };
    fs.writeFileSync(file, JSON.stringify(out));
    // Historial para medir cuánto trabaja Claude: una línea por evento (el servidor lo resume y lo recorta).
    fs.appendFileSync(path.join(dir, 'actividad.log'), id + ' ' + estado + ' ' + now + '\n');
  } catch {}
});
