/* Jazzette — chapitre 5 : Les tonalités. Prototype sans dépendance. */
'use strict';

/* ================= Données ================= */
// a = armure : > 0 dièses, < 0 bémols, 0 aucune. rel = relative mineure (☾).
const TONS = [
  { id: 'do',  n: 'Do',  a: 0,  rel: 'La'  },
  { id: 'sol', n: 'Sol', a: 1,  rel: 'Mi'  },
  { id: 'fa',  n: 'Fa',  a: -1, rel: 'Ré'  },
  { id: 're',  n: 'Ré',  a: 2,  rel: 'Si'  },
  { id: 'sib', n: 'Si♭', a: -2, rel: 'Sol' },
  { id: 'la',  n: 'La',  a: 3,  rel: 'Fa♯' },
  { id: 'mib', n: 'Mi♭', a: -3, rel: 'Do'  },
  { id: 'mi',  n: 'Mi',  a: 4,  rel: 'Do♯' },
  { id: 'lab', n: 'La♭', a: -4, rel: 'Fa'  },
  { id: 'si',  n: 'Si',  a: 5,  rel: 'Sol♯'},
  { id: 'reb', n: 'Ré♭', a: -5, rel: 'Si♭' },
  { id: 'fas', n: 'Fa♯', a: 6,  rel: 'Ré♯' },
];
const BY = Object.fromEntries(TONS.map(t => [t.id, t]));
const ADD = [['do', 'sol', 'fa', 're'], ['sib', 'la'], ['mib', 'mi'], ['lab', 'si'], ['reb', 'fas']];
const knownAt = c => ADD.slice(0, c).flat();
const ROOT = { do: 0, sol: 7, fa: 5, re: 2, sib: 10, la: 9, mib: 3, mi: 4, lab: 8, si: 11, reb: 1, fas: 6 };   // note de la tonalité majeure (0 = do)

const SH = ['fa♯', 'do♯', 'sol♯', 'ré♯', 'la♯', 'mi♯'];
const FL = ['si♭', 'mi♭', 'la♭', 'ré♭', 'sol♭', 'do♭'];
// Hauteur sur la portée en demi-espaces au-dessus de la ligne du bas (mi4 = 0).
const STEP_SH = [8, 5, 9, 6, 3, 7, 4];   // fa5 do5 sol5 ré5 la4 mi5 si4
const STEP_FL = [4, 7, 3, 6, 2, 5, 1];   // si4 mi5 la4 ré5 sol4 do5 fa4

const GAMES = [null,
  { nom: 'Armure',   titre: "Trouve l'armure", fin: "Tu portes l'armure comme un chevalier !" },
  { nom: 'Tonalité', titre: 'Trouve la tonalité', fin: "Tu lis les ♯ et les ♭ d'un coup d'œil !" },
  { nom: 'Cousines', titre: 'Les cousines', fin: 'Les cousines se sont retrouvées !' },
  { nom: 'Duo',      titre: 'Duo', fin: 'Tous les duos se sont trouvés !' },
];
const ORDER = [3, 1, 2, 4];   // ordre des jeux dans un cycle : Cousines, Armure, Tonalité, Duo (on commence par les relatives)
const PAIRS_GOAL = 12;     // paires justes à réussir au solo du jeu Paires
const PAIRS_MAX_MISS = 4;  // mauvaises associations tolérées avant de rejouer le palier (à tester)
const SOLID_WINS = 3;      // réussites du premier coup pour devenir solide (à tester)

const accWords = a => a > 0 ? SH.slice(0, a).join(' ') : a < 0 ? FL.slice(0, -a).join(' ') : 'rien';
// Notation : M = majeur (FaM), m = mineur (Fam).
const tName = (fam, mode) => mode === 'M' ? BY[fam].n + 'M' : BY[fam].rel + 'm';
const fixMsg = (fam, mode) => `${tName(fam, mode)} : ${accWords(BY[fam].a)}.`;

/* ================= Utilitaires ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function sample(items, k, w = () => 1) {          // tirage sans remise, pondéré
  items = [...items]; const out = [];
  while (out.length < k && items.length) {
    const ws = items.map(w); let r = Math.random() * ws.reduce((x, y) => x + y, 0), i = 0;
    while (i < items.length - 1 && (r -= ws[i]) > 0) i++;
    out.push(items.splice(i, 1)[0]);
  }
  return out;
}
let token = 0;   // change quand on quitte un palier : les attentes en cours s'arrêtent
const sleep = ms => { const t = token; return new Promise(r => setTimeout(() => { if (t === token) r(); }, ms)); };
const tapOne = el => new Promise(r => el.addEventListener('click', () => r(el), { once: true }));
const tapAny = els => new Promise(r => els.forEach(e => e.addEventListener('click', () => r(e), { once: true })));
function skippable(ms) {
  return new Promise(res => {
    const t = token, t0 = Date.now(), g = $('#game'); let done = false;
    const fin = () => { if (done) return; done = true; g.removeEventListener('click', onc); if (t === token) res(); };
    const onc = () => { if (Date.now() - t0 > 500) fin(); };
    g.addEventListener('click', onc); setTimeout(fin, ms);
  });
}

/* ================= Icônes (SVG en trait fin) ================= */
const A = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  sun: `<svg class="ic sun" ${A}><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></svg>`,
  moon: `<svg class="ic moon" ${A}><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" fill="currentColor"/></svg>`,
  close: `<svg class="ic" ${A}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  tune: `<svg class="ic" ${A}><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg>`,
  lock: `<svg class="ic" ${A}><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
  check: `<svg class="ic" ${A}><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  bulb: `<svg class="ic" ${A}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>`,
  piano: `<svg class="ic" ${A}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 13v6M6 13v6M18 13v6"/><path d="M9 5v8M15 5v8" stroke-width="2.8"/></svg>`,
  arrow: `<svg class="ic" ${A}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
};
const sym = t => t.replace(/☀/g, ICON.sun).replace(/☾/g, ICON.moon);


/* ================= Illustrations (petits persos, SVG) ================= */
const PERSO = `<svg class="perso" viewBox="0 0 170 170" aria-hidden="true"><g fill="none" stroke="#2B2B33" stroke-width="2" stroke-linejoin="round"><path d="M30 22Q32 36 46 38Q32 40 30 54Q28 40 14 38Q28 36 30 22Z"/><path d="M146 40Q147 48 155 49Q147 50 146 58Q145 50 137 49Q145 48 146 40Z"/></g><path d="M62 30C98 20 138 36 140 78C142 118 122 136 102 138L44 138C20 130 10 100 16 66C22 44 40 36 62 30Z" fill="#2B2B33"/><ellipse cx="52" cy="150" rx="16" ry="9" fill="#2B2B33"/><ellipse cx="104" cy="150" rx="16" ry="9" fill="#2B2B33"/><circle cx="56" cy="76" r="13" fill="#fff"/><circle cx="96" cy="76" r="13" fill="#fff"/><circle cx="59" cy="78" r="6" fill="#2B2B33"/><circle cx="99" cy="78" r="6" fill="#2B2B33"/><circle cx="61" cy="75" r="2" fill="#fff"/><circle cx="101" cy="75" r="2" fill="#fff"/><path d="M60 104Q76 118 94 104" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M40 56Q52 48 64 54M88 54Q100 48 112 56" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`;
const BRAVO = `<svg class="perso big" viewBox="0 0 260 250" aria-hidden="true"><g fill="none" stroke="#2B2B33" stroke-width="2" stroke-linejoin="round"><path d="M36 40Q38 56 54 58Q38 60 36 76Q34 60 18 58Q34 56 36 40Z"/><path d="M228 70Q229 80 239 81Q229 82 228 92Q227 82 217 81Q227 80 228 70Z"/></g><rect x="196" y="18" width="14" height="14" rx="4" fill="#2B2B33" transform="rotate(20 203 25)"/><circle cx="52" cy="140" r="7" fill="#2B2B33"/><circle cx="214" cy="150" r="6" fill="#1F4FE0"/><circle cx="26" cy="104" r="5" fill="#1F4FE0"/><path d="M104 54L96 74L122 54Z" fill="#FAFAF7" stroke="#2B2B33" stroke-width="2" stroke-linejoin="round"/><rect x="68" y="14" width="124" height="44" rx="12" fill="#FAFAF7" stroke="#2B2B33" stroke-width="2"/><text x="130" y="46" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="700" font-size="26" letter-spacing="-1" fill="#2B2B33">BRAVO</text><g stroke="#2B2B33" stroke-width="16" stroke-linecap="round" fill="none"><path d="M70 150C48 140 44 112 56 96"/><path d="M190 150C212 140 216 112 204 96"/></g><circle cx="56" cy="92" r="12" fill="#2B2B33"/><circle cx="204" cy="92" r="12" fill="#2B2B33"/><g stroke="#2B2B33" stroke-width="14" stroke-linecap="round"><path d="M110 200V224"/><path d="M150 200V224"/></g><ellipse cx="108" cy="232" rx="18" ry="9" fill="#2B2B33"/><ellipse cx="152" cy="232" rx="18" ry="9" fill="#2B2B33"/><circle cx="130" cy="144" r="68" fill="#2B2B33"/><circle cx="106" cy="126" r="14" fill="#fff"/><circle cx="154" cy="126" r="14" fill="#fff"/><circle cx="109" cy="129" r="7" fill="#2B2B33"/><circle cx="157" cy="129" r="7" fill="#2B2B33"/><circle cx="112" cy="126" r="2.4" fill="#fff"/><circle cx="160" cy="126" r="2.4" fill="#fff"/><path d="M92 158Q130 196 168 158" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;

const CHEER = `<svg class="perso big" viewBox="0 0 260 250" aria-hidden="true"><g fill="none" stroke="#2B2B33" stroke-width="2" stroke-linejoin="round"><path d="M40 44Q42 58 56 60Q42 62 40 76Q38 62 24 60Q38 58 40 44Z"/><path d="M226 30Q227 40 237 41Q227 42 226 52Q225 42 215 41Q225 40 226 30Z"/></g><circle cx="30" cy="120" r="6" fill="#2B2B33"/><circle cx="232" cy="130" r="5" fill="#1F4FE0"/><g stroke="#1F4FE0" stroke-width="16" stroke-linecap="round" fill="none"><path d="M72 160C46 156 38 124 50 100"/><path d="M188 160C214 156 222 124 210 100"/></g><circle cx="50" cy="94" r="14" fill="#1F4FE0"/><circle cx="210" cy="94" r="14" fill="#1F4FE0"/><g stroke="#1F4FE0" stroke-width="14" stroke-linecap="round"><path d="M110 206V226"/><path d="M150 206V226"/></g><ellipse cx="108" cy="234" rx="18" ry="9" fill="#2B2B33"/><ellipse cx="152" cy="234" rx="18" ry="9" fill="#2B2B33"/><circle cx="130" cy="150" r="68" fill="#1F4FE0"/><circle cx="106" cy="134" r="14" fill="#fff"/><circle cx="154" cy="134" r="14" fill="#fff"/><circle cx="109" cy="136" r="7" fill="#2B2B33"/><circle cx="157" cy="136" r="7" fill="#2B2B33"/><circle cx="112" cy="133" r="2.4" fill="#fff"/><circle cx="160" cy="133" r="2.4" fill="#fff"/><path d="M88 112L120 120M172 112L140 120" stroke="#2B2B33" stroke-width="5" stroke-linecap="round"/><path d="M104 170Q130 186 156 170" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;

/* ================= Portée en SVG ================= */
const sharp = (x, y) => `<g class="gl"><path d="M${x - 2.6} ${y - 11}V${y + 13}M${x + 2.6} ${y - 13}V${y + 11}" stroke-width="1.3"/><path d="M${x - 5.8} ${y - 1.2}L${x + 5.8} ${y - 5}M${x - 5.8} ${y + 5.6}L${x + 5.8} ${y + 1.8}" stroke-width="2.6" stroke-linecap="butt"/></g>`;
const flat = (x, y) => `<g class="gl"><path d="M${x - 3} ${y - 17}V${y + 5}" stroke-width="1.5"/><path d="M${x - 3} ${y + 5}C${x + 2} ${y + 2.5} ${x + 7} ${y - 1.5} ${x + 4.2} ${y - 5}C${x + 2} ${y - 7.5} ${x - 3} ${y - 5} ${x - 3} ${y - 1}" stroke-width="1.7"/></g>`;
const CLEF = 'M8 52C8 56 14 56 14 51L14 8C14 3 19 3 19 8C19 15 8 20 8 29C8 37 15 40 20 37C24 34 22 27 17 27C12 27 11 33 15 35';   // clé de sol toute en arrondi
function staffSVG(a, compact = false) {
  const top = 38, gap = 10, bottom = top + 4 * gap, yOf = s => bottom - s * gap / 2;
  const n = Math.abs(a), steps = a > 0 ? STEP_SH : STEP_FL, names = a > 0 ? SH : FL, dx = 26;
  const W = compact ? Math.max(130, 72 + (n - 1) * dx + 24) : 240;   // compact : cartes du jeu Duo (plus étroites)
  let s = `<svg class="staff" viewBox="0 20 ${W} 88" aria-hidden="true">`;
  for (let i = 0; i < 5; i++) s += `<line class="ln" x1="4" x2="${W - 4}" y1="${top + i * gap}" y2="${top + i * gap}"/>`;
  s += compact ? `<g class="clef" transform="translate(14 ${top + 4}) scale(.8)"><path d="${CLEF}"/></g>`   // clé réduite de 20 % dans Duo
    : `<g class="clef" transform="translate(14 ${top - 2})"><path d="${CLEF}"/></g>`;
  for (let i = 0; i < n; i++) {
    const x = 72 + i * dx, y = yOf(steps[i]);
    s += (a > 0 ? sharp(x, y) : flat(x, y)) + `<text class="an" x="${x}" y="100">${names[i]}</text>`;   // nom sous le symbole
  }
  return s + '</svg>';
}

/* ================= État et sauvegarde ================= */
const KEY = 'jazzette-ch5-v1';
const fresh = () => ({ v: 1, done: 0, cards: {}, micro3: false, lessons: {}, dayOffset: 0, sound: true });
function load() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) { j.lessons = j.lessons || {}; return j; } } catch (e) {} return fresh(); }
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const today = () => new Date(Date.now() + S.dayOffset * 864e5).toISOString().slice(0, 10);
const card = id => (S.cards[id] ||= { ok: 0, days: [], fragile: false, solid: false, consec: 0 });

function recordOk(id) {
  const c = card(id); c.ok++; c.fragile = false; c.consec = 0;
  const d = today(); if (!c.days.includes(d)) c.days.push(d);
  if (c.ok >= SOLID_WINS && c.days.length >= 2) c.solid = true;   // dont une réussite un autre jour
  save();
}
function recordErr(id) {   // renvoie true si 2 erreurs de suite sur cette tonalité
  const c = card(id); c.ok = 0; c.days = []; c.solid = false; c.fragile = true; c.consec = (c.consec || 0) + 1;
  const twice = c.consec >= 2; if (twice) c.consec = 0;
  save(); return twice;
}

/* ================= Son (optionnel) ================= */
let actx;
function chime() {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    [660, 880].forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), s = t + i * .09;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.06, s + .02); g.gain.exponentialRampToValueAtTime(.001, s + .35);
      o.connect(g).connect(actx.destination); o.start(s); o.stop(s + .4);
    });
  } catch (e) {}
}

/* ================= Cartes ================= */
const tonEl = (fam, mode, btn = true) => {
  const t = btn ? 'button' : 'div';
  return h(`<${t} class="card ton ${mode}"><span class="nm">${tName(fam, mode)}</span>${ICON[mode === 'M' ? 'sun' : 'moon']}</${t}>`);
};
const accText = a => a === 0 ? 'aucun ♯ ni ♭' : accWords(a);
const txtEl = (a, btn = true, mode = null) => {
  const t = btn ? 'button' : 'div';
  return h(`<${t} class="card txt">${accText(a)}${mode ? `<span class="badge ${mode}">${ICON[mode === 'M' ? 'sun' : 'moon']}</span>` : ''}</${t}>`);
};
const armEl = (a, btn = true, mode = null) => {
  const t = btn ? 'button' : 'div';
  return h(`<${t} class="card arm">${staffSVG(a)}${mode ? `<span class="badge ${mode}">${ICON[mode === 'M' ? 'sun' : 'moon']}</span>` : ''}</${t}>`);
};

function link(a, b, shape = 'curve') {
  return;   // trait vert supprimé (décision Eva)
  const g = $('#game').getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  const X = v => (v - g.left).toFixed(1), Y = v => (v - g.top).toFixed(1);
  const ya = ra.top + ra.height / 2, yb = rb.top + rb.height / 2;
  let d;
  if (shape === 'curve') {
    const x = Math.min(g.right - 6, Math.max(ra.right, rb.right) + 14);
    d = `M${X(ra.right)},${Y(ya)}C${X(x)},${Y(ya)} ${X(x)},${Y(yb)} ${X(rb.right)},${Y(yb)}`;
  } else {   // 'edge' : du bord de la carte du haut au bord de la carte du bas (ou côte à côte)
    const [u, l] = ra.top <= rb.top ? [ra, rb] : [rb, ra];
    if (Math.abs(ya - yb) < 20) { const [lf, rt] = ra.left < rb.left ? [ra, rb] : [rb, ra]; d = `M${X(lf.right)},${Y(ya)}L${X(rt.left)},${Y(yb)}`; }
    else d = `M${X(u.left + u.width / 2)},${Y(u.bottom)}L${X(l.left + l.width / 2)},${Y(l.top)}`;
  }
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d); p.setAttribute('class', 'link'); p.setAttribute('pathLength', '1');
  $('#links').append(p); setTimeout(() => p.remove(), 1900);
}

/* ================= Questions ================= */
function buildQ(game, fam, K) {
  const f = BY[fam], others = K.filter(x => x !== fam);
  if (game === 1) {
    const decoys = sample(others, 2).map(x => ({ kind: 'arm', a: BY[x].a, right: false }));
    const md = S.micro3 ? pick(['M', 'm']) : 'M';   // ☀ et ☾ dès la micro-leçon
    return { game, fam, mode: md, prompt: { kind: 'ton', fam, mode: md },
      opts: shuffle([{ kind: 'arm', a: f.a, right: true }, ...decoys]) };
  }
  if (game === 2) {
    const md = S.micro3 ? pick(['M', 'm']) : 'M';   // les ☾ arrivent après la micro-leçon des cousines
    const decoys = sample(others, 2).map(x => ({ kind: 'ton', fam: x, mode: md, right: false }));
    const hint = md === 'M'
      ? (f.a > 0 ? 'La tonalité est la note juste au-dessus du dernier dièse.'
        : f.a < 0 ? (f.a === -1 ? 'Un seul bémol : c’est Fa.' : 'La tonalité est l’avant-dernier bémol.')
        : 'Aucune altération : c’est Do.')
      : 'La ☾ est la cousine d’une ☀ : cherche d’abord la ☀.';
    const asText = S.done >= 5 && Math.random() < .4;   // dès le cycle 2 : parfois les ♯ ♭ écrits au lieu de la portée
    return { game, fam, mode: md, hint, prompt: { kind: asText ? 'txt' : 'arm', a: f.a, mode: md },
      opts: shuffle([{ kind: 'ton', fam, mode: md, right: true }, ...decoys]) };
  }
  return { game: 3, fam, mode: 'M', prompt: { kind: 'arm', a: f.a }, opts: shuffle([
    { kind: 'ton', fam, mode: 'M', right: true }, { kind: 'ton', fam, mode: 'm', right: true },
    { kind: 'ton', fam: pick(others), mode: 'M', right: false }, { kind: 'ton', fam: pick(others), mode: 'm', right: false }]) };
}

const setMsg = (t, kind = '') => { const m = $('#msg'); m.className = 'msg ' + kind; m.innerHTML = t ? `<span>${t}</span>` : ''; };

async function ask(q, phase, bonus = false) {
  $('#gname').textContent = GAMES[q.game].titre;
  const st = $('#stage'); st.innerHTML = ''; st.className = ''; $('#links').innerHTML = ''; setMsg('');
  const tuto = phase === 'tuto';
  const P = q.prompt.kind === 'ton' ? tonEl(q.prompt.fam, q.prompt.mode, false)
    : q.prompt.kind === 'txt' ? txtEl(q.prompt.a, false, q.prompt.mode)
    : armEl(q.prompt.a, false, q.game === 2 ? q.prompt.mode : null);
  P.classList.add('prompt');
  const box = h(`<div class="${q.game === 3 ? 'grid2' : 'stack'}"></div>`);
  const O = q.opts.map((o, i) => {
    const e = o.kind === 'ton' ? tonEl(o.fam, o.mode) : armEl(o.a);
    e.dataset.right = o.right ? '1' : '0'; e.style.setProperty('--i', i);
    if (tuto) e.classList.add('pre');
    box.append(e); return e;
  });
  const wrap = h(`<div class="q g${q.game}"></div>`); wrap.append(P, box); st.append(wrap);
  const rights = O.filter(e => e.dataset.right === '1');

  /* ---- Tuto : aucune erreur possible, on touche la carte illuminée ---- */
  if (tuto) {
    await sleep(250); P.classList.add('lit'); await sleep(1000);
    O.forEach(e => e.classList.remove('pre')); await sleep(800);
    rights.forEach(e => e.classList.add('lit'));
    O.filter(e => !e.classList.contains('lit')).forEach(e => e.classList.add('dim'));
    for (const r of rights) {
      await tapOne(r); r.classList.remove('lit'); r.classList.add('good');
      link(P, r, q.game === 3 ? 'edge' : 'curve'); chime(); await sleep(450);
    }
    await sleep(700); P.classList.remove('lit'); return { ok: true };
  }

  /* ---- Solo / échauffement ---- */
  let hintBtn = null;
  if (q.game === 2) {
    hintBtn = h(`<button class="hintbtn">${ICON.bulb}<span>Indice</span></button>`);
    hintBtn.onclick = () => setMsg(sym(q.hint), 'hint');
    wrap.append(hintBtn);
  }
  let got = 0, wrong = null;
  for (;;) {
    const el = await tapAny(O.filter(e => !e.classList.contains('good')));
    if (el.dataset.right === '1') { el.classList.add('good'); if (++got === rights.length) break; }
    else { wrong = el; break; }
  }
  wrap.classList.add('lock'); if (hintBtn) hintBtn.remove();

  if (!wrong) {
    chime(); st.classList.add('flash'); recordOk(q.fam);
    await sleep(750); return { ok: true };
  }
  wrong.classList.add('bad');
  rights.forEach(r => { if (!r.classList.contains('good')) { r.classList.add('good'); link(P, r, q.game === 3 ? 'edge' : 'curve'); } });
  const text = q.game === 3 ? `${tName(q.fam, 'M')} et ${tName(q.fam, 'm')} : ${accWords(BY[q.fam].a)}.` : fixMsg(q.fam, q.mode);
  setMsg(text, 'err');
  if (phase === 'solo' && !bonus) run.errors++;
  const replay = recordErr(q.fam);
  await skippable(2800);
  return { ok: false, replay };
}

/* ================= Paires : 4 cartes à gauche, 4 à droite ================= */
// Chaque paire = une tonalité (☀ ou ☾) montrée sous deux formes parmi : tonalité, armure, ♯ ♭ écrits.
// Toujours une carte tonalité + une carte armure ou ♯ ♭ écrits (on reconnaît des tonalités, on ne lit pas de partition). La tonalité est à gauche ou à droite.
const mkPair = fam => { const o = pick(['arm', 'txt']); return { fam, mode: pick(['M', 'm']), kinds: Math.random() < .5 ? ['ton', o] : [o, 'ton'] }; };
function pairEl(p, side) {
  const k = p.kinds[side === 'L' ? 0 : 1];
  const e = k === 'ton' ? tonEl(p.fam, p.mode) : k === 'arm' ? h(`<button class="card arm">${staffSVG(BY[p.fam].a, true)}</button>`) : txtEl(BY[p.fam].a);
  e._p = p; e._side = side; e._k = k; return e;
}
async function pairs(phase, fams, K, goalN) {
  $('#gname').textContent = GAMES[4].titre;
  const st = $('#stage'); st.innerHTML = ''; st.className = ''; $('#links').innerHTML = ''; setMsg('');
  const tuto = phase === 'tuto', goal = tuto ? fams.length : (goalN || PAIRS_GOAL);
  const ps = fams.map(mkPair);
  const colL = h('<div class="pcol"></div>'), colR = h('<div class="pcol"></div>'), grid = h('<div class="pgrid"></div>');
  shuffle(ps).forEach(p => colL.append(pairEl(p, 'L')));
  shuffle(ps).forEach(p => colR.append(pairEl(p, 'R')));
  grid.append(colL, colR); st.append(grid);
  const mark = (i, v) => { run.dots[run.phase][i] = v; drawDots(); };
  const cards = () => $$('.card', grid);

  if (tuto) {   /* aucune erreur possible : on touche les deux cartes illuminées */
    grid.classList.add('guided');
    for (let i = 0; i < goal; i++) {
      const a = cards().find(e => e._side === 'L' && !e.classList.contains('good') && e._p === ps[i]);
      const b = cards().find(e => e._side === 'R' && e._p === ps[i]);
      for (const e of [a, b]) { e.classList.add('lit'); await tapOne(e); e.classList.remove('lit'); e.classList.add('sel'); await sleep(350); }
      a.classList.remove('sel'); b.classList.remove('sel'); a.classList.add('good'); b.classList.add('good'); chime(); mark(i, 'ok'); await sleep(900);
    }
    return { ok: true };
  }

  return new Promise(resolve => {
    let sel = null, locked = false, done = 0, miss = 0; const missed = new Set();
    const onScreen = () => new Set(cards().map(e => e._p.fam));
    grid.addEventListener('click', async ev => {
      const el = ev.target.closest('.card'); if (!el || locked || el.classList.contains('good')) return;
      if (!sel) { sel = el; el.classList.add('sel'); return; }
      if (sel === el) { el.classList.remove('sel'); sel = null; return; }
      if (sel._side === el._side) { sel.classList.remove('sel'); sel = el; el.classList.add('sel'); return; }
      const a = sel, b = el; sel = null; a.classList.remove('sel'); locked = true;
      if (a._p === b._p) {
        a.classList.add('good'); b.classList.add('good'); chime();
        if (!missed.has(a._p.fam)) recordOk(a._p.fam);
        mark(done++, 'ok'); await sleep(550);
        if (done >= goal) return resolve({ ok: true });
        const free = K.filter(f => !onScreen().has(f) || f === a._p.fam);
        const np = mkPair(sample(free.filter(f => f !== a._p.fam), 1, f => 1 + (card(f).fragile ? 3 : 0))[0] || a._p.fam);
        a.replaceWith(pairEl(np, 'L')); b.replaceWith(pairEl(np, 'R'));
        locked = false; return;
      }
      miss++; const t = [a, b].find(x => x._k === 'ton') || a;
      missed.add(a._p.fam); missed.add(b._p.fam); a.classList.add('bad'); b.classList.add('bad');
      recordErr(t._p.fam); if (t._k === 'ton') setMsg(fixMsg(t._p.fam, t._p.mode), 'err');
      await sleep(1700); setMsg(''); a.classList.remove('bad'); b.classList.remove('bad'); locked = false;
      if (miss > PAIRS_MAX_MISS) resolve({ lost: true, missed: [...missed] });
    });
  });
}

/* ================= Déroulé d'un palier ================= */
let run = null;
const stripHTML = (list, before) => list.map(f => {
  const c = S.cards[f] || {}, cls = c.solid ? 'solid' : c.fragile ? 'fragile' : '';
  return `<span class="chip ${cls}${before && c.solid && !before.has(f) ? ' pop' : ''}">${BY[f].n}M</span>`;
}).join('');
const drawStrip = (K, before) => { $('#strip').innerHTML = stripHTML(K, before); };
function drawDots() {
  $('#dots').innerHTML = ['warm', 'tuto', 'solo'].filter(k => run.dots[k].length)
    .map(k => `<span class="grp ${k}${run.phase === k ? ' cur' : ''}">${run.dots[k].map(s => `<i class="${s}"></i>`).join('')}</span>`).join('');
}

async function runQ(q, phase, i, K) {
  const r = await ask(q, phase);
  run.dots[phase][i] = r.ok ? 'ok' : 'bad'; drawDots();
  if (r.replay) {   // 2 erreurs de suite : la même tonalité, aussitôt, dans un autre jeu
    const g2 = pick([1, 2, 3].filter(x => x !== q.game && (x !== 3 || S.micro3)));
    await ask(buildQ(g2, q.fam, K), 'solo', true);
  }
  return r;
}

/* ================= Début de cycle : micro-leçon des relatives, puis on écoute 2 gammes ================= */
function micro(f) {
  return new Promise(res => {
    openSheet(`<div class="micro">${PERSO}<h2>Les relatives</h2>
      <p class="big">${sym(`${tName(f, 'M')} ☀ et ${tName(f, 'm')} ☾ ont la même armure. On dit qu’elles sont relatives.`)}</p>
      <div class="grid1"><div class="card ton M"><span class="nm">${tName(f, 'M')}</span>${ICON.sun}</div><div class="card ton m"><span class="nm">${tName(f, 'm')}</span>${ICON.moon}</div></div></div>
      <button class="primary" id="mOk">OK</button>`, true);
    $('#mOk').onclick = () => { closeSheet(); res(); };
  });
}

/* Clavier de piano : toutes les touches (noires comprises) restent visibles, même hors de la gamme */
const MAJ = [0, 2, 4, 5, 7, 9, 11, 12], MIN = [0, 2, 3, 5, 7, 8, 10, 12];
const WHITE = { 0: 'do', 2: 'ré', 4: 'mi', 5: 'fa', 7: 'sol', 9: 'la', 11: 'si' };
const midiHz = m => 440 * 2 ** ((m - 69) / 12);
function pianoHTML(lo = 60, hi = 84) {
  const whites = []; for (let m = lo; m <= hi; m++) if (WHITE[m % 12]) whites.push(m);
  const w = 100 / whites.length;
  let s = '<div class="piano">' + whites.map(m => `<div class="wk" data-m="${m}"><span>${WHITE[m % 12]}</span></div>`).join('');
  let wi = -1;
  for (let m = lo; m <= hi; m++) {
    if (WHITE[m % 12]) { wi++; continue; }
    s += `<div class="bk" data-m="${m}" style="left:${((wi + 1) * w - w * .3).toFixed(3)}%;width:${(w * .6).toFixed(3)}%"></div>`;
  }
  return s + '</div>';
}
function playNote(f, t, d, v = 1) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18 * v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + .05);
}
function listen(f) {   // la même gamme posée sur la ☀ puis sur sa ☾ relative
  return new Promise(res => {
    openSheet(`<div class="micro">${PERSO}<h2>Écoute</h2>
      <p class="big">${sym('Touche ☀, puis ☾. Mêmes notes : on se pose juste ailleurs.')}</p>
      ${pianoHTML()}
      <div class="grid1"><button class="card ton M" id="hM"><span class="nm">${tName(f, 'M')}</span>${ICON.sun}</button><button class="card ton m" id="hm"><span class="nm">${tName(f, 'm')}</span>${ICON.moon}</button></div></div>
      <button class="primary" id="mOk" disabled>OK</button>`, true);
    const heard = new Set(); let busy = false;
    const play = async mode => {
      if (busy) return; busy = true;
      $$('.wk,.bk').forEach(k => k.classList.remove('on', 'M', 'm'));
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') await actx.resume();
      } catch (e) {}
      const base = 60 + (mode === 'M' ? ROOT[f] : (ROOT[f] + 9) % 12);
      const notes = (mode === 'M' ? MAJ : MIN).map(i => base + i);
      const t0 = actx ? actx.currentTime + .05 : 0;
      for (let i = 0; i < notes.length; i++) {
        const last = i === notes.length - 1, k = $(`[data-m="${notes[i]}"]`);
        try { if (actx) playNote(midiHz(notes[i]), t0 + i * .42, last ? 1.4 : .5); } catch (e) {}
        await new Promise(r => setTimeout(r, i === 0 ? 50 : 420));
        if (!k) { busy = false; return; }
        k.classList.add('on', mode);
      }
      heard.add(mode); busy = false; if (heard.size === 2) $('#mOk').disabled = false;
    };
    $('#hM').onclick = () => play('M'); $('#hm').onclick = () => play('m');
    $('#mOk').onclick = () => { closeSheet(); res(); };
  });
}
async function lessons(c) {   // les 2 nouvelles tonalités du cycle (☀ et leur ☾)
  const fams = ADD[c - 1].slice(0, 2);
  await micro(fams[0]);
  for (const f of fams) await listen(f);
}

async function playPalier(n) {
  const my = ++token;
  const c = Math.ceil(n / 4), g = ORDER[(n - 1) % 4], K = knownAt(c), fresh = ADD[c - 1], old = K.filter(f => !fresh.includes(f));
  const fragileW = f => 1 + (card(f).fragile ? 3 : 0);
  run = { n, c, g, phase: '', errors: 0, dots: { warm: c >= 2 ? ['', '', ''] : [], tuto: ['', '', '', ''], solo: ['', '', '', ''] } };
  const before = new Set(K.filter(f => card(f).solid));
  closeSheet(); show('game'); drawStrip(K); drawDots(); $('#stage').innerHTML = ''; setMsg('');

  /* 0. Début de cycle : micro-leçon des relatives, puis on écoute 2 gammes */
  if ((!S.lessons[c] && (n - 1) % 4 === 0) || !S.micro3) { await lessons(c); if (my !== token) return; S.lessons[c] = true; S.micro3 = true; save(); }

  /* 1. Échauffement (dès le cycle 2) : 3 questions d'anciens paliers, en solo */
  if (c >= 2) {
    run.phase = 'warm'; drawDots();
    const fams = sample(old, 3, fragileW);
    for (let i = 0; i < 3; i++) await runQ(buildQ(pick(S.micro3 ? [1, 2, 3] : [1, 2]), fams[i], old), 'warm', i, old);
  }

  /* 2. Tuto : 4 tours, aucune erreur possible */
  run.phase = 'tuto'; drawDots();
  const tutoFams = c === 1 ? ADD[0] : shuffle([...fresh, ...sample(old, 4 - fresh.length, fragileW)]);
  if (g === 4) await pairs('tuto', tutoFams, K);
  else for (let i = 0; i < 4; i++) { await ask(buildQ(g, tutoFams[i], K), 'tuto'); run.dots.tuto[i] = 'ok'; drawDots(); }
  run.dots.tuto = ['ok', 'ok', 'ok', 'ok'];

  /* 3. Solo : 4 tours, 2 erreurs = palier rejoué */
  run.phase = 'solo'; run.errors = 0; drawDots();
  const soloFams = c === 1 ? shuffle(ADD[0]) : sample(K, 4, f => 1 + (fresh.includes(f) ? 3 : 0) + (card(f).fragile ? 3 : 0));
  let lost = false, retry = [];
  if (g === 4) { run.dots.solo = Array(PAIRS_GOAL).fill(''); drawDots(); const r = await pairs('solo', soloFams, K); if (r.lost) { lost = true; retry = r.missed; } }
  else for (let i = 0; i < 4; i++) {
    const r = await runQ(buildQ(g, soloFams[i], K), 'solo', i, K);
    if (!r.ok) retry.push(soloFams[i]);
    if (run.errors >= 2) { lost = true; retry.push(...soloFams.slice(i + 1)); break; }
  }
  /* Perdu : écran d'encouragement, puis on refait seulement les questions qui ont eu des erreurs */
  while (lost) {
    await new Promise(res => {
      openSheet(`<div class="micro">${CHEER}<h2>Tu peux le faire !</h2><p class="big">On refait les questions ratées.</p></div><button class="primary" id="mOk">Réessayer</button>`, true);
      $('#mOk').onclick = () => { closeSheet(); res(); };
    });
    if (my !== token) return;
    run.phase = 'solo'; run.errors = 0; lost = false;
    const fams = [...new Set(retry)].slice(0, 4); retry = [];
    if (g === 4) {
      const all = [...fams, ...shuffle(K.filter(f => !fams.includes(f)))].slice(0, 4);
      run.dots.solo = Array(fams.length).fill(''); drawDots();
      const r = await pairs('solo', all, K, fams.length);
      if (r.lost) { lost = true; retry = r.missed; }
    } else {
      run.dots.solo = Array(fams.length).fill(''); drawDots();
      for (let i = 0; i < fams.length; i++) {
        const r = await runQ(buildQ(g, fams[i], K), 'solo', i, K);
        if (!r.ok) retry.push(fams[i]);
      }
      lost = retry.length > 0;
    }
  }

  /* 4. Fin : la phrase du jeu, puis le palier suivant démarre directement */
  S.done = Math.max(S.done, n); save();
  drawStrip(K, before); $('#stage').classList.add('fin'); $('#links').innerHTML = '';
  chime(); setMsg('');
  await new Promise(res => {   // félicitations : plein écran, petit perso
    openSheet(`<div class="micro">${BRAVO}<h2>Palier réussi</h2><p class="big">${GAMES[g].fin}</p></div><button class="primary" id="mOk">Continuer</button>`, true);
    $('#mOk').onclick = () => { closeSheet(); res(); };
  });
  if (my !== token) return;
  return n >= 20 ? showEnd() : playPalier(n + 1);
}

/* ================= Écrans ================= */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); window.scrollTo(0, 0); }
function openSheet(html, full = false) { const s = $('#sheet'); s.className = 'sheet' + (full ? ' full' : ''); s.innerHTML = `<div class="panel">${html}</div>`; s.hidden = false; }
function closeSheet() { $('#sheet').hidden = true; $('#sheet').innerHTML = ''; $('#sheet').className = 'sheet'; }

const chap = () => { try { return localStorage.getItem('jazzette-ch') === '6' ? 6 : 5; } catch (e) { return 5; } };   // chapitre affiché (5 ou 6)
function renderHome() {
  token++; closeSheet(); run = null;
  if (chap() === 6 && typeof renderHome6 === 'function') return renderHome6();
  const next = Math.min(S.done + 1, 20), kc = Math.ceil(next / 4), known = knownAt(kc);
  const strip = TONS.map(t => {
    const c = S.cards[t.id] || {}, cls = c.solid ? 'solid' : c.fragile ? 'fragile' : '';
    return `<span class="chip ${known.includes(t.id) ? cls : 'off'}">${t.n}M</span>`;
  }).join('');
  let path = '';
  for (let c = 1; c <= 5; c++) {
    let tiles = '';
    for (let i = 1; i <= 4; i++) {
      const n = (c - 1) * 4 + i, st = n <= S.done ? 'done' : n === S.done + 1 ? 'now' : 'locked';
      tiles += `<button class="tile ${st}" data-n="${n}" ${st === 'locked' ? 'disabled' : ''}><b>${n}</b><small>${GAMES[ORDER[i - 1]].nom}</small>${st === 'done' ? ICON.check : st === 'locked' ? ICON.lock : ''}</button>`;
    }
    const lk = c > kc, lf = ADD[c - 1].slice(0, 2);
    const lrow = `<button class="lesson${lk ? ' locked' : ''}" data-c="${c}" ${lk ? 'disabled' : ''}>${ICON.piano}<span class="lt">Les relatives</span><span class="ls">${lf.map(f => BY[f].n + 'M ' + BY[f].rel + 'm').join(' · ')}</span></button>`;
    path += `<section><div class="cyc-h"><span>Cycle ${c}</span><span>${c === 1 ? '' : '+ ' + ADD[c - 1].map(f => BY[f].n + 'M').join(' ')}</span></div>${lrow}<div class="tiles">${tiles}</div></section>`;
  }
  const finished = S.done >= 20;
  $('#home').innerHTML = `${typeof chSwitch === 'function' ? chSwitch(5) : ''}
    <div class="top"><div><h1>Les tonalités</h1></div><button class="ico" id="hdbg" aria-label="Menu debug">${ICON.tune}</button></div>
    <div class="strip">${strip}</div>
    <div class="path">${path}</div>
    <div class="cta"><button class="primary" id="go">${finished ? 'Récompense' : 'Palier ' + next}${ICON.arrow}</button></div>`;
  $('#hdbg').onclick = openDebug;
  $('#go').onclick = () => finished ? showEnd() : playPalier(next);
  $$('.tile:not(.locked)').forEach(t => t.onclick = () => playPalier(+t.dataset.n));
  $$('.lesson:not(.locked)').forEach(b => b.onclick = async () => { await lessons(+b.dataset.c); });   // revoir la micro-leçon et les gammes
  show('home');
}

function showEnd() {
  token++; closeSheet();
  const order = ['do', 'sol', 're', 'la', 'mi', 'si', 'fas', 'reb', 'lab', 'mib', 'sib', 'fa'];
  let w = '<svg class="wheel" viewBox="-130 -130 260 260"><circle class="ring" r="98"/><circle class="ring" r="58"/>';
  order.forEach((f, i) => {
    const an = i / 12 * 2 * Math.PI - Math.PI / 2, c = Math.cos(an), s = Math.sin(an);
    w += `<g class="wd" style="--d:${i * 70}ms"><circle cx="${c * 98}" cy="${s * 98}" r="19" fill="#FFE9A8"/><text x="${c * 98}" y="${s * 98 + 4}">${BY[f].n}M</text>
      <circle cx="${c * 58}" cy="${s * 58}" r="15" fill="#C9D8F5"/><text class="s" x="${c * 58}" y="${s * 58 + 3.5}">${BY[f].rel}m</text></g>`;
  });
  w += '</svg>';
  $('#end').innerHTML = `${w}<h2>Chapitre 5 terminé.</h2><p>Prochain chapitre : le II-V-I.</p>
    <button class="primary ghost" id="back" style="max-width:300px;margin-top:10px">Retour</button>`;
  $('#back').onclick = renderHome;
  show('end');
}

/* ================= Menu debug ================= */
function openDebug() {
  const grid = Array.from({ length: 20 }, (_, i) => `<button class="dbtn${run && run.n === i + 1 ? ' cur' : ''}" data-go="${i + 1}">${i + 1}</button>`).join('');
  openSheet(`<h3>Debug</h3><p class="sm">Sauter à un palier (progression : ${S.done}/20)</p><div class="dgrid">${grid}</div>
    <div class="drow"><button class="dbtn" id="dDay">Jour suivant (+${S.dayOffset})</button><button class="dbtn" id="dSnd">Son : ${S.sound ? 'oui' : 'non'}</button></div>
    <div class="drow"><button class="dbtn" id="dSolid">Cartes solides</button><button class="dbtn" id="dMicro">Micro-leçon à revoir</button></div>
    <div class="drow"><button class="dbtn" id="dEnd">Fin du chapitre</button><button class="dbtn danger" id="dReset">Tout remettre à zéro</button></div>
    <button class="dbtn wide" id="dClose">Fermer</button>`);
  const refresh = () => { if (!run) renderHome(); openDebug(); };
  $$('[data-go]').forEach(b => b.onclick = () => { const n = +b.dataset.go; S.done = Math.max(S.done, n - 1); save(); playPalier(n); });
  $('#dDay').onclick = () => { S.dayOffset++; save(); refresh(); };
  $('#dSnd').onclick = () => { S.sound = !S.sound; save(); refresh(); };
  $('#dSolid').onclick = () => { TONS.forEach(t => { S.cards[t.id] = { ok: 3, days: ['2000-01-01', today()], fragile: false, solid: true, consec: 0 }; }); save(); refresh(); };
  $('#dMicro').onclick = () => { S.micro3 = false; S.lessons = {}; save(); refresh(); };
  $('#dEnd').onclick = () => showEnd();
  $('#dClose').onclick = closeSheet;
  let armed = false;
  $('#dReset').onclick = e => {
    if (!armed) { armed = true; e.target.textContent = 'Toucher encore pour confirmer'; return; }
    S = fresh(); save(); renderHome();
  };
}

/* ================= Démarrage ================= */
$('#quit').innerHTML = ICON.close; $('#gdbg').innerHTML = ICON.tune;
$('#quit').onclick = renderHome; $('#gdbg').onclick = openDebug;
renderHome();

if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
