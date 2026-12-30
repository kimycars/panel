// Idioma de los mensajes que el panel escribe en el PC (consola del servidor y de configurar.js).
// Usa el idioma elegido en Personalizar si lo hay; si no, el del sistema: español si está en español, inglés si no.
// Uso: const M = require('./idioma-pc'); console.log(M('Hola', 'Hello'));
const fs = require('fs');
const path = require('path');
function idioma() {
  try { const i = (JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')).panel || {}).idioma; if (i === 'es' || i === 'en') return i; } catch (e) {}
  return /^es\b/i.test(Intl.DateTimeFormat().resolvedOptions().locale || '') ? 'es' : 'en';
}
module.exports = (es, en) => (idioma() === 'es' ? es : en);
