// Diseños del panel. El panel es uno solo (index.html); cada diseño dice dónde va cada pieza (SITIOS),
// cómo se dibujan los medidores (MEDIDORES) y qué hay detrás (FONDOS). Los colores y formas están en disenos.css.
const DISENOS = [
  ['salpicadero', 'Salpicadero', '#1a0f0a'], ['monoplaza', 'Monoplaza', '#15161b'], ['superdeportivo', 'Superdeportivo', '#0b0c0e'],
  ['hiperdeportivo', 'Hiperdeportivo', '#101215'], ['paisaje', 'Paisaje', '#33225f'], ['habitacion', 'Habitación', '#1d4146'],
  ['jardin', 'Jardín japonés', '#efe7d6'], ['playa', 'Playa al atardecer', '#2c2a5a'],
  ['terminal', 'Terminal retro', '#1a1813'], ['nave', 'Nave espacial', '#02040b'], ['neon', 'Ciberpunk', '#0b0014'], ['plano', 'Plano técnico', '#0e3765'],
];
// Temáticas: quien instala elige una al empezar y el panel solo pasa por sus cuatro diseños. Sin elegir, salen todos.
const TEMAS = {
  coches: ['Coches', ['salpicadero', 'monoplaza', 'superdeportivo', 'hiperdeportivo']],
  calma: ['Calma', ['paisaje', 'habitacion', 'jardin', 'playa']],
  tech: ['Tech', ['terminal', 'nave', 'neon', 'plano']],
};
// Nombres en el idioma del panel (idioma.js).
for (const d of DISENOS) d[1] = tr(d[1]);
for (const k in TEMAS) TEMAS[k][0] = tr(TEMAS[k][0]);
const TODOS = DISENOS.slice();
// Lo elegido en Personalizar, guardado también en este aparato para montar el panel sin esperar al PC.
// Si el PC dice otra cosa, index.html lo guarda y recarga (pintarAgentes).
const PREF = (() => { try { return JSON.parse(localStorage.getItem('panelPref')) || {}; } catch (e) { return {}; } })();
if (TEMAS[PREF.tema]) { const s = TEMAS[PREF.tema][1]; for (let i = DISENOS.length - 1; i >= 0; i--) if (!s.includes(DISENOS[i][0])) DISENOS.splice(i, 1); }
// Rótulos que algunos fondos llevan dibujados: el nombre del agente y el de la tarjeta grande.
const AGENTE = (() => { const a = PREF.agentes || ['claude']; return a.length > 1 ? tr('agentes') : a[0] === 'codex' ? 'codex' : 'claude'; })();
const AG = AGENTE.toUpperCase(), TARJ = ['tareas', 'crono'].includes(PREF.tarjeta) ? PREF.tarjeta : 'tiempo';
const rotulo = (tiempo, tareas, crono) => ({ tiempo, tareas, crono })[TARJ];
const ANCHO = 1180, ALTO = 820; // lienzo del iPad en horizontal; se escala a la pantalla

// ---------- Dónde va cada pieza en horizontal: [x, y, ancho, alto (0: el del texto), tamaño de letra] ----------
// Una pieza que no está en la lista no se enseña en ese diseño. El salpicadero usa la rejilla de index.html.
const PIEZAS = {
  pReloj: '.cuadro > .placa', hora: '.hora', fecha: '.date', sys: '.sys', cpu: '.g-cpu', gpu: '.g-gpu', ram: '.g-ram', red: '.g-red', luces: '.luces',
  pNp: '.np > .placa', pDial: '.dial > .placa', cover: '.cover', titulo: '.title', artista: '.artist', circuito: '.circuito', seek: '.seek', tiempos: '.times',
  metal: '.metal', pista: '.pista-nombre', garaje: '.a-garaje', prev: '.c-prev', play: '.c-play', next: '.c-next', pVol: '.vol > .placa', mando: '.mando', mute: '.b-mute', mic: '.b-mic', mezcla: '.b-mezcla',
  pTiles: '.tiles > .placa', pager: '.pager', dots: '.dots', pClaude: '.claude > .placa', claude: '.cl-top', lista: '.list', radio: '.radio', nota: '.hint',
  pPlan: '.plan > .placa', plan: '.plan .top', marcador: '.marcador', reinicio: '.reinicio', limites: '.limites', semana: '.semana',
};
const SITIOS = {
  monoplaza: {
    pReloj: [20, 20, 316, 126], hora: [44, 20, 280, 86, 88], fecha: [46, 106, 280, 28, 18], pClaude: [20, 154, 316, 36], claude: [32, 154, 296, 36, 20], lista: [20, 194, 316, 214], nota: [20, 410, 316, 22],
    radio: [20, 436, 316, 142], sys: [24, 596, 308, 24, 16], luces: [442, 12, 300, 34], garaje: [500, 52, 184, 584, 19],
    cpu: [390, 119, 84, 122], gpu: [710, 119, 84, 122], ram: [390, 459, 84, 122], red: [710, 459, 84, 122],
    cover: [848, 18, 60, 60], titulo: [918, 14, 242, 36, 28], artista: [918, 52, 242, 24, 17], circuito: [848, 80, 312, 178], tiempos: [848, 262, 312, 22, 20], pista: [930, 250, 148, 40, 17], seek: [848, 278, 312, 34],
    prev: [848, 316, 92, 54, 27], play: [946, 316, 116, 54, 29], next: [1068, 316, 92, 54, 27], mando: [848, 378, 162, 46, 22], mute: [1016, 378, 44, 46], mic: [1066, 378, 44, 46], mezcla: [1116, 378, 44, 46],
    pPlan: [848, 434, 312, 34], plan: [858, 434, 294, 34, 19], marcador: [848, 474, 104, 104], reinicio: [848, 580, 104, 48, 14], limites: [960, 474, 200, 162],
    pTiles: [0, 640, 1180, 180], pager: [16, 654, 1148, 142], dots: [490, 802, 200, 8],
  },
  superdeportivo: {
    cpu: [300, 137, 277, 280], gpu: [602, 137, 277, 280], sys: [449, 148, 280, 22, 16], hora: [449, 176, 280, 104, 106], fecha: [449, 282, 280, 26, 22], marcador: [533, 312, 114, 114],
    cover: [131, 118, 190, 88], titulo: [128, 209, 124, 0, 17], artista: [106, 258, 136, 20, 15], seek: [88, 281, 146, 30], tiempos: [95, 309, 138, 16, 16], prev: [122, 334, 69.3, 60, 26], next: [205, 334, 69.3, 60, 26],
    mando: [20, 152, 156, 322, 20], mute: [126, 564, 62, 47, 13], mic: [190, 564, 60, 47, 13], mezcla: [252, 564, 68, 47, 13],
    play: [528, 482, 124, 156, 22], ram: [370, 517, 132, 116], red: [678, 517, 132, 116],
    pClaude: [854, 118, 206, 46], claude: [892, 139, 140, 24, 19], lista: [846, 168, 310, 280], pPlan: [318, 10, 544, 92], limites: [350, 16, 480, 82], plan: [848, 566, 184, 24, 17], reinicio: [848, 591, 184, 22, 16],
    pager: [16, 662, 1148, 142], dots: [490, 806, 200, 8],
  },
  hiperdeportivo: {
    cpu: [412, 201, 356, 356], gpu: [412, 201, 356, 356], ram: [412, 201, 356, 356], red: [412, 201, 356, 356], sys: [500, 388, 180, 18, 12.5], hora: [470, 296, 240, 64, 58], fecha: [470, 362, 240, 24, 15],
    mando: [84, 278, 276, 44, 18], mute: [84, 332, 86, 46], mic: [179, 332, 86, 46], mezcla: [274, 332, 86, 46],
    cover: [86, 414, 80, 80], titulo: [180, 412, 196, 0, 18], artista: [180, 464, 206, 22, 14], seek: [98, 494, 296, 32], tiempos: [98, 522, 296, 18, 14], prev: [112, 538, 72, 50, 26], play: [230, 538, 50, 50, 24], next: [326, 538, 72, 50, 26],
    marcador: [832, 298, 88, 88], plan: [832, 266, 248, 22, 14], limites: [934, 306, 146, 72],
    claude: [818, 408, 278, 30, 17], lista: [812, 440, 284, 148],
    pager: [16, 690, 1148, 112], dots: [490, 806, 200, 8],
  },
  paisaje: {
    hora: [44, 24, 520, 150, 148], fecha: [54, 178, 480, 32, 23], sys: [54, 212, 480, 24, 16], marcador: [684, 202, 232, 232], reinicio: [640, 34, 496, 44, 34], limites: [796, 82, 340, 134], plan: [846, 218, 290, 28, 16],
    gpu: [398, 206, 140, 112], cpu: [138, 274, 140, 112], ram: [908, 272, 140, 112], red: [560, 338, 160, 112],
    cover: [44, 528, 130, 130], titulo: [194, 518, 414, 36, 28], artista: [194, 554, 414, 24, 17], seek: [194, 574, 414, 34], tiempos: [194, 602, 414, 18, 14], prev: [190, 630, 48, 48, 25], play: [244, 624, 60, 60, 26], next: [310, 630, 48, 48, 25],
    mando: [370, 631, 92, 46, 18], mute: [470, 632, 44, 44], mic: [517, 632, 44, 44], mezcla: [564, 632, 44, 44],
    claude: [648, 512, 488, 30, 19], lista: [630, 546, 524, 156], pager: [44, 704, 1092, 88], dots: [490, 800, 200, 8],
  },
  habitacion: {
    hora: [76, 58, 330, 106, 104], fecha: [76, 164, 330, 28, 20], sys: [76, 196, 330, 22, 15], cpu: [498, 48, 112, 176], gpu: [664, 48, 112, 176], ram: [830, 48, 112, 176], red: [996, 48, 112, 176],
    cover: [42, 448, 152, 152], titulo: [254, 430, 188, 24, 20], artista: [254, 454, 188, 18, 14], tiempos: [254, 472, 188, 15, 13], seek: [254, 484, 188, 22], prev: [242, 509, 42, 44, 24], play: [286, 509, 44, 44, 23], next: [332, 509, 42, 44, 24],
    mando: [380, 516, 76, 76, 20], mute: [242, 556, 42, 42], mic: [287, 556, 42, 42], mezcla: [332, 556, 42, 42],
    claude: [496, 286, 288, 32, 19], lista: [492, 320, 296, 188], nota: [492, 512, 296, 20], marcador: [842, 258, 88, 88], reinicio: [834, 352, 104, 36, 13], plan: [938, 246, 184, 22, 15], limites: [938, 269, 184, 124],
    pager: [34, 654, 1112, 136], dots: [490, 800, 200, 8],
  },
  // Jardín japonés: arena rastrillada, piedras y sol rojo; tarjetas de papel.
  jardin: {
    hora: [56, 40, 420, 128, 120], fecha: [64, 172, 400, 28, 20], sys: [64, 204, 400, 22, 15],
    cpu: [470, 38, 104, 132], gpu: [580, 38, 104, 132], ram: [690, 38, 104, 132], red: [800, 38, 104, 132],
    pNp: [56, 250, 368, 312], cover: [80, 296, 88, 88], titulo: [184, 294, 220, 0, 22], artista: [184, 352, 220, 22, 15],
    seek: [80, 394, 320, 28], tiempos: [80, 420, 320, 18, 13], prev: [80, 448, 96, 48, 24], play: [184, 448, 112, 48, 26], next: [304, 448, 96, 48, 24],
    mando: [80, 506, 176, 40, 17], mute: [264, 506, 40, 40], mic: [312, 506, 40, 40], mezcla: [360, 506, 40, 40],
    pClaude: [466, 250, 308, 312], claude: [486, 262, 268, 30, 14], lista: [474, 298, 292, 232], nota: [474, 532, 292, 22],
    pPlan: [816, 250, 308, 312], plan: [836, 262, 268, 30, 14], limites: [836, 298, 268, 132], marcador: [910, 436, 120, 120],
    pager: [24, 700, 1132, 98], dots: [490, 806, 200, 8],
  },
  // Playa al atardecer: cristal sobre el cielo, todo redondo.
  playa: {
    hora: [290, 50, 600, 140, 132], fecha: [290, 196, 600, 28, 20], sys: [290, 228, 600, 22, 15],
    pReloj: [40, 50, 260, 268], cpu: [60, 98, 220, 44], gpu: [60, 150, 220, 44], ram: [60, 202, 220, 44], red: [60, 254, 220, 44],
    pVol: [40, 334, 260, 130], mando: [60, 354, 220, 44, 17], mute: [60, 410, 66, 40], mic: [137, 410, 66, 40], mezcla: [214, 410, 66, 40],
    pPlan: [880, 50, 260, 178], plan: [900, 62, 220, 26, 14], limites: [900, 94, 220, 126],
    pClaude: [880, 244, 260, 254], claude: [900, 256, 220, 28, 14], lista: [884, 290, 252, 200],
    pNp: [290, 520, 600, 158], cover: [312, 538, 68, 68], titulo: [396, 538, 326, 0, 20], artista: [396, 586, 326, 20, 15],
    prev: [736, 548, 42, 48, 22], play: [782, 542, 60, 60, 26], next: [846, 548, 42, 48, 22], seek: [312, 620, 556, 26], tiempos: [312, 646, 556, 16, 13],
    pager: [40, 704, 1100, 88], dots: [490, 800, 200, 8],
  },
  // Terminal retro: monitor de fósforo verde con paneles de tmux (marcos y títulos en el fondo).
  terminal: {
    hora: [42, 70, 540, 126, 132], sys: [42, 202, 540, 30, 26],
    cpu: [612, 58, 512, 40], gpu: [612, 102, 512, 40], ram: [612, 146, 512, 40], red: [612, 190, 512, 40],
    claude: [46, 284, 564, 30, 25], lista: [40, 318, 576, 214], limites: [46, 546, 564, 78],
    artista: [662, 282, 460, 26, 25], titulo: [662, 312, 460, 0, 30], cover: [662, 384, 130, 130],
    mando: [808, 392, 314, 36, 24], mute: [808, 442, 98, 40], mic: [914, 442, 98, 40], mezcla: [1020, 442, 102, 40],
    seek: [662, 528, 460, 26], tiempos: [662, 556, 460, 24, 24], prev: [662, 588, 140, 38, 26], play: [810, 588, 164, 38, 26], next: [982, 588, 140, 38, 26],
    fecha: [640, 652, 500, 28, 24], pager: [36, 690, 1108, 96], dots: [490, 796, 200, 6],
  },
  // Nave espacial: cabina con el visor arriba y tres pantallas abajo (cristal, marcos y botones del bisel en el fondo).
  nave: {
    cpu: [240, 36, 700, 420], gpu: [240, 36, 700, 420], ram: [240, 36, 700, 420], red: [96, 386, 220, 26],
    hora: [440, 186, 300, 80, 70], fecha: [440, 268, 300, 22, 13], sys: [96, 414, 300, 18, 11],
    mando: [826, 404, 150, 28, 13], mute: [984, 402, 32, 32], mic: [1022, 402, 32, 32], mezcla: [1060, 402, 32, 32],
    lista: [60, 520, 296, 138],
    titulo: [452, 520, 280, 0, 19], artista: [452, 546, 280, 18, 14], seek: [452, 572, 280, 16], tiempos: [452, 590, 280, 14, 11],
    prev: [470, 608, 60, 44, 20], play: [560, 608, 64, 44, 22], next: [654, 608, 60, 44, 20],
    limites: [836, 522, 172, 132], semana: [1016, 530, 102, 124],
    pager: [24, 702, 1132, 96], dots: [490, 806, 200, 8],
  },
  // Ciberpunk: ciudad bajo la lluvia; los paneles de esquinas cortadas y sus pestañas van en el fondo.
  neon: {
    hora: [36, 24, 600, 140, 136], fecha: [42, 168, 580, 28, 22], sys: [42, 206, 580, 22, 14],
    cpu: [662, 70, 460, 30], gpu: [662, 104, 460, 30], ram: [662, 138, 460, 30], red: [662, 172, 460, 30],
    lista: [58, 300, 392, 140],
    limites: [506, 294, 216, 96], semana: [506, 396, 216, 46],
    cover: [786, 292, 60, 60], titulo: [858, 292, 262, 0, 20], artista: [858, 338, 262, 16, 13], seek: [786, 364, 334, 16], tiempos: [786, 382, 334, 14, 12],
    prev: [786, 404, 70, 40, 20], play: [862, 404, 80, 40, 22], next: [948, 404, 70, 40, 20],
    mando: [786, 456, 190, 36, 14], mute: [984, 456, 40, 36], mic: [1030, 456, 40, 36], mezcla: [1076, 456, 42, 36],
    pager: [24, 702, 1132, 96], dots: [490, 806, 200, 8],
  },
  // Plano técnico: lámina azul con cajetín, despiece del PC, detalle de la música y alzado de la semana.
  plano: {
    hora: [46, 74, 360, 128, 128], sys: [46, 212, 350, 20, 13],
    lista: [42, 298, 358, 156],
    cpu: [496, 76, 130, 40], ram: [717, 174, 130, 40], gpu: [472, 416, 130, 40], red: [638, 416, 130, 40],
    fecha: [848, 196, 284, 20, 13],
    cover: [864, 304, 120, 120], titulo: [1014, 292, 126, 0, 15], artista: [1014, 374, 126, 16, 11], seek: [1014, 394, 126, 18], tiempos: [1014, 414, 126, 14, 11],
    prev: [1010, 434, 38, 32, 20], play: [1050, 434, 40, 32, 20], next: [1092, 434, 38, 32, 20],
    limites: [470, 486, 330, 20, 12], semana: [110, 522, 690, 150],
    mando: [856, 520, 268, 40, 15], mute: [856, 576, 84, 44], mic: [948, 576, 84, 44], mezcla: [1040, 576, 84, 44],
    pager: [38, 704, 1104, 80], dots: [490, 792, 200, 6],
  },
};
{
  let css = '';
  for (const d in SITIOS) for (const p in PIEZAS) {
    const s = SITIOS[d][p], sel = '.app.escena[data-d="' + d + '"] ' + PIEZAS[p];
    css += sel + (s ? '{position:absolute;margin:0;left:' + s[0] + 'px;top:' + s[1] + 'px;width:' + s[2] + 'px;height:' + (s[3] ? s[3] + 'px' : 'auto') + ';' + (s[4] ? '--fs:' + s[4] + 'px;' : '') + '}' : '{display:none!important}') + '\n';
  }
  const e = document.createElement('style'); e.textContent = css; document.head.append(e);
}

// ---------- Dibujo ----------
const pt = (r, d) => [(r * Math.sin(d * Math.PI / 180)).toFixed(2), (-r * Math.cos(d * Math.PI / 180)).toFixed(2)];
const linea = (r1, r2, d, color, w) => { const a = pt(r1, d), b = pt(r2, d); return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + color + '" stroke-width="' + w + '"/>'; };
const arco = (r, d1, d2, color, w, extra = '') => { const a = pt(r, d1), b = pt(r, d2); return '<path d="M' + a + ' A' + r + ',' + r + ' 0 ' + (d2 - d1 > 180 ? 1 : 0) + ' 1 ' + b + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" ' + extra + '/>'; };
const texto = (x, y, s, t, cls = '', extra = '') => '<text x="' + x + '" y="' + y + '" font-size="' + t + '" class="' + cls + '" ' + extra + '>' + s + '</text>';
// Caja de los relojes del salpicadero: aro cromado, esfera negra, lo que lleve dentro y el reflejo del cristal.
const reloj = (dentro) => '<circle r="103" fill="url(#cromo)"/><circle r="94.5" fill="#050607"/><circle r="93" fill="url(#esfera)"/>' + dentro +
  '<path d="M-84,-30 A89,89 0 0 1 84,-30 Q0,-62 -84,-30 Z" fill="url(#cristal)" pointer-events="none"/>';
const tambor = (x, y, n, h) => { const w = h * .68; let g = '<g class="tambor">'; for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * (w + 1.2); g += '<rect x="' + (cx - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="1.6"/><text x="' + cx + '" y="' + (y + h * .33) + '" font-size="' + h * .92 + '"></text>'; } return g + '</g>'; };
const ang = (v, max) => -135 + 270 * Math.max(0, Math.min(1, v / max));
const angT = (t) => -62 + 124 * Math.max(0, Math.min(1, (t - 20) / 80));
const RELOJES = {
  gRam: { nombre: 'RAM', max: 100, cada: 20, sub: 10, alto: 80, rojo: 92, unidad: '%' },
  gCpu: { nombre: 'CPU', max: 100, cada: 10, sub: 2, alto: 75, rojo: 92, unidad: '%', temp: [75, 88] },
  gGpu: { nombre: 'GPU', max: 100, cada: 10, sub: 2, alto: 80, rojo: 97, unidad: '%', temp: [72, 83] },
  gNet: { nombre: 'PING', max: 150, cada: 30, sub: 10, alto: 60, rojo: 120, unidad: 'ms' },
};
// Cada medidor devuelve [viewBox, dibujo]. pintarMedidor() mueve lo que encuentre dentro:
// .ag.u y .ag.t (agujas), .lleno (arco o barra de 0 a 100), .sube (nivel de líquido), .segs (segmentos),
// .cifra (valor con unidad), .grados (temperatura).
const etiqueta = (o) => o.nombre === 'PING' ? 'Ping' : o.nombre;
const MEDIDORES = {
  // Reloj de aguja con zona roja; los grandes llevan un termómetro pequeño abajo.
  salpicadero(id, o) {
    const g = !!o.temp; let s = arco(85, ang(o.alto, o.max), ang(o.rojo, o.max), '#c98a1a', 5) + arco(85, ang(o.rojo, o.max), 135, '#d8301c', 5);
    for (let v = 0; v <= o.max; v += o.sub) { const M = v % o.cada === 0; s += linea(88, M ? 76 : 82, ang(v, o.max), '#f0ebdc', M ? 2.4 : 1); }
    for (let v = 0; v <= o.max; v += o.cada) { const p = pt(g ? 64 : 61, ang(v, o.max)); s += texto(p[0], Number(p[1]) + 5.5, v, g ? 16 : 19); }
    s += texto(0, g ? -40 : -27, o.nombre, g ? 12 : 17) + '<g class="uso">' + tambor(0, g ? -26 : 32, 3, 20) + '</g>' + texto(g ? 30 : 0, g ? -22 : 57, o.unidad, g ? 11 : 14);
    if (g) {
      s += '<g class="tmp"><circle cy="56" r="31" fill="#090a0b" stroke="#6a7074" stroke-width="1.4"/><g transform="translate(0 62)">' + arco(26, angT(o.temp[0]), angT(o.temp[1]), '#c98a1a', 3) + arco(26, angT(o.temp[1]), 62, '#d8301c', 3);
      for (let t = 20; t <= 100; t += 20) s += linea(28, 23, angT(t), '#f0ebdc', 1.2);
      s += '<g class="ag t"><path d="M0,-24 L1.6,0 L-1.6,0 Z" fill="#f4532a"/></g><circle r="3.4" fill="url(#buje)"/><text class="grados" y="18" font-size="17"></text></g></g>';
    }
    s += '<g class="ag u"><path d="M0,-80 L3.2,0 L2.2,17 L-2.2,17 L-3.2,0 Z" fill="#f4532a"/></g><circle r="9.5" fill="url(#buje)" stroke="#000" stroke-width=".6"/>';
    return ['-104 -104 208 208', reloj(s)];
  },
  // Al lado de cada rueda: el dato y la barra de desgaste pegada al neumático.
  monoplaza(id, o) {
    const izq = id === 'gCpu' || id === 'gRam', a = 'style="text-anchor:' + (izq ? 'end' : 'start') + '"', x = izq ? 70 : 14, b = izq ? 76 : 2;
    return ['0 0 84 122', '<rect x="' + b + '" y="8" width="6" height="106" rx="3" fill="#0b0c0f" fill-opacity=".8"/><path d="M' + (b + 3) + ',111V11" pathLength="100" class="lleno" stroke-width="6" fill="none"/>' +
      texto(x, 52, '', id === 'gNet' ? 24 : 31, 'cifra', a) + texto(x, 74, etiqueta(o), 18, 'nom', a) + (o.temp ? texto(x, 95, '', 18, 'grados', a) : '')];
  },
  // Medio cuentarrevoluciones paralelo al marco de la foto (pendiente .592, vértice en y = 141,6; medido sobre la imagen). Las dos barras de arriba son la zona roja; RAM y ping van en hexágonos pequeños.
  superdeportivo(id, o, suelto) {
    if (!o.temp && !suelto) {
      // RAM y ping van en un marco regular encima de la consola (versiones/superdeportivo-consola.py); el anillo es paralelo a él, a la misma distancia por los seis lados.
      const p = 'M0,-39.5L' + [0, 1, 2, 3, 4, 5].map((i) => pt(45.6, i * 60 + 30).join()).join('L') + 'Z';
      return ['-66 -58 132 116', '<image href="disenos/marco-hexagono.webp" x="-66" y="-58" width="132" height="116"/><path d="' + p + '" fill="none" stroke="#26262a" stroke-width="5"/><path d="' + p + '" pathLength="100" class="lleno" fill="none" stroke-width="5"/>' + texto(0, 5, '', 30, 'cifra') + texto(0, 25, etiqueta(o), 16, 'nom')];
    }
    if (!o.temp) { const h = (q) => [0, 1, 2, 3, 4, 5].map((i) => pt(q, i * 60 + 30).join()).join(' '); return ['-70 -70 140 140', '<polygon points="' + h(66) + '" fill="#101013" stroke="#3a3a3f" stroke-width="2"/><polygon points="' + h(57) + '" fill="none" stroke="#2b2b2f" stroke-width="7"/><polygon points="' + h(57) + '" pathLength="100" class="lleno" fill="none" stroke-width="7"/>' + texto(0, 8, '', 32, 'cifra') + texto(0, 31, etiqueta(o), 18, 'nom')]; }
    const izq = id === 'gCpu', N = 18, X = (v) => (izq ? v : 277 - v), f = (y) => 8 + Math.abs(y - 141.6) * .592; let s = '<g class="segs">';
    for (let i = 0; i < N; i++) { const y1 = 273.6 - (i + .12) * (264 / N), y2 = y1 - 264 / N + 3.5, w = 34; s += '<polygon' + (i >= N - 2 ? ' class="r"' : '') + ' points="' + [[f(y1), y1], [f(y1) + w, y1], [f(y2) + w, y2], [f(y2), y2]].map((p) => X(p[0]).toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '"/>'; }
    return ['0 0 277 280', s + '</g>' + texto(X(178), 222, '', 44, 'cifra') + texto(X(178), 249, etiqueta(o) + ' <tspan class="grados"></tspan>', 22, 'nom')];
  },
  // Tres anillos concéntricos en la misma esfera; sueltos (en vertical y en el móvil) llevan el dato en el centro.
  hiperdeportivo(id, o, suelto) {
    if (id === 'gNet' && !suelto) return ['-104 -104 208 208', texto(0, 79, '', 13, 'cifra') + texto(0, 89, 'Ping', 9, 'nom')]; // en el hueco que dejan abajo los anillos
    const q = suelto ? 84 : { gGpu: 90, gCpu: 81, gRam: 72 }[id], w = suelto ? 11 : 5.5, x = { gCpu: -34, gGpu: 0, gRam: 34 }[id]; let s = '';
    if (id === 'gGpu' || suelto) for (let i = 0; i <= 60; i++) s += linea(101, i % 6 ? 98 : 95, -130 + i * 260 / 60, i > 50 ? '#ff7a1a' : '#8a949e', i % 6 ? .6 : 1.4);
    s += arco(q, -130, 130, '#22282e', w, 'stroke-linecap="round"') + arco(q, -130, 130, '', w, 'class="lleno" pathLength="100"');
    s += suelto ? texto(0, 10, '', 38, 'cifra') + texto(0, 34, etiqueta(o) + (o.temp ? ' <tspan class="grados"></tspan>' : ''), 17, 'nom') : texto(x, 38, '', 15, 'cifra') + texto(x, 49, etiqueta(o), 9, 'nom') + (o.temp ? texto(x, 60, '', 9, 'grados') : '');
    return ['-104 -104 208 208', s];
  },
  // Una señal clavada en la cima de cada monte.
  paisaje(id, o) { return ['0 0 140 112', texto(70, 40, '', 42, 'cifra') + texto(70, 66, etiqueta(o) + (o.temp ? ', <tspan class="grados"></tspan>' : ''), 17, 'nom') + '<path d="M70,78V110" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>']; },
  // Cuadros apoyados en la balda: cada uno es un paisaje y el nivel sube con el uso (lava, dunas, colinas y mar).
  habitacion(id, o) {
    const [cielo, sol, atras, k] = { gCpu: ['#3b2036', '#ffb45c', '#7d2f38', '#e9694a'], gGpu: ['#5b3550', '#ffe2a0', '#a8633c', '#e79a35'], gRam: ['#2c5560', '#ffe9b8', '#2f7a68', '#4fae8f'], gNet: ['#27466d', '#f4f1de', '#3c78a4', '#5aa9d0'] }[id];
    return ['0 0 112 176', '<clipPath id="cuadro-' + id + '"><rect x="13" y="13" width="86" height="112" rx="2"/></clipPath><path d="M22,130L12,137H100L90,130Z" fill="#5d2c17"/><rect x="2" y="2" width="108" height="134" rx="5" class="marco"/><rect x="8" y="8" width="96" height="122" rx="3" fill="#fbeed6"/>' +
      '<g clip-path="url(#cuadro-' + id + ')"><rect x="13" y="13" width="86" height="112" fill="' + cielo + '"/><circle cx="80" cy="34" r="9" fill="' + sol + '"/><path d="M13,96L38,70L58,92L76,76L99,98V125H13Z" fill="' + atras + '"/><g class="sube" data-alto="92"><path class="ola" d="M-112,130q28,-9 56,0t56,0t56,0t56,0V270H-112Z" fill="' + k + '"/></g></g>' +
      texto(56, 80, '', 32, 'cifra') + texto(56, 160, etiqueta(o) + (o.temp ? ', <tspan class="grados"></tspan>' : ''), 16.5, 'nom')];
  },
  // Jardín: un anillo de tinta por dato, como un ensō.
  jardin(id, o) {
    return ['0 0 104 132', '<circle cx="52" cy="52" r="44" fill="none" stroke="#2b2622" stroke-opacity=".22" stroke-width="1.2"/><circle cx="52" cy="52" r="44" pathLength="100" class="lleno" fill="none" stroke-width="7" stroke-linecap="round" transform="rotate(-80 52 52)"/>' +
      texto(52, 61, '', 26, 'cifra') + texto(52, 124, etiqueta(o) + (o.temp ? ' · <tspan class="grados"></tspan>' : ''), 14, 'nom')];
  },
  // Playa: la marea de cada dato, una barra fina con el nombre y la cifra encima.
  playa(id, o) {
    return ['0 0 220 44', texto(0, 17, etiqueta(o) + (o.temp ? ' <tspan class="grados"></tspan>' : ''), 16, 'nom', 'style="text-anchor:start"') + texto(220, 17, '', 16, 'cifra', 'style="text-anchor:end"') +
      '<rect y="29" width="220" height="5" rx="2.5" fill="#fff" fill-opacity=".22"/><path d="M2.5,31.5H217.5" pathLength="100" class="lleno" stroke-width="5" stroke-linecap="round" fill="none"/>'];
  },
  // Terminal: barra de htop con corchetes; verde, azul y rojo según se llena.
  terminal(id, o) {
    let s = '<g class="segs">';
    for (let i = 0; i < 30; i++) s += '<polygon class="' + (i < 18 ? 'g' : i < 27 ? 'b' : 'r') + '" points="' + [[0, 9], [6, 9], [6, 31], [0, 31]].map(([x, y]) => (102 + i * 11 + x) + ',' + y).join(' ') + '"/>';
    return ['0 0 512 40', texto(0, 29, etiqueta(o) + (o.temp ? ' <tspan class="grados"></tspan>' : ''), 26, 'nom', 'style="text-anchor:start"') + texto(88, 29, '[', 26, 'cor', 'style="text-anchor:start"') + s + '</g>' +
      texto(436, 29, ']', 26, 'cor', 'style="text-anchor:start"') + texto(510, 29, '', 25, 'cifra', 'style="text-anchor:end"')];
  },
  // Nave: CPU, RAM y GPU son tres arcos alrededor de la hora; CPU y RAM llevan además su aguja en las escalas de los lados.
  nave(id, o) {
    if (id === 'gNet') return ['0 0 220 26', texto(0, 18, tr('ENLACE'), 11, 'nom', 'style="text-anchor:start;letter-spacing:3px"') + texto(82, 19, '', 13, 'cifra', 'style="text-anchor:start"')];
    const q = { gCpu: 156, gRam: 142, gGpu: 128 }[id];
    let s = arco(q, -135, 135, 'rgba(63,224,255,.12)', 5) + arco(q, -135, 135, '', 5, 'class="lleno" pathLength="100" stroke-linecap="round"');
    if (id === 'gGpu') s += texto(-6, 84, 'GPU', 13, 'nom', 'style="text-anchor:end;letter-spacing:2px"') + texto(2, 84, '', 13, 'cifra', 'style="text-anchor:start"') + texto(62, 84, '', 13, 'grados', 'style="text-anchor:start"');
    else { const k = id === 'gCpu' ? 1 : -1, x = -290 * k; s += (o.temp ? texto(x, -118, '', 11, 'grados') : '') + '<g class="sube" data-alto="280"><path class="aguja-cinta" d="M' + x + ' 154l' + 10 * k + '-11h' + 54 * k + 'v22h' + -54 * k + 'z"/>' + texto(x + 38 * k, 159.5, '', 14, 'cifra') + '</g>'; }
    return ['-350 -200 700 420', s];
  },
  // Ciberpunk: segmentos inclinados que se encienden, con el nombre y la cifra a los lados.
  neon(id, o) {
    let s = '<g class="segs">';
    for (let i = 0; i < 26; i++) { const x = 62 + i * 13; s += '<polygon points="' + (x + 3) + ',6 ' + (x + 13) + ',6 ' + (x + 10) + ',24 ' + x + ',24"/>'; }
    return ['0 0 460 30', texto(0, 21, etiqueta(o), 15, 'nom', 'style="text-anchor:start"') + s + '</g>' + texto(460, 23, '', 22, 'cifra', 'style="text-anchor:end"') + (o.temp ? texto(412, 23, '', 13, 'grados', 'style="text-anchor:end"') : '')];
  },
  // Plano: rótulo de la pieza y su medida, junto a su globo en el despiece.
  plano(id, o) {
    const [x, a] = { gCpu: [0, 'start'], gRam: [65, 'middle'], gGpu: [0, 'start'], gNet: [130, 'end'] }[id], st = 'style="text-anchor:' + a + '"';
    return ['0 0 130 40', texto(x, 11, (o.nombre === 'PING' ? tr('RED') : o.nombre) + (o.temp ? ' · <tspan class="grados"></tspan>' : ''), 11, 'nom', st) + texto(x, 35, '', 21, 'cifra', st)];
  },
};
const HUECO_PIE = '<div class="pie"></div>';
function dibujarMedidor(d, el, suelto) {
  const [vb, s] = MEDIDORES[d](el.id, RELOJES[el.id], suelto);
  el.innerHTML = '<svg viewBox="' + vb + '" role="img">' + s + '</svg>' + HUECO_PIE;
}
function pintarMedidor(el, o, v, n, temp, nTemp) {
  const hay = v != null, f = hay ? Math.max(0, Math.min(1, v / o.max)) : 0, q = (s) => el.querySelector(s), svg = q('svg');
  svg.setAttribute('class', ['', 'warm', 'hot'][n || 0] + ' ' + ['', 't-warm', 't-hot'][nTemp || 0]);
  let e;
  if ((e = q('.ag.u'))) e.style.transform = 'rotate(' + ang(hay ? v : 0, o.max) + 'deg)';
  if ((e = q('.ag.t'))) e.style.transform = 'rotate(' + angT(temp == null ? 20 : temp) + 'deg)';
  if ((e = q('.lleno'))) e.style.strokeDasharray = (f * 100).toFixed(1) + ' 200';
  if ((e = q('.sube'))) e.style.transform = 'translateY(' + (-6 - f * e.dataset.alto) + 'px)';
  const seg = el.querySelectorAll('.segs polygon'); seg.forEach((x, i) => x.classList.toggle('on', i < Math.round(f * seg.length)));
  const cifras = hay ? String(Math.min(999, Math.round(v))) : '-';
  el.querySelectorAll('.tambor text').forEach((t, i) => { t.textContent = (hay ? cifras.padStart(3, ' ') : ' - ')[i].trim(); });
  if ((e = q('.cifra'))) e.innerHTML = hay ? cifras + '<tspan class="u"> ' + o.unidad + '</tspan>' : '-';
  if ((e = q('.grados'))) e.textContent = temp == null ? '' : Math.round(temp) + '°';
  svg.setAttribute('aria-label', o.nombre + ' ' + (hay ? Math.round(v) + ' ' + o.unidad : tr('sin datos')) + (temp != null ? ', ' + Math.round(temp) + tr(' grados') : ''));
}
// Marcador del tiempo de Claude: un reloj de 12 horas, el mismo en todos los diseños. El arco es lo trabajado hoy.
// Los colores salen de las variables --b-* y la caja de reloj solo es del salpicadero.
// etiqueta: el texto del centro; por defecto, las horas.
function dibujarMarcador(d, h, etiqueta) {
  let g = '';
  for (let a = 0; a < 360; a += 6) g += '<g class="' + (a % 30 ? 'm2' : 'm1') + '">' + linea(62, a % 90 === 0 ? 50 : a % 30 === 0 ? 54 : 58, a, 'currentColor', a % 90 === 0 ? 2.4 : a % 30 ? .8 : 1.2) + '</g>';
  if (h) g += '<circle r="69" fill="none" class="arco" stroke-width="6" pathLength="12" stroke-dasharray="' + Math.min(12, h).toFixed(2) + ' 12" transform="rotate(-90)"/>';
  g += texto(0, 38, etiqueta != null ? etiqueta : h ? (h < 10 ? h.toFixed(1).replace('.', ',') : Math.round(h)) + ' h' : '0 h', 22, 'm1');
  g += '<g class="needle" id="needle"><path class="va" d="M0,-60 L6.5,0 L-6.5,0 Z"/><path class="cola" d="M0,16 L6.5,0 L-6.5,0 Z"/><circle r="7" fill="url(#buje)"/></g>';
  return d === 'salpicadero' ? reloj(g) : '<circle r="100" class="caja"/>' + g;
}

// ---------- Fondos ----------
const FONDOS = {
  salpicadero: () => '', hiperdeportivo: () => '<i class="foto"></i>', superdeportivo: () => '<i class="foto"></i>',
  monoplaza: () => '<i class="foto"></i><i class="franja"></i><img class="coche" src="' + fotoCoche() + '" alt="">',
  // Montañas al aire libre (boceto A). Los colores son variables que pintarCielo() mueve con la hora; el disco de la brújula es el sol de día y la luna de noche.
  paisaje() {
    let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    let g = '<defs><linearGradient id="a-c" x2="0" y2="1"><stop style="stop-color:var(--cielo-1)"/><stop offset=".3" style="stop-color:var(--cielo-2)"/><stop offset=".55" style="stop-color:var(--cielo-3)"/><stop offset=".75" style="stop-color:var(--cielo-4)"/></linearGradient><linearGradient id="a-n" x2="0" y2="1"><stop stop-opacity="0" style="stop-color:var(--niebla)"/><stop offset="1" stop-opacity=".55" style="stop-color:var(--niebla)"/></linearGradient><linearGradient id="a-s" x2="0" y2="1"><stop style="stop-color:var(--suelo-1)"/><stop offset="1" style="stop-color:var(--suelo-2)"/></linearGradient></defs><rect x="-700" y="-500" width="2580" height="501" style="fill:var(--cielo-1)"/><rect x="-700" width="2580" height="820" fill="url(#a-c)"/>';
    g += '<g style="opacity:var(--estrellas)">'; for (let i = 0; i < 240; i++) { const a = R(), x = R() * 2580 - 700, y = R() * 330 - 60; if ((x > 36 && x < 420 && y > 30 && y < 245) || (x > 780 && x < 1146 && y > 30 && y < 245)) continue; /* donde hay letras, no */ g += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (.6 + a * a * 1.7).toFixed(1) + '" fill="#fff" opacity="' + (.35 + R() * .6).toFixed(2) + '"/>'; }
    g += '</g><g class="sol"><circle cx="800" cy="318" r="150" style="fill:var(--halo)" opacity=".14"/><circle cx="800" cy="318" r="116" style="fill:var(--halo)" opacity=".25"/><circle cx="800" cy="318" r="104" style="fill:var(--astro)"/></g>';
    [[120, 250, 230, 9], [540, 128, 150, 7], [990, 262, 170, 8]].forEach(([x, y, w, h]) => { g += '<rect class="nube" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" style="fill:var(--nube)" opacity=".38"/><rect class="nube" x="' + (x + 50) + '" y="' + (y + 15) + '" width="' + w * .55 + '" height="' + (h - 2) + '" rx="4" style="fill:var(--nube)" opacity=".26"/>'; });
    const cord = (px, py, base, alt, col, rug, pinos) => {
      const P = [], N = 130; for (let i = 0; i <= N; i++) { const x = i / N * 2580 - 700, d = Math.abs(x - px); P.push([x, Math.min(py + Math.pow(d, .82) * alt + (R() - .5) * rug * Math.min(1, d / 50), base - 8 - R() * 12)]); }
      g += '<path d="M' + P.map((p) => p.map((v) => v.toFixed(1)).join()).join('L') + 'L1880,820L-700,820Z" style="fill:' + col + '"/>';
      if (pinos) for (let x = -690; x < 1870; x += 9 + R() * 13) { const k = Math.max(0, Math.min(N, Math.round((x + 700) / 2580 * N))), y = P[k][1] + 9, h = pinos * (.6 + R() * .8); g += '<path d="M' + x + ',' + (y - h) + 'l' + h * .2 + ',' + h * .45 + 'h-' + h * .08 + 'l' + h * .16 + ',' + h * .55 + 'h-' + h * .56 + 'l' + h * .16 + ',-' + h * .55 + 'h-' + h * .08 + 'Z" style="fill:' + col + '"/>'; }
    };
    const niebla = (y) => { g += '<rect x="-700" y="' + (y - 90) + '" width="2580" height="90" fill="url(#a-n)" opacity=".5"/>'; };
    cord(468, 318, 560, .72, 'var(--monte-1)', 16); niebla(520); cord(208, 386, 560, .66, 'var(--monte-2)', 14); niebla(540); cord(978, 384, 560, .6, 'var(--monte-3)', 14); cord(640, 450, 580, .34, 'var(--monte-4)', 10, 24); cord(1150, 474, 600, .2, 'var(--monte-5)', 9, 40);
    g += '<rect x="-700" y="506" width="2580" height="900" fill="url(#a-s)"/>'; for (let x = -690; x < 1870; x += 7 + R() * 12) { const h = 26 + R() * 34; g += '<path d="M' + x + ',' + (520 - h) + 'l' + h * .24 + ',' + (h + 6) + 'h-' + h * .48 + 'Z" style="fill:var(--suelo-1)"/>'; }
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
  // Habitación ilustrada (boceto D). La lámpara se enciende cuando una sesión te espera.
  habitacion() {
    let sd = 9; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const tinta = (f) => (f.startsWith('var') ? 'style="fill:' + f + '"' : 'fill="' + f + '"');
    const r = (x, y, w, h, f, q = 0, e = '') => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + q + '" ' + tinta(f) + ' ' + e + '/>', c = (x, y, q, f, e = '') => '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" ' + tinta(f) + ' ' + e + '/>', d = (p, f, e = '') => '<path d="' + p + '" ' + tinta(f) + ' ' + e + '/>';
    let g = '<defs><radialGradient id="d-l" cx="905" cy="455" r="560" gradientUnits="userSpaceOnUse"><stop stop-color="#ffb95e" stop-opacity=".62"/><stop offset=".45" stop-color="#e88a4a" stop-opacity=".2"/><stop offset="1" stop-color="#e88a4a" stop-opacity="0"/></radialGradient><linearGradient id="d-n" x2="0" y2="1"><stop style="stop-color:var(--cielo-1)"/><stop offset=".45" style="stop-color:var(--cielo-2)"/><stop offset="1" style="stop-color:var(--cielo-3)"/></linearGradient><clipPath id="d-v"><rect x="66" y="46" width="350" height="340"/></clipPath><linearGradient id="d-hz" x2="0" y2="1"><stop stop-color="#ffd888" stop-opacity=".55"/><stop offset="1" stop-color="#ffd888" stop-opacity="0"/></linearGradient></defs>';
    g += r(-700, -500, 2580, 1400, 'var(--pared)') + r(-700, -500, 2580, 1400, 'url(#d-l)', 0, 'class="luz"');
    g += r(52, 32, 378, 368, '#f0d9b5', 8) + '<g clip-path="url(#d-v)">' + r(66, 46, 350, 340, 'url(#d-n)'); g += '<g style="opacity:var(--estrellas)">'; for (let i = 0; i < 34; i++) g += c(70 + R() * 340, 244 + R() * 90, .8 + R() * 1.3, '#fff3d6');
    g += '</g><g style="opacity:var(--sol)">' + c(352, 262, 40, 'var(--halo)', 'opacity=".28"') + c(352, 262, 24, 'var(--astro)') + '</g>'; // el sol va donde la luna, que está al final
    let x = 60; while (x < 420) { const w = 26 + R() * 30, h = 60 + R() * 50; g += r(x, 386 - h, w, h, 'var(--edificio-1)'); x += w; } x = 56; while (x < 420) { const w = 34 + R() * 34, h = 26 + R() * 62; g += r(x, 386 - h, w, h, 'var(--edificio-2)'); for (let a = x + 7; a < x + w - 9; a += 12) for (let b = 394 - h; b < 376; b += 14) if (R() > .45) g += r(a, b, 6, 8, '#ffcf7a', 0, 'class="encendida"'); x += w; }
    g += d('M371.7,244.8A22,22 0 1 1 345.5,274.3A19,19 0 0 0 371.7,244.8Z', '#fff0cc', 'style="opacity:var(--luna)"') + '</g>' + r(40, 398, 402, 16, '#d9bb90', 4);
    g += d('M28,22H100C96,150 82,300 30,412Z', '#b5472f') + d('M52,22H76C72,150 58,300 34,406Z', '#983723') + d('M454,22H382C386,150 400,300 452,412Z', '#b5472f') + d('M430,22H406C410,150 424,300 448,406Z', '#983723') + r(18, 14, 446, 12, '#7a4227', 6);
    g += d('M52,414H430L700,600H250Z', '#fff1c4', 'class="rayo"');
    g += r(480, 186, 660, 36, '#8f4a29', 5) + r(480, 182, 660, 9, '#b96a3d', 4) + r(824, 230, 316, 182, '#8f4a29', 5) + r(835, 241, 294, 160, '#f3e2c0');
    g += r(-700, 600, 2580, 800, '#7c3f23') + r(-700, 600, 2580, 36, '#c97a48') + r(-700, 630, 2580, 10, '#96502d');
    g += r(604, 540, 72, 56, '#162528') + r(558, 590, 164, 12, '#223a3e', 6) + r(472, 268, 336, 282, '#162528', 16) + r(484, 280, 312, 258, '#214d5a', 7);
    g += '<clipPath id="d-f"><rect x="190" y="440" width="60" height="162"/></clipPath><g class="disco" clip-path="url(#d-f)">' + c(158, 524, 71, '#15191c') + [62, 54, 46].map((q) => c(158, 524, q, 'none', 'stroke="#39424a" stroke-width="2"')).join('') + '</g>'; // el disco asoma solo por la boca de la funda, a la derecha
    g += r(234, 420, 228, 182, '#6b351e', 12) + r(244, 427, 208, 78, '#23342f', 6);
    g += d('M852,470L800,600H1010L958,470Z', 'url(#d-hz)', 'class="luz"') + r(898, 470, 14, 122, '#e8c98f') + r(862, 588, 86, 14, '#e8c98f', 7) + d('M872,424H938L966,490H844Z', '#a8875a') + d('M872,424H938L966,490H844Z', '#ffcf73', 'class="luz"') + r(870, 418, 70, 9, '#fff0cc', 4);
    g += r(990, 560, 42, 42, '#e9694a', 7) + c(1034, 580, 11, 'none', 'stroke="#e9694a" stroke-width="6"') + d('M1068,548H1134L1126,602H1076Z', '#f0d9b5') + r(1062, 540, 78, 14, '#fff1da', 5);
    [[-52, 78], [-28, 104], [0, 112], [28, 104], [52, 78]].forEach(([a, l], i) => { g += '<g transform="rotate(' + a + ' 1101 545)">' + d('M1101,545q-22,' + (-l / 2) + ' 0,' + (-l) + 'q22,' + (l / 2) + ' 0,' + l, i % 2 ? '#4f9a6d' : '#3a7d5a') + '</g>'; });
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
  // Jardín japonés (boceto aprobado el 30-12-2026): arena rastrillada, tres piedras con musgo y sus ondas, sol rojo.
  jardin() {
    let g = '<rect x="-700" y="-500" width="2580" height="1820" fill="#efe7d6"/>';
    for (let i = 0; i < 48; i++) { const y = 236 + i * 12; g += '<path d="M-700 ' + (y + 34) + 'Q590 ' + (y - 22) + ' 1880 ' + (y + 34) + '" stroke="#d9ceb7" stroke-width="2" fill="none"/>'; }
    [[640, 636, 40], [1012, 616, 28], [176, 652, 20]].forEach(([x, y, r]) => {
      for (let k = 5; k >= 0; k--) { const q = r + k * 15; g += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + q + '" ry="' + (q * .45).toFixed(1) + '" fill="#efe7d6" stroke="#d2c6ad" stroke-width="2"/>'; }
      g += '<ellipse cx="' + x + '" cy="' + (y + r * .12) + '" rx="' + r + '" ry="' + r * .62 + '" fill="#6d6a63"/><ellipse cx="' + (x - r * .12) + '" cy="' + (y - r * .3) + '" rx="' + r * .62 + '" ry="' + r * .22 + '" fill="#7d8452"/>';
    });
    return '<svg viewBox="0 0 1180 820">' + g + '<circle cx="1046" cy="112" r="64" fill="#c8402f" opacity=".92"/></svg>';
  },
  // Playa: el cielo, el mar, la arena y el sol siguen la hora del día (variables de pintarCielo).
  playa() {
    let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    let g = '<defs><linearGradient id="p-c" x2="0" y2="1"><stop offset="0" style="stop-color:var(--cielo-1)"/><stop offset=".45" style="stop-color:var(--cielo-2)"/><stop offset=".8" style="stop-color:var(--cielo-3)"/><stop offset="1" style="stop-color:var(--cielo-4)"/></linearGradient>' +
      '<linearGradient id="p-m" x2="0" y2="1"><stop offset="0" style="stop-color:var(--mar-1)"/><stop offset="1" style="stop-color:var(--mar-2)"/></linearGradient><linearGradient id="p-a" x2="0" y2="1"><stop offset="0" style="stop-color:var(--arena-1)"/><stop offset="1" style="stop-color:var(--arena-2)"/></linearGradient>' +
      '<radialGradient id="p-h"><stop offset="0" style="stop-color:var(--halo)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--halo)" stop-opacity="0"/></radialGradient></defs>';
    g += '<rect x="-700" y="-500" width="2580" height="980" fill="url(#p-c)"/><g style="opacity:var(--estrellas)">';
    for (let i = 0; i < 120; i++) g += '<circle cx="' + (R() * 1180).toFixed(0) + '" cy="' + (R() * 420).toFixed(0) + '" r="' + (R() * 1.4 + .3).toFixed(1) + '" fill="#fff" opacity="' + (.3 + R() * .7).toFixed(2) + '"/>';
    g += '</g><g style="opacity:var(--luna)"><circle cx="790" cy="120" r="34" style="fill:var(--astro)"/><circle cx="778" cy="112" r="32" style="fill:var(--cielo-1)" opacity=".85"/></g>';
    g += '<g style="opacity:var(--sol);transform-box:fill-box;transform-origin:center;transform:translate(calc(var(--lado) * 1px), calc(var(--alto) * -1px)) scale(var(--talla))"><circle cx="590" cy="470" r="260" fill="url(#p-h)"/><circle cx="590" cy="470" r="110" style="fill:var(--astro)"/></g>';
    g += '<rect x="-700" y="478" width="2580" height="900" fill="url(#p-m)"/><g style="opacity:calc(var(--sol) * (1 - var(--alto) / 400))">';
    for (let i = 0; i < 10; i++) g += '<path d="M' + (200 + i * 20) + ' ' + (500 + i * 26) + 'h' + (780 - i * 40) + '" style="stroke:var(--astro)" stroke-width="' + (4 - i * .3).toFixed(1) + '" opacity="' + (.7 - i * .06).toFixed(2) + '"/>';
    g += '</g><path d="M-700 770Q300 700 600 740T1880 720V1400H-700Z" fill="url(#p-a)"/><g style="fill:var(--palmera);stroke:var(--palmera)"><path d="M80 760l20-170h10l10 170" stroke="none"/><path d="M110 590q-60 10-90 50M110 590q60 0 90 40M110 590q-20-40-70-50M110 590q30-40 80-40" stroke-width="10" fill="none" stroke-linecap="round"/></g>';
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
  // Terminal retro (boceto del 30-12-2026): carcasa del monitor, pantalla, marcos de los paneles de tmux y la barra de estado.
  terminal() {
    const panel = (x, y, w, h, t, on) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="none" stroke="' + (on ? '#7dff8f' : '#1d4a25') + '" stroke-width="1.5"/><rect x="' + (x + 12) + '" y="' + (y - 13) + '" width="' + (t.length * 11 + 14) + '" height="26" fill="#071009"/>' +
      '<text x="' + (x + 19) + '" y="' + (y + 7) + '" font-size="22" fill="' + (on ? '#7dff8f' : '#3f9a4c') + '">' + t + '</text>';
    let g = '<defs><radialGradient id="t-p" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#0d2110"/><stop offset=".62" stop-color="#061008"/><stop offset="1" stop-color="#020502"/></radialGradient></defs>';
    g += '<rect x="-700" y="-500" width="2580" height="1820" fill="#1a1813"/><rect x="12" y="12" width="1156" height="796" rx="26" fill="url(#t-p)" stroke="#2d2a22" stroke-width="2"/>';
    g += '<g font-family="VT323, monospace" style="text-shadow:0 0 5px #3dff6a88"><text x="42" y="54" font-size="26"><tspan fill="#5be8e8">panel@pc</tspan><tspan fill="#7dff8f">:</tspan><tspan fill="#4aa8ff">~</tspan><tspan fill="#7dff8f">$ panel --en-vivo</tspan></text>';
    g += panel(596, 38, 544, 202, '1:sys') + panel(30, 264, 596, 372, '0:' + AGENTE, 1) + panel(644, 264, 496, 372, '2:audio');
    g += '<rect x="30" y="652" width="1120" height="28" fill="#7dff8f"/><text x="40" y="674" font-size="24" fill="#031">[panel]</text><rect x="116" y="654" width="100" height="24" fill="#031"/><text x="122" y="674" font-size="24" fill="#7dff8f">0:' + AGENTE + '*</text><text x="228" y="674" font-size="24" fill="#031">1:sys 2:audio</text></g>';
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
  // Nave espacial (boceto del 30-12-2026): espacio con nebulosas y un planeta, retícula del visor, escalas, marco de la cabina y consola con tres pantallas.
  nave() {
    let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rad = (a) => a * Math.PI / 180;
    let g = '<defs><radialGradient id="n-1"><stop offset="0" stop-color="#6a2f9a" stop-opacity=".55"/><stop offset="1" stop-color="#6a2f9a" stop-opacity="0"/></radialGradient><radialGradient id="n-2"><stop offset="0" stop-color="#127a88" stop-opacity=".45"/><stop offset="1" stop-color="#127a88" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="n-p" cx=".32" cy=".35" r=".8"><stop offset="0" stop-color="#8fd0ff"/><stop offset=".45" stop-color="#2d5f9a"/><stop offset=".85" stop-color="#0a1830"/><stop offset="1" stop-color="#040812"/></radialGradient><linearGradient id="n-c" x2="0" y2="1"><stop offset="0" stop-color="#121b24"/><stop offset="1" stop-color="#05080c"/></linearGradient>' +
      '<linearGradient id="n-m" x2="0" y2="1"><stop offset="0" stop-color="#1a222b"/><stop offset="1" stop-color="#10161c"/></linearGradient><radialGradient id="n-s" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#08283a"/><stop offset="1" stop-color="#020c13"/></radialGradient><filter id="n-b"><feGaussianBlur stdDeviation="5"/></filter></defs>';
    g += '<rect x="-700" y="-500" width="2580" height="966" fill="#02040b"/><ellipse cx="330" cy="170" rx="420" ry="170" fill="url(#n-1)"/><ellipse cx="800" cy="110" rx="330" ry="130" fill="url(#n-2)"/>';
    for (let i = 0; i < 280; i++) g += '<circle cx="' + (R() * 1180).toFixed(0) + '" cy="' + (R() * 450).toFixed(0) + '" r="' + (R() * R() * 1.7 + .25).toFixed(2) + '" fill="#fff" opacity="' + (.3 + R() * .7).toFixed(2) + '"/>';
    g += '<ellipse cx="1066" cy="150" rx="210" ry="38" transform="rotate(-16 1066 150)" fill="none" stroke="#bcd9ff" stroke-opacity=".25" stroke-width="9"/><circle cx="1066" cy="150" r="122" fill="none" stroke="#7cc8ff" stroke-width="10" opacity=".35" filter="url(#n-b)"/><circle cx="1066" cy="150" r="118" fill="url(#n-p)"/>';
    g += '<path d="M864 208A210 38-16 0 0 1268 92" fill="none" stroke="#bcd9ff" stroke-opacity=".35" stroke-width="9"/><circle cx="150" cy="96" r="20" fill="#9aa7b8"/><circle cx="143" cy="92" r="20" fill="#02040b" opacity=".55"/>';
    g += '<g fill="none" stroke="#3fe0ff"><circle cx="590" cy="236" r="182" stroke-opacity=".18"/>';
    for (let i = 0; i < 72; i++) { const a = rad(i * 5), r2 = i % 6 ? 178 : 188; g += '<line x1="' + (590 + 172 * Math.cos(a)).toFixed(1) + '" y1="' + (236 + 172 * Math.sin(a)).toFixed(1) + '" x2="' + (590 + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (236 + r2 * Math.sin(a)).toFixed(1) + '" stroke-opacity="' + (i % 6 ? .35 : .8) + '"/>'; }
    [-70, -35, 35, 70].forEach((d) => { g += '<path d="M372 ' + (236 + d) + 'h38v' + (d < 0 ? 6 : -6) + 'M808 ' + (236 + d) + 'h-38v' + (d < 0 ? 6 : -6) + '" stroke-opacity=".55"/>'; });
    g += '<path d="M350 236h30M800 236h30M590 40v12"/></g><g font-family="Orbitron, sans-serif" fill="#3fe0ff">';
    [-70, -35, 35, 70].forEach((d) => { g += '<text x="362" y="' + (240 + d) + '" font-size="10" text-anchor="end" opacity=".6">' + Math.abs(d / 7) + '</text>'; });
    for (let i = 0; i < 21; i++) { const x = 440 + i * 15; g += '<line x1="' + x + '" y1="58" x2="' + x + '" y2="' + (i % 5 ? 64 : 71) + '" stroke="#3fe0ff" stroke-opacity=".55"/>' + (i % 5 ? '' : '<text x="' + x + '" y="50" text-anchor="middle" font-size="10" opacity=".7">' + String((350 + i * 2) % 360).padStart(3, '0') + '</text>'); }
    g += '<path d="M590 74l-6 9h12z"/>';
    [[300, 'CPU', -1], [880, 'RAM', 1]].forEach(([x, t, k]) => {
      g += '<text x="' + x + '" y="90" text-anchor="middle" font-size="12" letter-spacing="3" fill="#7ff0ff">' + t + '</text><line x1="' + x + '" y1="104" x2="' + x + '" y2="384" stroke="#3fe0ff" stroke-opacity=".35"/>';
      for (let v = 0; v <= 100; v += 10) { const y = 384 - v * 2.8; g += '<line x1="' + x + '" y1="' + y + '" x2="' + (x + k * (v % 50 ? 8 : 15)) + '" y2="' + y + '" stroke="#3fe0ff" stroke-opacity=".55"/>' + (v % 50 ? '' : '<text x="' + (x + k * 26) + '" y="' + (y + 4) + '" font-size="10" text-anchor="middle" opacity=".6">' + v + '</text>'); }
    });
    g += '</g><path fill="#070b11" fill-rule="evenodd" d="M-700-500H1880V466H-700ZM96 34L1084 34Q1150 38 1160 112L1124 452L56 452L20 112Q30 38 96 34Z"/><path d="M96 34L1084 34Q1150 38 1160 112L1124 452L56 452L20 112Q30 38 96 34Z" fill="none" stroke="#2a3a48" stroke-width="2"/>';
    for (let i = 0; i < 17; i++) g += '<circle cx="' + (130 + i * 58) + '" cy="18" r="3" fill="#1d2833" stroke="#33424f"/>';
    g += '<rect x="-700" y="466" width="2580" height="900" fill="url(#n-c)"/><path d="M-700 466H1880" stroke="#2f4252" stroke-width="2"/><path d="M-700 470H1880" stroke="#000" stroke-width="2"/><path d="M398 486V690M782 486V690" stroke="#000" stroke-width="2"/><path d="M400 486V690M784 486V690" stroke="#1c2935"/>';
    [[36, tr('TRIPULACIÓN · {x}', { x: AG })], [420, 'COMMS'], [804, rotulo(tr('HORAS DE VUELO'), tr('MISIONES'), tr('CRONÓMETRO'))]].forEach(([x, t]) => {
      g += '<rect x="' + x + '" y="470" width="344" height="214" rx="14" fill="url(#n-m)" stroke="#34424f" stroke-opacity=".6"/>';
      for (let i = 0; i < 5; i++) { const bx = x + 40 + i * ((344 - 80 - 30) / 4); g += '<rect x="' + bx + '" y="476" width="30" height="9" rx="3" fill="#2a3440"/><rect x="' + bx + '" y="669" width="30" height="9" rx="3" fill="#2a3440"/>'; }
      g += '<rect x="' + (x + 18) + '" y="492" width="308" height="170" rx="6" fill="url(#n-s)"/><text x="' + (x + 32) + '" y="509" font-family="Orbitron, sans-serif" font-size="11" letter-spacing="3" fill="#3fe0ff">' + t + '</text><line x1="' + (x + 32) + '" y1="515" x2="' + (x + 312) + '" y2="515" stroke="#3fe0ff" stroke-opacity=".27"/>';
    });
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
  // Ciberpunk (boceto del 30-12-2026): edificios con ventanas, letreros de neón, reflejos en la calle mojada, lluvia y los cuatro paneles.
  neon() {
    let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    let g = '<defs><linearGradient id="c-k" x2="0" y2="1"><stop offset="0" stop-color="#07000f"/><stop offset=".62" stop-color="#2b0a40"/><stop offset=".78" stop-color="#4a0f4f"/></linearGradient><linearGradient id="c-s" x2="0" y2="1"><stop offset="0" stop-color="#14031f"/><stop offset="1" stop-color="#050009"/></linearGradient>' +
      '<linearGradient id="c-i" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a042c" stop-opacity=".95"/><stop offset="1" stop-color="#0a0014" stop-opacity=".95"/></linearGradient>' +
      '<filter id="c-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="c-r"><feGaussianBlur stdDeviation="6 14"/></filter>' +
      '<pattern id="c-z" width="16" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-45)"><rect width="8" height="10" fill="#f9f002"/></pattern></defs>';
    g += '<rect x="-700" y="-500" width="2580" height="1160" fill="url(#c-k)"/>';
    for (let x = -700; x < 1880;) { const w = 40 + R() * 70, h = 200 + R() * 260; g += '<rect x="' + x.toFixed(0) + '" y="' + (620 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" fill="#1b0a33"/>'; for (let k = 0; k < 7; k++) g += '<rect x="' + (x + 5 + R() * (w - 10)).toFixed(0) + '" y="' + (620 - h + 8 + R() * (h - 16)).toFixed(0) + '" width="3" height="2" fill="#8f7be6" opacity=".55"/>'; x += w + 4; }
    for (let x = -700; x < 1880;) { const w = 60 + R() * 90, h = 110 + R() * 200; g += '<rect x="' + x.toFixed(0) + '" y="' + (640 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" fill="#0f0420"/>'; for (let yy = 640 - h + 10; yy < 630; yy += 12) for (let xx = x + 6; xx < x + w - 8; xx += 10) if (R() > .74) g += '<rect x="' + xx.toFixed(0) + '" y="' + yy.toFixed(0) + '" width="5" height="4" fill="' + (R() > .55 ? '#ff2a6d' : R() > .4 ? '#05d9e8' : '#f9f002') + '" opacity="' + (.3 + R() * .45).toFixed(2) + '"/>'; x += w + 10; }
    g += '<rect x="-700" y="640" width="2580" height="700" fill="url(#c-s)"/>';
    g += '<g filter="url(#c-g)" font-weight="700"><rect x="476" y="470" width="58" height="160" fill="#0b0014" stroke="#ff2a6d" stroke-width="3"/>' + ['パ', 'ネ', 'ル'].map((c, i) => '<text x="505" y="' + (516 + i * 46) + '" text-anchor="middle" font-size="38" font-family="sans-serif" fill="#ff7aa8">' + c + '</text>').join('') +
      '<rect x="788" y="560" width="196" height="54" fill="#0b0014" stroke="#05d9e8" stroke-width="3"/><text x="886" y="598" text-anchor="middle" font-size="30" font-family="sans-serif" fill="#7ff3fb">クロード 24H</text>' +
      '<rect x="180" y="520" width="120" height="34" fill="#0b0014" stroke="#f9f002" stroke-width="2"/><text x="240" y="544" text-anchor="middle" font-size="19" font-family="Orbitron, sans-serif" fill="#fbf66a">NOODLE</text></g>';
    g += '<g filter="url(#c-r)" opacity=".45"><rect x="482" y="650" width="46" height="150" fill="#ff2a6d"/><rect x="800" y="650" width="172" height="60" fill="#05d9e8"/><rect x="186" y="650" width="108" height="40" fill="#f9f002"/></g>';
    for (let i = 0; i < 12; i++) g += '<line x1="590" y1="640" x2="' + (590 + (i - 5.5) * 260) + '" y2="820" stroke="#ff2a6d" stroke-opacity=".22"/>';
    [680, 712, 760, 820].forEach((y) => { g += '<line x1="-700" y1="' + y + '" x2="1880" y2="' + y + '" stroke="#ff2a6d" stroke-opacity=".12"/>'; });
    for (let i = 0; i < 230; i++) { const x = R() * 1500 - 160, y = R() * 820, l = 12 + R() * 22; g += '<line x1="' + x.toFixed(0) + '" y1="' + y.toFixed(0) + '" x2="' + (x - l * .3).toFixed(0) + '" y2="' + (y + l).toFixed(0) + '" stroke="#b8c4ff" stroke-opacity="' + (.08 + R() * .18).toFixed(2) + '"/>'; }
    const panel = (k, x, y, w, h, tab, ser) => {
      const p = [[x + 20, y], [x + w, y], [x + w, y + h - 20], [x + w - 20, y + h], [x, y + h], [x, y + 20]].map((q) => q.join()).join(' ');
      return '<polygon points="' + p + '" fill="url(#c-i)"/><polygon points="' + p + '" fill="none" stroke="' + k + '" stroke-width="1.5" filter="url(#c-g)"/><rect x="' + (x + 22) + '" y="' + (y + 14) + '" width="' + (tab.length * 9.6 + 20) + '" height="20" fill="' + k + '"/>' +
        '<text x="' + (x + 32) + '" y="' + (y + 29) + '" font-family="Share Tech Mono, monospace" font-size="13" letter-spacing="2" fill="#0b0014" font-weight="700">' + tab + '</text>' + (ser ? '<text x="' + (x + w - 18) + '" y="' + (y + 29) + '" text-anchor="end" font-family="Share Tech Mono, monospace" font-size="12" letter-spacing="2" fill="' + k + '" opacity=".8">' + ser + '</text>' : '');
    };
    g += panel('#ff2a6d', 640, 28, 500, 204, 'SYS//DIAG', 'NX-0031') + panel('#05d9e8', 40, 256, 424, 196, 'NETRUNNERS//' + AG) + panel('#f9f002', 484, 256, 260, 196, rotulo('T.' + AG, tr('TAREAS'), tr('CRONO')), rotulo(tr('HOY'), tr('TODO'), 'LIVE')) + panel('#ff2a6d', 764, 256, 376, 256, tr('AUDIO//EN.CURSO'), 'CH-02');
    g += '<rect x="42" y="209" width="60" height="10" fill="url(#c-z)"/>';
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
  // Plano técnico (boceto del 30-12-2026): lámina con retícula, marco, cajetín, despiece isométrico del PC, detalles A y B y el alzado de la semana.
  plano() {
    const S = 26, OX = 615, OY = 258, L = '#e9f2ff';
    const P = (x, y, z) => [OX + (x - y) * .866 * S, OY + (x + y) * .5 * S - z * S];
    const poly = (pts, f, extra = '') => '<polygon points="' + pts.map((p) => P(...p).map((v) => v.toFixed(1)).join()).join(' ') + '" fill="' + f + '" stroke="' + L + '" stroke-width="1.3" stroke-linejoin="round" ' + extra + '/>';
    const box = (x, y, z, w, d, h) => poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], '#1d4f86') + poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], '#123f72') + poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], '#16477c');
    const drop = (x, y, z1, z0) => { const a = P(x, y, z1), b = P(x, y, z0); return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + L + '" stroke-dasharray="4 4" opacity=".55"/>'; };
    const globo = (n, bx, by, a) => { const [ax, ay] = P(...a), dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); return '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="3" fill="' + L + '"/><line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + (bx - dx / d * 15).toFixed(1) + '" y2="' + (by - dy / d * 15).toFixed(1) + '" stroke="' + L + '"/><circle cx="' + bx + '" cy="' + by + '" r="15" fill="#0e3765" stroke="' + L + '" stroke-width="1.5"/><text x="' + bx + '" y="' + (by + 5) + '" text-anchor="middle" font-size="14" font-weight="700">' + n + '</text>'; };
    const cota = (x1, x2, y, t) => '<path d="M' + x1 + ' ' + (y - 8) + 'V' + (y + 8) + 'M' + x2 + ' ' + (y - 8) + 'V' + (y + 8) + 'M' + x1 + ' ' + y + 'H' + x2 + '" stroke="' + L + '"/><path d="M' + x1 + ' ' + y + 'l10-4v8zM' + x2 + ' ' + y + 'l-10-4v8z"/>' + (t ? '<rect x="' + ((x1 + x2) / 2 - t.length * 4.2 - 8) + '" y="' + (y - 9) + '" width="' + (t.length * 8.4 + 16) + '" height="18" fill="#0e3765"/><text x="' + (x1 + x2) / 2 + '" y="' + (y + 4) + '" text-anchor="middle" font-size="10" letter-spacing="2">' + t + '</text>' : '');
    const k = (x, y, t, a = 'start') => '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '" font-size="11" letter-spacing="2" opacity=".8">' + t + '</text>';
    let g = '<defs><pattern id="b-r" width="20" height="20" patternUnits="userSpaceOnUse" x="12" y="12"><path d="M20 0H0V20" fill="none" stroke="#fff" stroke-opacity=".03"/></pattern><pattern id="b-R" width="100" height="100" patternUnits="userSpaceOnUse" x="12" y="12"><path d="M100 0H0V100" fill="none" stroke="#fff" stroke-opacity=".085"/></pattern></defs>';
    g += '<rect x="-700" y="-500" width="2580" height="1820" fill="#0e3765"/><rect x="-700" y="-500" width="2580" height="1820" fill="url(#b-r)"/><rect x="-700" y="-500" width="2580" height="1820" fill="url(#b-R)"/>';
    g += '<g font-family="Space Mono, monospace" fill="' + L + '"><rect x="13" y="13" width="1154" height="794" fill="none" stroke="' + L + '" stroke-width="2"/><rect x="24" y="24" width="1132" height="772" fill="none" stroke="' + L + '"/>';
    for (let n = 1; n <= 6; n++) { const x = 12 + (n - .5) * 1156 / 6; g += '<text x="' + x + '" y="21" font-size="10" opacity=".7">' + n + '</text><text x="' + x + '" y="805" font-size="10" opacity=".7">' + n + '</text>'; }
    ['A', 'B', 'C', 'D'].forEach((l, i) => { const y = 16 + (i + .5) * 796 / 4; g += '<text x="15" y="' + y + '" font-size="10" opacity=".7">' + l + '</text><text x="1158" y="' + y + '" font-size="10" opacity=".7">' + l + '</text>'; });
    g += k(46, 50, tr('FIG. 1 · HORA LOCAL')) + cota(48, 396, 66, 'HH : MM') + k(46, 270, tr('TABLA 1 · SESIONES DE {x}', { x: AG })) + '<text x="46" y="290" font-size="10" letter-spacing="2">' + tr('EST.') + '</text><text x="88" y="290" font-size="10" letter-spacing="2">' + tr('PROYECTO') + '</text><text x="396" y="290" text-anchor="end" font-size="10" letter-spacing="2">T.</text><line x1="46" y1="296" x2="396" y2="296" stroke="' + L + '" stroke-width="1.5"/>';
    g += box(0, 0, 0, 8, 7, .25) + poly([[1.4, 1.4, .25], [3.6, 1.4, .25], [3.6, 3.6, .25], [1.4, 3.6, .25]], 'none', 'stroke-dasharray="3 3"');
    for (let i = 0; i < 4; i++) g += poly([[5.6 + i * .45, .8, .25], [5.78 + i * .45, .8, .25], [5.78 + i * .45, 4, .25], [5.6 + i * .45, 4, .25]], 'none');
    g += poly([[1, 5.05, .25], [6, 5.05, .25], [6, 5.2, .25], [1, 5.2, .25]], 'none');
    [[.3, .3], [7.7, .3], [.3, 6.7], [7.7, 6.7]].forEach(([x, y]) => { const [a, b] = P(x, y, .25); g += '<ellipse cx="' + a.toFixed(1) + '" cy="' + b.toFixed(1) + '" rx="4" ry="2.3" fill="none" stroke="' + L + '"/>'; });
    g += box(7.3, 5.7, .25, .7, 1, .45) + drop(1.5, 1.5, 4.5, .25) + drop(3.5, 1.5, 4.5, .25) + drop(1.5, 3.5, 4.5, .25) + drop(3.5, 3.5, 4.5, .25) + box(1.5, 1.5, 4.5, 2, 2, .4) + poly([[1.9, 1.9, 4.9], [3.1, 1.9, 4.9], [3.1, 3.1, 4.9], [1.9, 3.1, 4.9]], 'none');
    g += drop(5.6, .8, 3.2, .25) + drop(7.13, 4, 3.2, .25); for (let i = 0; i < 4; i++) g += box(5.6 + i * .45, .8, 3.2, .18, 3.2, 1.1);
    g += drop(1, 5.9, 1.6, .25) + drop(6, 5.9, 1.6, .25) + box(1, 4.3, 1.6, 5, 1.6, .7); [0, 1].forEach((i) => { const [a, b] = P(2.2 + i * 2.4, 5.9, 1.95); g += '<ellipse cx="' + a.toFixed(1) + '" cy="' + b.toFixed(1) + '" rx="17" ry="10" fill="none" stroke="' + L + '"/>'; });
    g += globo(1, 472, 90, [2.5, 2.5, 4.9]) + globo(2, 782, 152, [6.3, 2.4, 4.3]) + globo(3, 448, 430, [3.5, 5.9, 2]) + globo(4, 794, 430, [8, 6.2, .7]) + k(615, 472, tr('VISTA ISOMÉTRICA EXPLOSIONADA · ESC. 1:1'), 'middle');
    g += '<rect x="840" y="40" width="300" height="178" fill="#0e3765" stroke="' + L + '" stroke-width="1.5"/><path d="M840 92H1140M840 134H1140M840 176H1140M990 92V176" stroke="' + L + '" stroke-opacity=".45"/>';
    g += '<text x="848" y="56" font-size="10" letter-spacing="1">' + tr('TÍTULO') + '</text><text x="848" y="82" font-size="20" font-weight="700">' + tr('PANEL DEL PC') + '</text><text x="848" y="106" font-size="10" letter-spacing="1">' + tr('DIBUJÓ') + '</text><text x="848" y="126" font-size="14" font-weight="700">' + AG + '</text><text x="998" y="106" font-size="10" letter-spacing="1">' + tr('REVISÓ') + '</text><text x="998" y="126" font-size="14" font-weight="700">' + tr('TÚ') + '</text>';
    g += '<text x="848" y="148" font-size="10" letter-spacing="1">' + tr('ESCALA') + '</text><text x="848" y="168" font-size="14" font-weight="700">1:1</text><text x="998" y="148" font-size="10" letter-spacing="1">REV.</text><text x="998" y="168" font-size="14" font-weight="700">A</text><text x="848" y="190" font-size="10" letter-spacing="1">' + tr('FECHA') + '</text>';
    g += k(840, 252, tr('DETALLE A · REPRODUCCIÓN')) + '<circle cx="924" cy="364" r="76" fill="#0e3765" stroke="' + L + '" stroke-width="1.5" stroke-dasharray="16 4 2 4"/><circle cx="864" cy="294" r="13" fill="#0e3765" stroke="' + L + '" stroke-width="1.5"/><text x="864" y="299" text-anchor="middle" font-size="13" font-weight="700">A</text>';
    g += k(46, 498, rotulo(tr('ALZADO · TIEMPO CON {x}', { x: AG }), tr('ALZADO · TAREAS'), tr('ALZADO · CRONÓMETRO'))) + '<line x1="104" y1="672" x2="806" y2="672" stroke="' + L + '" stroke-width="1.5"/>' + [1, 2, 3].map((i) => '<line x1="104" y1="' + (672 - i * 34) + '" x2="806" y2="' + (672 - i * 34) + '" stroke="' + L + '" stroke-opacity=".22" stroke-dasharray="2 5"/>').join('');
    g += '<rect x="840" y="510" width="300" height="130" fill="#0e3765" stroke="' + L + '" stroke-width="1.5" stroke-dasharray="16 4 2 4"/>' + k(840, 498, tr('DETALLE B · VOLUMEN')) + '</g>';
    return '<svg viewBox="0 0 1180 820">' + g + '</svg>';
  },
};
// ---------- Monoplaza: equipo y circuito que se eligen en el garaje ----------
// Decoraciones del coche: nombre, color de acento y color del texto que va encima. Cada una tiene su disenos/coche-<id>.webp,
// un monoplaza genérico generado con Gemini (sin marcas ni equipos reales). Todas comparten encuadre: los medidores de las ruedas valen para todas.
const EQUIPOS = {
  rojo: ['Rojo', '#e8002d', '#fff'], blanco: ['Blanco y negro', '#e4e7ea', '#15161b'], granate: ['Rojo y blanco', '#c8102e', '#fff'],
};
const GARAJE = { equipo: 'rojo', circuito: 'es-2026' };
try { const e = localStorage.getItem('equipo'), c = localStorage.getItem('circuito'); if (EQUIPOS[e]) GARAJE.equipo = e; if (CIRCUITOS[c]) GARAJE.circuito = c; } catch (e) {}
const fotoCoche = (id = GARAJE.equipo) => 'disenos/coche-' + id + '.webp';
const trazado = (id) => CIRCUITOS[id][1];
function vestirEquipo() {
  const [, color, encima] = EQUIPOS[GARAJE.equipo], e = document.documentElement.style;
  e.setProperty('--equipo', color); e.setProperty('--equipo-tx', encima);
  document.querySelectorAll('.coche').forEach((i) => { i.src = fotoCoche(); });
}
vestirEquipo();

// ---------- La hora del día en Paisaje, Habitación y Playa ----------
// Cuatro momentos con todos sus colores; entre uno y otro se mezclan. Las horas salen del sol de hoy en Madrid.
const CIELOS = {
  noche: { cielo: ['#070b22', '#111b42', '#25315f', '#3d4b7a'], monte: ['#33406e', '#27325c', '#1d274c', '#151d3c', '#0e142d'], suelo: ['#090e20', '#050814'], niebla: '#7f92cf', nube: '#5c6ba3', astro: '#e6ebf8', halo: '#b9c6ee', edificio: ['#3b4380', '#1a2350'], pared: '#1d4146', estrellas: 1, luna: 1, sol: 0, ventanas: 1, rayo: 0, mar: ['#16224a', '#070c20'], arena: ['#4a4560', '#2f2b45'], palmera: '#05060f', alto: 0, lado: 0, talla: 1 },
  amanecer: { cielo: ['#2c3c70', '#77679c', '#e08f8c', '#ffd7a2'], monte: ['#b0758b', '#895c7f', '#614771', '#413459', '#2b2545'], suelo: ['#1a1733', '#110f24'], niebla: '#ffd9c0', nube: '#ffd2c4', astro: '#fff0cf', halo: '#ffdcb0', edificio: ['#7d6a94', '#453f6b'], pared: '#285257', estrellas: .25, luna: 0, sol: .85, ventanas: .5, rayo: .5, mar: ['#6f6a9a', '#2a3360'], arena: ['#d9b48f', '#b98f72'], palmera: '#2a1f33', alto: 60, lado: 0, talla: 1 },
  dia: { cielo: ['#1c5296', '#3474b2', '#6ba5cf', '#cfe4ea'], monte: ['#5f8dab', '#46758c', '#356269', '#26504b', '#1a3f36'], suelo: ['#10302a', '#0a201c'], niebla: '#e6f3f5', nube: '#ffffff', astro: '#fffae0', halo: '#fff6cf', edificio: ['#7fa3bf', '#4b6f92'], pared: '#356e70', estrellas: 0, luna: 0, sol: 1, ventanas: 0, rayo: 1, mar: ['#2f86b8', '#14507a'], arena: ['#e8cf9c', '#d6b57c'], palmera: '#2e3a2a', alto: 230, lado: 210, talla: .6 },
  atardecer: { cielo: ['#33225f', '#7c3a78', '#e5695f', '#ffbe7d'], monte: ['#c65a6b', '#98406a', '#6a2f63', '#45235a', '#2e194a'], suelo: ['#1d1138', '#120a26'], niebla: '#ffd0a0', nube: '#ffd9b0', astro: '#fff0c9', halo: '#ffe2a8', edificio: ['#8a4a78', '#43285f'], pared: '#2a4c52', estrellas: .1, luna: 0, sol: .9, ventanas: .8, rayo: .45, mar: ['#3d6f8c', '#1c3b52'], arena: ['#e8c58f', '#c99a6c'], palmera: '#3a2a2a', alto: 50, lado: 0, talla: 1 },
};
// Salida y puesta del sol en Madrid, en horas del reloj del iPad (aproximación de un par de minutos).
function solDeHoy(f) {
  const n = Math.floor((f - new Date(f.getFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (n - 81) / 364, dec = 23.45 * Math.PI / 180 * Math.sin(B), lat = 40.4 * Math.PI / 180;
  const medio = Math.acos(-Math.tan(lat) * Math.tan(dec)) * 12 / Math.PI + .1, ecu = (9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B)) / 60, m = 12 - ecu + 3.7 / 15 - f.getTimezoneOffset() / 60;
  return [m - medio, m + medio];
}
function pintarCielo(hora) {
  const f = new Date(), h = hora == null ? f.getHours() + f.getMinutes() / 60 : hora, [sale, pone] = solDeHoy(f);
  const K = [[sale - 1.2, 'noche'], [sale, 'amanecer'], [sale + .5, 'amanecer'], [sale + 1.9, 'dia'], [pone - 1.7, 'dia'], [pone - .4, 'atardecer'], [pone + .15, 'atardecer'], [pone + 1.3, 'noche']];
  let a = 'noche', b = 'noche', k = 0;
  for (let i = 0; i < K.length - 1; i++) if (h >= K[i][0] && h < K[i + 1][0]) { a = K[i][1]; b = K[i + 1][1]; k = (h - K[i][0]) / (K[i + 1][0] - K[i][0]); }
  const e = document.documentElement.style, hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mez = (x, y) => (typeof x === 'number' ? (x + (y - x) * k).toFixed(3) : 'rgb(' + hex(x).map((v, i) => Math.round(v + (hex(y)[i] - v) * k)).join() + ')');
  for (const c in CIELOS[a]) { const x = CIELOS[a][c], y = CIELOS[b][c]; if (Array.isArray(x)) x.forEach((v, i) => e.setProperty('--' + c + '-' + (i + 1), mez(v, y[i]))); else e.setProperty('--' + c, mez(x, y)); }
  // La barra de estado del navegador acompaña al cielo o a la pared.
  const barra = { paisaje: mez(CIELOS[a].cielo[0], CIELOS[b].cielo[0]), playa: mez(CIELOS[a].cielo[0], CIELOS[b].cielo[0]), habitacion: mez(CIELOS[a].pared, CIELOS[b].pared) }, d = document.getElementById('app')?.dataset.d;
  DISENOS.forEach((x) => { x[2] = barra[x[0]] || x[2]; }); if (barra[d]) document.querySelector('meta[name=theme-color]').content = barra[d];
}
{ const h = new URLSearchParams(location.search).get('hora'), pinta = () => pintarCielo(h == null ? null : Number(h)); pinta(); setInterval(pinta, 60000); } // ?hora=13.5 sirve para ver otro momento

// ---------- Cambio de diseño ----------
// No se cambia de pantalla: cada pieza viaja de su sitio y forma en un diseño a los del otro mientras su aspecto se funde.
// Se hace con un doble del panel (el diseño que se va) y el panel de verdad (el que llega), pieza sobre pieza.
// "p" va de 0 a 1 y la mueve el dedo; al soltar la sigue un muelle que se puede volver a coger en cualquier momento.
// Cambio de diseño deslizando. Los dos diseños vecinos están siempre montados y pintados debajo del fondo (las copias), así que al
// mover el dedo solo hay que mover piezas: no se monta nada. Al llegar, el panel de verdad toma ese aspecto por debajo y releva a la copia.
//   alCambiar(d, suelto, copia): redibuja lo que no es solo CSS, en el panel (copia null) o en una copia.
//   alDia(copia): pone en una copia lo que cambia a cada momento (cifras, tiempos).
function crearCambio({ app, fondo, hojas, alCambiar, alDia }) {
  const flujo = matchMedia('(orientation: portrait), (max-width: 760px)'), calma = matchMedia('(prefers-reduced-motion: reduce)');
  const idx = (d) => Math.max(0, DISENOS.findIndex((x) => x[0] === d));
  let actual = 0, T = null; // T: transición en marcha
  const escala = () => document.documentElement.style.setProperty('--s', Math.min(innerWidth / ANCHO, innerHeight / ALTO));
  // Un fondo por diseño, siempre montado: el actual y sus dos vecinos quedan pintados de antemano, para que el cambio
  // no tenga que dibujar una pantalla entera en el primer fotograma. Los demás no ocupan memoria.
  fondo.innerHTML = DISENOS.map(([d]) => '<div class="fondo" data-d="' + d + '"><div class="arte">' + FONDOS[d]() + '</div></div>').join('');
  const capas = [...fondo.children];
  const N = DISENOS.length, TENUE = .002; // Safari no dibuja lo que tiene opacidad 0: con esto no se ve, pero queda pintado
  const lejos = (i) => (i - actual + N) % N, cerca = (i) => lejos(i) < 2 || lejos(i) === N - 1;
  function vecinos() { capas.forEach((c, i) => { c.style.display = cerca(i) ? '' : 'none'; c.style.opacity = 1; c.style.zIndex = i === actual ? 1 : 0; }); }
  const vestir = (e, d) => { e.dataset.d = d; e.classList.toggle('escena', !flujo.matches); };
  function poner(i) {
    const d = DISENOS[i][0]; actual = i;
    hojas.forEach((e) => (e.dataset.d = d)); vestir(app, d);
    capas.forEach((c) => c.classList.toggle('escena', !flujo.matches));
    document.querySelector('meta[name=theme-color]').content = DISENOS[i][2];
    capasListas(false); alCambiar(d, flujo.matches, null);
  }
  // Cada pieza lleva su capa ya hecha. Con el lienzo ampliado (iPad grande) se hacen al apoyar el dedo, para que en reposo las letras salgan nítidas.
  const hoja = document.createElement('style'); document.head.append(hoja);
  hoja.textContent = '.app:is(.capas, .doble) :is(' + Object.entries(PIEZAS).filter(([k]) => k !== 'lista' && k !== 'pager').map((x) => x[1]).join() + ', .tile, .list > *) { will-change: transform, opacity; }';
  const capasListas = (dedo) => app.classList.toggle('capas', dedo || flujo.matches || Math.min(innerWidth / ANCHO, innerHeight / ALTO) <= 1.02);

  // ---------- Copias ----------
  const copias = new Map(); // número de diseño: { el, vieja }
  const pagina = () => { const p = app.querySelector('.pager'); return p && p.clientWidth ? Math.round(p.scrollLeft / p.clientWidth) : 0; };
  function montar(i) {
    copias.get(i)?.el.remove();
    const el = app.cloneNode(true), d = DISENOS[i][0];
    el.className = 'app doble'; el.removeAttribute('id'); el.removeAttribute('style'); el.inert = true; el.setAttribute('aria-hidden', 'true'); vestir(el, d);
    app.after(el); // detrás del panel en el documento: así sus id repetidos nunca se encuentran antes que los buenos
    alCambiar(d, flujo.matches, el); alDia(el);
    const c = { el, vieja: false, pag: pagina() }; abrir(el, c.pag);
    if (flujo.matches) el.style.maxHeight = app.offsetHeight + 'px'; // que no alargue la página en el móvil
    copias.set(i, c); return c;
  }
  // Se montan con calma, de una en una y nunca con el dedo puesto.
  let tMontar;
  function repasar(ms = 160) {
    clearTimeout(tMontar);
    tMontar = setTimeout(() => {
      if (T || g || relevo) return repasar();
      copias.forEach((c, i) => { if (!cerca(i)) { c.el.remove(); copias.delete(i); } });
      const falta = [1, N - 1].map((n) => (actual + n) % N).find((i) => !copias.has(i) || copias.get(i).vieja);
      if (falta != null) { montar(falta); repasar(); }
    }, ms);
  }
  let clave = '';
  function refrescar(nueva) {
    if (nueva !== clave) { clave = nueva; copias.forEach((c) => (c.vieja = true)); repasar(); }
    else copias.forEach((c, i) => { if (i !== actual && !c.vieja) alDia(c.el); });
  }
  // Cómo crece cada pieza: 'plana' se estira, 'fila' escala por su altura pegada a la izquierda y el resto escala entera desde el centro.
  const PLANA = /^p[A-Z]|tile|seek|cover|circuito|radio|luces|marcador|mando|play/, FILA = /^(fila|claude|plan|limites)/;
  function medir(raiz) {
    const m = new Map(), lista = raiz.querySelector('.list').getBoundingClientRect(), piezas = [];
    for (const k in PIEZAS) if (k !== 'lista' && k !== 'pager') raiz.querySelectorAll(PIEZAS[k]).forEach((el) => piezas.push([k, el]));
    raiz.querySelectorAll('.tile').forEach((el, i) => piezas.push(['tile' + i, el]));
    raiz.querySelectorAll('.list > *').forEach((el, i) => piezas.push(['fila' + i, el]));
    piezas.forEach(([k, el]) => {
      const caja = el.getBoundingClientRect(); let r = caja;
      // De los textos se mide lo escrito y no la caja, para que las letras viajen encima de las letras.
      if (caja.width && el.matches('.hora, .date, .title, .artist, .reinicio, .sys')) { const g = document.createRange(); g.selectNodeContents(el.querySelector('.plana') || el); /* sin los rodillos ocultos: Safari puede contarlos en la esquina (0,0) */ const t = g.getBoundingClientRect(); if (t.width && !el.querySelector('.rodillos')?.offsetWidth) r = { left: t.left, top: t.top, width: Math.min(t.width, caja.width), height: Math.min(t.height, caja.height) }; }
      const fuera = !caja.width || (el.parentNode.classList.contains('list') && (caja.top > lista.bottom - 8 || caja.bottom < lista.top + 8)) || el.closest('[data-oculta]');
      m.set(k, { k, seguido: SEGUIDO.test(k), el, caja, r: { x: r.left, y: r.top, w: r.width, h: r.height }, fuera, plana: PLANA.test(k), fila: FILA.test(k) });
    });
    return m;
  }
  // Los atajos y la lista se desplazan dentro de su caja: durante el viaje la caja no recorta.
  function abrir(raiz, pag) { const p = raiz.querySelector('.pager'); if (p) { p.style.overflow = 'visible'; [...p.children].forEach((x, i) => { x.style.transform = 'translateX(' + -i * 100 + '%)'; if (i !== pag) { x.dataset.oculta = ''; x.style.visibility = 'hidden'; } else { delete x.dataset.oculta; x.style.visibility = ''; } }); } raiz.querySelector('.list').style.overflow = 'visible'; }
  function cerrar(raiz, pag) { const p = raiz.querySelector('.pager'); if (p) { [...p.children].forEach((x) => { x.style.transform = x.style.visibility = ''; delete x.dataset.oculta; }); p.style.overflow = ''; p.scrollLeft = pag * p.clientWidth; } raiz.querySelector('.list').style.overflow = ''; }
  const mezcla = (a, b, p) => a + (b - a) * p, suave = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  function empezar(dir) {
    if (relevo) relevo();
    const de = actual, a = (actual + dir + N) % N, pag = pagina(), c = copias.get(a) || montar(a), B0 = c.el;
    clearTimeout(tMontar);
    app.querySelector('.list').scrollTop = 0; abrir(app, pag); if (c.pag !== pag) abrir(B0, c.pag = pag);
    B0.style.maxHeight = '';
    const A = medir(app), B = medir(B0), s = app.classList.contains('escena') ? parseFloat(document.documentElement.style.getPropertyValue('--s')) : 1;
    // Lo que se estuviera moviendo por su cuenta (agujas, pilotos) se queda quieto: si no, cada fotograma redibuja esos relojes enteros.
    const quietas = app.getAnimations ? app.getAnimations({ subtree: true }) : []; quietas.forEach((x) => x.pause());
    capas[a].style.display = ''; capas[a].style.zIndex = 2; B0.style.zIndex = 1;
    T = { de, a, dir, pag, copia: B0, quietas, s, A, B, p: 0, v: 0, fondo: { el: capas[a] } };
    // Sin transiciones propias mientras se mueven, pieza a pieza: tocar una clase de todo el panel obligaría a recalcularlo entero.
    [A, B].forEach((m) => m.forEach((x) => { const e = x.el.style; if (x.fuera) e.visibility = 'hidden'; else { e.transformOrigin = '0 0'; e.transition = 'none'; } }));
    pintar(0); avisar(a);
  }
  function lugar(x, r, s) {
    let kx = r.w / x.r.w, ky = r.h / x.r.h;
    if (!x.plana) kx = ky = x.fila ? Math.min(ky, r.w / x.r.w * 1.15) : Math.sqrt(kx * ky);
    const cx = x.fila ? r.x - kx * (x.r.x - x.caja.left) : r.x + r.w / 2 - kx * (x.r.x + x.r.w / 2 - x.caja.left), cy = r.y + r.h / 2 - ky * (x.r.y + x.r.h / 2 - x.caja.top);
    return 'translate(' + ((cx - x.caja.left) / s).toFixed(2) + 'px,' + ((cy - x.caja.top) / s).toFixed(2) + 'px) scale(' + kx.toFixed(4) + ',' + ky.toFixed(4) + ')';
  }
  // Cómo se ve cada pieza en el punto p del cambio (0 el diseño de antes, 1 el nuevo): llama a poner(pieza, opacidad, sitio).
  const SEGUIDO = /^(hora|fecha|pReloj)$/; // dicen lo mismo en los dos diseños: se funden sin hueco, para que la hora nunca desaparezca
  function cuadro(p, poner) {
    // Las placas y los dibujos se funden uno sobre otro; los textos se turnan, con el cruce justo para que no se lean dos a la vez.
    const funde = (x) => x.plana || x.seguido, entra = (x) => (funde(x) ? suave(.3, .6, p) : suave(.42, .66, p)), sale = (x) => 1 - (funde(x) ? suave(.45, .7, p) : suave(.32, .56, p));
    const par = (a, b) => ({ x: mezcla(a.r.x, b.r.x, p), y: mezcla(a.r.y, b.r.y, p), w: Math.max(1, mezcla(a.r.w, b.r.w, p)), h: Math.max(1, mezcla(a.r.h, b.r.h, p)) });
    // La tarjeta del reloj que no tiene pareja viaja pegada a la hora: si se quedara atrás, la hora negra de Monoplaza se perdería en el asfalto.
    const ha = T.A.get('hora'), hb = T.B.get('hora'), h = ha && hb && !ha.fuera && !hb.fuera ? par(ha, hb) : null;
    const pegada = (x, s) => { const kx = h.w / s.r.w, ky = h.h / s.r.h; return { x: h.x + (x.r.x - s.r.x) * kx, y: h.y + (x.r.y - s.r.y) * ky, w: x.r.w * kx, h: x.r.h * ky }; };
    const una = (x, a, b, junta, sola, suya) => {
      if (x.fuera) return;
      if (x.k === 'pReloj' && h && !(a && b && !a.fuera && !b.fuera)) return poner(x, Math.max(TENUE, junta(x)), calma.matches ? null : lugar(x, pegada(x, suya), T.s));
      const hay = a && b && !a.fuera && !b.fuera, o = hay ? junta(x) : sola;
      poner(x, Math.max(TENUE, Math.round(o * 1000) / 1000), hay && o > 0 && !calma.matches ? lugar(x, par(a, b), T.s) : null);
    };
    poner(T.fondo, Math.max(TENUE, suave(0, .9, p)), null);
    T.A.forEach((a, k) => una(a, a, T.B.get(k), sale, 1 - suave(0, .35, p), ha));
    T.B.forEach((b, k) => una(b, T.A.get(k), b, entra, suave(.65, 1, p), hb));
  }
  // Con el dedo puesto: se escribe el estado tal cual, y solo lo que ha cambiado.
  function pintar(p) {
    T.p = p;
    cuadro(p, (x, o, lugar) => {
      if (x.o !== o) { x.o = o; x.el.style.opacity = o; }
      if (lugar && x.l !== lugar) { x.l = lugar; x.el.style.transform = lugar; }
    });
  }
  const limpiar = (m) => m.forEach(({ el: { style: e } }) => { e.visibility = e.opacity = e.transform = e.transformOrigin = e.transition = ''; });
  let relevo = null;
  function fin(llega) {
    const t = T; T = null; cancelAnimationFrame(rafDedo); rafDedo = 0;
    if (t.anims) { t.anims[0].onfinish = null; t.anims.forEach((a) => a.cancel()); }
    limpiar(t.B);
    t.quietas.forEach((x) => { try { x.play(); } catch (e) {} });
    if (!llega) { limpiar(t.A); cerrar(app, t.pag); t.copia.style.zIndex = ''; vecinos(); repasar(); return avisar(actual); }
    // La copia se queda a la vista mientras el panel de verdad se viste debajo; dos fotogramas después, ya pintado, la releva.
    app.classList.add('quieta'); app.style.opacity = TENUE;
    limpiar(t.A); poner(t.a); cerrar(app, t.pag); capas[actual].style.opacity = 1;
    try { localStorage.setItem('diseno', DISENOS[actual][0]); } catch (e) {}
    avisar(actual);
    relevo = () => {
      relevo = null; clearTimeout(tRelevo);
      app.style.opacity = ''; app.classList.remove('quieta'); t.copia.style.zIndex = ''; if (copias.has(t.a)) copias.get(t.a).vieja = true; // se montó antes; si vuelve a hacer falta, se rehace
      vecinos(); repasar(300);
    };
    const mio = relevo, tRelevo = setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (relevo === mio) mio(); })), 150);
  }
  // Muelle sin rebote: sigue con la velocidad que llevaba el dedo. Se calcula el recorrido entero y se le da hecho al navegador,
  // que lo mueve con la gráfica a los hercios de la pantalla aunque la página esté ocupada (requestAnimationFrame no pasa de 60
  // en Safari, y de 30 con ahorro de batería).
  const W = 13;
  const muelle = (m, t) => { const c = m.v0 + W * m.x0, e = Math.exp(-W * t); return [m.meta + (m.x0 + c * t) * e, (c - W * (m.x0 + c * t)) * e]; };
  function soltar(meta) {
    const m = T.m = { meta, x0: T.p - meta, v0: T.v }, puntos = [T.p], PASO = .03;
    const llegado = (p) => Math.abs(p - meta) < .002 || (meta ? p >= 1 : p <= 0);
    for (let t = PASO; t < 1.2; t += PASO) { const p = muelle(m, t)[0]; if (llegado(p)) break; puntos.push(Math.max(0, Math.min(1, p))); }
    puntos.push(meta);
    const pistas = new Map(); // pieza: [opacidades, sitios]
    puntos.forEach((p) => cuadro(p, (x, o, l) => { let q = pistas.get(x); if (!q) pistas.set(x, q = [[], []]); q[0].push(o); q[1].push(l); }));
    const op = { duration: (puntos.length - 1) * PASO * 1000, fill: 'both', easing: 'linear' };
    T.anims = [];
    pistas.forEach(([os, ls], x) => {
      if (os.some((o) => o !== os[0]) || x === T.fondo) T.anims.push(x.el.animate({ opacity: os }, op)); else x.el.style.opacity = x.o = os[0];
      // Donde la pieza no se ve no hay sitio calculado: se repite el más cercano.
      const i0 = ls.findIndex(Boolean); if (i0 < 0) return;
      let u = ls[i0]; ls = ls.map((l) => (u = l || u));
      if (ls.some((l) => l !== ls[0])) T.anims.push(x.el.animate({ transform: ls }, op));
    });
    const mia = T; T.anims[0].onfinish = () => { if (T === mia && T.m === m) fin(!!meta); };
  }
  // Coger el cambio en marcha: se queda donde se ve, con la velocidad que lleva.
  function parar() {
    if (!T || !T.anims) return;
    const [p, v] = muelle(T.m, (T.anims[0].currentTime || 0) / 1000);
    T.v = v; pintar(Math.max(0, Math.min(1, p))); T.anims.forEach((a) => a.cancel()); T.anims = T.m = null;
  }
  function ir(dir) { if (T) fin(true); empezar(dir); soltar(1); }

  // Nombre del diseño y puntos: salen al cambiar y se van solos.
  const aviso = document.createElement('div'); aviso.className = 'aviso-diseno'; aviso.setAttribute('role', 'status'); document.body.append(aviso);
  let tAviso;
  function avisar(i) { aviso.innerHTML = '<b>' + DISENOS[i][1] + '</b><span>' + DISENOS.map((_, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('') + '</span>'; aviso.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove('on'), 1700); }

  // Gesto: deslizar a los lados en cualquier parte salvo en barras, mandos y la fila de atajos (que ya se desliza sola).
  let g = null, tragar = 0, rafDedo = 0, pDedo = 0;
  const ancho = () => Math.max(220, innerWidth * .42);
  addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button || e.target.closest('.sheet, [role=slider], .circuito, .pager, .offline')) return;
    capasListas(true);
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, h: [[performance.now(), e.clientX]], coge: !!T, base: 0 };
    if (T) { parar(); g.base = T.p; g.dir = T.dir; g.vAntes = T.v; T.v = 0; }
  });
  addEventListener('pointermove', (e) => {
    if (!g || e.pointerId !== g.id) return;
    let dx = e.clientX - g.x; const dy = e.clientY - g.y;
    if (!g.mueve) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) < Math.abs(dy) && !g.coge) { g = null; return; }
      g.mueve = true; g.x = e.clientX; dx = 0; app.setPointerCapture?.(e.pointerId);
    }
    g.h.push([performance.now(), e.clientX]); if (g.h.length > 6) g.h.shift();
    if (!T) { if (!dx) return; g.dir = dx < 0 ? 1 : -1; empezar(g.dir); g.base = 0; }
    const p = g.base - dx * g.dir / ancho();
    if (p >= 1) { fin(true); g.x = e.clientX; g.base = 0; return; }
    if (p < 0) { fin(false); g.x = e.clientX; g.base = 0; return; }
    // El dedo manda más avisos que fotogramas hay: se pinta uno por fotograma, el último.
    pDedo = p; if (!rafDedo) rafDedo = requestAnimationFrame(() => { rafDedo = 0; if (T && !T.anims) pintar(pDedo); });
  });
  const acabar = (e) => {
    if (!g || e.pointerId !== g.id) return;
    const o = g; g = null; if (o.mueve) tragar = performance.now();
    if (!T) return;
    if (rafDedo) { cancelAnimationFrame(rafDedo); rafDedo = 0; T.p = pDedo; }
    const [t1, x1] = o.h[0], t2 = performance.now(), v = o.mueve && t2 > t1 ? (x1 - e.clientX) * o.dir / (t2 - t1) * 1000 / ancho() : (o.vAntes || 0);
    T.v = v; soltar(T.p + v * .25 > .3 ? 1 : 0); // con un tercio del recorrido basta, vaya lento o rápido
  };
  addEventListener('pointerup', acabar); addEventListener('pointercancel', acabar);
  // Safari se queda con el dedo en cuanto cree que se quiere mover la página, y entonces corta el gesto. Se le quita lo que es
  // de lado y, cuando la página cabe entera, también el rebote hacia arriba y abajo. Lo que se desplaza por dentro sigue igual.
  let toque = null;
  addEventListener('touchstart', (e) => { toque = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (!e.cancelable || !toque || e.target.closest('.sheet')) return;
    const lado = Math.abs(e.touches[0].clientX - toque.x) >= Math.abs(e.touches[0].clientY - toque.y);
    if (T || (g && (g.mueve || lado))) return e.preventDefault();
    if (e.target.closest('.pager') && lado) return;
    // En vertical y en móvil quien se desplaza puede ser el documento o el body, así que se miran los dos.
    const cabe = (c) => !c || c.scrollHeight <= c.clientHeight + 1;
    if (cabe(document.documentElement) && cabe(document.body) && cabe(e.target.closest('.list'))) e.preventDefault();
  }, { passive: false });
  // Soltar tras deslizar no pulsa el botón que hubiera debajo.
  addEventListener('click', (e) => { if (performance.now() - tragar < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('keydown', (e) => { if (e.target.closest?.('[role=slider], .sheet') || document.querySelector('.sheet.on')) return; if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1); });

  let medidas = innerWidth + 'x' + innerHeight;
  const recolocar = () => { const m = innerWidth + 'x' + innerHeight; if (m === medidas) return; medidas = m; escala(); if (T) fin(true); if (relevo) relevo(); copias.forEach((c) => c.el.remove()); copias.clear(); poner(actual); vecinos(); repasar(400); };
  addEventListener('resize', recolocar);
  escala();
  let d; try { d = new URLSearchParams(location.search).get('d') || localStorage.getItem('diseno'); } catch (e) {}
  poner(idx(d)); vecinos();
  // Letras e imágenes de los demás diseños, para que el primer cambio no llegue a medias.
  const listas = []; // se guardan para que el navegador no suelte las imágenes ya descodificadas
  setTimeout(() => {
    ['pista', 'coche-' + GARAJE.equipo, 'superdeportivo', 'arranque', 'arranque-abierto', 'marco-hexagono', 'hiperdeportivo', 'nogal'].forEach((n) => { const i = new Image(); i.src = 'disenos/' + n + '.webp'; i.decode().catch(() => {}); listas.push(i); });
    ['600 20px "Titillium Web"', '700 20px "Titillium Web"', '900 20px "Titillium Web"', '600 20px "Saira Condensed"', '700 20px "Saira Condensed"', '500 20px Sora', '600 20px Sora', '300 20px Outfit', '500 20px Outfit', '700 20px Nunito', '900 20px Nunito', '600 20px "Barlow Condensed"'].forEach((f) => document.fonts.load(f));
    document.fonts.ready.then(() => { copias.forEach((c) => (c.vieja = true)); repasar(); });
  }, 600);
  return { ir, refrescar, ocupado: () => !!(T || relevo), copias, get actual() { return DISENOS[actual][0]; }, flujo, pintar: (p) => T && pintar(p), empezar: (n) => empezar(n), fin: () => T && fin(true) };
}
