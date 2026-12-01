/* Jazzette — chapitre 6 : Les accords. Prototype, sans dépendance.
   Réutilise les outils de app.js (openSheet, ask-like, ICON, CLEF, PERSO…). Notation anglo-saxonne (C D E F G A B). */
'use strict';

/* ================= Données ================= */
const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
// d = rang diatonique de la tonique (C4 = 0), sig = armure (−1 : B♭, +1 : F♯), semi = demi-tons au-dessus de C
const KEYS6 = [{ t: 'F', d: 3, sig: -1, semi: 5 }, { t: 'C', d: 0, sig: 0, semi: 0 }, { t: 'G', d: 4, sig: 1, semi: 7 }];
const FLORD = ['B', 'E', 'A', 'D', 'G', 'C', 'F'], SHORD = ['F', 'C', 'G', 'D', 'A', 'E', 'B'], FLD = [6, 9, 5, 8, 4, 7, 3];   // ordre des ♭ et des ♯ ; rang diatonique de chaque ♭ à la clé
const nm6 = (k, d) => { const L = LET[((d % 7) + 7) % 7]; return L + (k.sig < 0 && FLORD.slice(0, -k.sig).includes(L) ? '♭' : k.sig > 0 && SHORD.slice(0, k.sig).includes(L) ? '♯' : ''); };
// tonalités à ♭ pour les accords tendus : B♭ (2 ♭), E♭ (3 ♭)
const KB = { Bb: { t: 'B♭', d: 6, sig: -2, semi: 10 }, Eb: { t: 'E♭', d: 2, sig: -3, semi: 3 } };
const KFLAT = [{ k: KEYS6[1], dest: 'F', up: 'G', dk: KEYS6[0] }, { k: KEYS6[0], dest: 'B♭', up: 'C', dk: KB.Bb }, { k: KB.Bb, dest: 'E♭', up: 'F', dk: KB.Eb }];
const nat = (x, y) => `<g class="gl"><path d="M${x - 3} ${y - 11}V${y + 5}M${x + 3} ${y - 5}V${y + 11}" stroke-width="1.4"/><path d="M${x - 3} ${y - 3}L${x + 3} ${y - 5}M${x - 3} ${y + 5}L${x + 3} ${y + 3}" stroke-width="2.4" stroke-linecap="butt"/></g>`;
const lowName = k => k.sig > 0 ? nm6(k, k.d + 6).replace('♯', '') : nm6(k, k.d + 6) + '♭';
const acc = t => String(t).replace(/[♭♯]/g, m => `<span class="fl">${m}</span>`);   // ♭ ♯ écrits plus petits
const WHOLE = [0, 2, 4, 5, 7, 9, 11, 12];   // demi-tons au-dessus de la tonique, degré par degré
const X6 = n => 138 + 24 * (n - 1);              // abscisse du degré n (24 px par degré)
const Y6 = d => 108 - (d - 2) * 8;               // hauteur d'une note sur la portée (E4 = ligne du bas)
const C6 = { house: '#DBBFEE', sun: '#FFDD55', moon: '#9090C3', mount: '#B4E67E', cloud: '#FFBBD1' };
const INK6 = '#2B2B33';

/* ================= Pictos : pleins, sans forme colorée autour. ☀ et ☾ = ceux du chapitre 5 ================= */
const PIC = {
  house: `<path d="M6 27L26 9L46 27" fill="none" stroke="${C6.house}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 25V40a5 5 0 0 0 5 5H34a5 5 0 0 0 5-5V25L26 15Z" fill="${C6.house}"/><rect x="22" y="31" width="8" height="14" rx="3" fill="#FAFAF7"/>`,
  mount: `<path d="M5 44L21 14L29 28L35 20L47 44Z" fill="${C6.mount}" stroke="${C6.mount}" stroke-width="4" stroke-linejoin="round"/>`,
  cloud: `<path d="M14 40a9 9 0 0 1-1-17.9A12 12 0 0 1 36 18a10 10 0 0 1 3 21.9Z" fill="${C6.cloud}"/>`,
};
const picSvg = (role, x, y, s) => (role === 'sun' || role === 'moon')
  ? ICON[role].replace('<svg class="ic ', `<svg x="${x}" y="${y}" width="${s}" height="${s}" style="width:${s}px;height:${s}px" class="ic `)
  : `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 52 52" aria-hidden="true">${PIC[role]}</svg>`;
const picHtml = (role, s = 44) => (role === 'sun' || role === 'moon')
  ? ICON[role].replace('<svg class="ic ', `<svg style="width:${s}px;height:${s}px" class="ic `)
  : `<svg width="${s}" height="${s}" viewBox="0 0 52 52" aria-hidden="true">${PIC[role]}</svg>`;

/* ================= Figure : portée + notes + pictos + points + degrés ================= */
function fig6(o) {
  const k = o.k, third = o.third || 'sun', degs = o.degs || [1], low = !!o.low;   // low : la 7e un demi-pas plus bas (F7)
  const col = n => n === 1 ? C6.house : n === 3 ? C6[third] : n === 5 ? C6.mount : C6.cloud;
  const role = n => n === 1 ? 'house' : n === 3 ? third : n === 5 ? 'mount' : 'cloud';
  const showPic = o.pictos !== false && !o.white, rows = o.dots || o.labels;
  const H = o.h || (rows ? 226 : o.tonic ? 190 : 126);
  let s = `<svg class="c6s" viewBox="0 24 342 ${H}" role="img" aria-label="Portée en ${k.t}M">`;
  s += `<path stroke="#CFCEC7" stroke-width="1.2" d="M0 44H342M0 60H342M0 76H342M0 92H342M0 108H342"/>`;
  s += `<g class="clef" transform="translate(0 24.8) scale(2.1)"><path d="${CLEF}"/></g>`;
  for (let i = 0; i < -k.sig; i++) { const fx = 50 + i * 10, fy = Y6(FLD[i]) + 1; s += `<g transform="translate(${fx} ${fy}) scale(.85) translate(${-fx} ${-fy})">${flat(fx, fy)}</g>`; }
  if (k.sig > 0) s += `<g transform="translate(56 44) scale(1.6) translate(-56 -44)">${sharp(56, 44)}</g>`;
  const order = o.order || degs, semiOf = n => n === 1 ? 0 : n === 3 ? (third === 'moon' ? 3 : 4) : n === 5 ? 7 : (low ? 10 : 11);
  const note = (n, x, outline) => { const g = noteG(n, x, outline); return o.anim ? `<g class="stp" data-s="${semiOf(n)}" style="animation-delay:${(order.indexOf(n) * (o.step || .4)).toFixed(2)}s">${g}</g>` : g; };
  const noteG = (n, x, outline) => {
    const d = k.d + n - 1, y = Y6(d);
    let r = d >= 12 ? `<path stroke="#CFCEC7" stroke-width="1.2" d="M${x - 17} ${y}H${x + 17}"/>` : '';
    if (d <= 0) r += `<path stroke="#CFCEC7" stroke-width="1.2" d="M${x - 17} ${y}H${x + 17}"/>`;
    if (n === 3 && third === 'moon') r += flat(x - 19, y + 1);
    if (n === 7 && low) r += k.sig > 0 ? nat(x - 19, y) : flat(x - 19, y + 1);
    return r + `<ellipse cx="${x}" cy="${y}" rx="10.5" ry="7.6" fill="${o.white ? '#fff' : col(n)}"${outline ? ` stroke="${INK6}" stroke-width="2.6"` : o.white ? ' stroke="#B9B9B2" stroke-width="1.4"' : ' stroke="none"'}/>`;
  };
  const out = o.outline;     // seule la note entourée (la tonique / la fondamentale, ou la note demandée) a un contour noir
  if (o.stacked) { degs.forEach(n => { s += note(n, 100, n === out); }); s += `<path stroke="#CFCEC7" stroke-width="1.6" stroke-dasharray="2 5" d="M120 30V122"/>`; }
  if (o.ghost) s += `<ellipse cx="${X6(8)}" cy="${Y6(k.d + 7)}" rx="10.5" ry="7.6" fill="#fff" stroke="#B9B9B2" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  const nx = n => n === 3 && third === 'moon' ? X6(2.5) : n === 7 && low ? X6(6.5) : X6(n);   // la tierce ☾ tombe sur le demi-pas
  if (!o.stackOnly) degs.forEach(n => { s += note(n, nx(n), n === out); });
  if (o.tonic) {
    s += `<text x="${X6(1)}" y="168" text-anchor="middle" class="t1">${nm6(k, k.d)}</text><text x="${X6(1)}" y="188" text-anchor="middle" class="t2">1er degré</text>`;
  }
  if (showPic && !o.tonic) {
    degs.forEach(n => { s += picSvg(role(n), X6(n) - 22, 140, 44); });
    if (o.ghost) s += `<g opacity=".55">${picSvg('house', X6(8) - 15, 147, 30).replace(/#DBBFEE/g, '#C9C9C2')}</g>`;
  }
  if (o.dots || o.labels) {
    const up = Math.max(...degs), mark = {}; let idx = 0;
    degs.forEach(n => { mark[n === 3 && third === 'moon' ? 2.5 : n === 7 && low ? 6.5 : n] = col(n); });
    const st = i => `class="stp" data-s="${i}" style="animation-delay:${(idx++ * .32).toFixed(2)}s"`;
    for (let d = 1; d <= up; d++) {
      const sm = WHOLE[d - 1];
      if (o.dots) s += `<circle ${st(sm)}${mark[d] ? ' data-c="1"' : ''} cx="${X6(d)}" cy="202" r="${mark[d] ? 7 : 5}" fill="${mark[d] || '#D9D8D2'}"/>`;
      if (o.labels) s += `<text class="dg${d % 2 ? ' o' : ''} stp" data-s="${sm}" style="animation-delay:${((idx - 1) * .32).toFixed(2)}s" x="${X6(d)}" y="238" text-anchor="middle">${d}</text>`;
      if (o.dots && d < up && WHOLE[d] - sm === 2) s += `<circle ${st(sm + 1)}${mark[d + .5] ? ' data-c="1"' : ''} cx="${X6(d + .5)}" cy="202" r="${mark[d + .5] ? 7 : 3}" fill="${mark[d + .5] || '#D9D8D2'}"/>`;
    }
    if (o.ghost) s += `<circle cx="${X6(8)}" cy="202" r="5" fill="none" stroke="#B9B9B2" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>` + (o.labels ? `<text x="${X6(8)}" y="238" text-anchor="middle" class="dg x">8</text>` : '');
  }
  return s + '</svg>';
}

/* ================= Son : arpège puis accord (triade : fondamentale, tierce, quinte) ================= */
async function audio6() {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') await actx.resume(); return true; } catch (e) { return false; }
}
// notes jouées l'une après l'autre (offsets en demi-tons depuis la tonique) ; renvoie la durée en ms
async function seq6(k, offs, gap = .7, dur = 1.1) {
  if (!(await audio6())) return 0;
  const t0 = actx.currentTime + .05;
  offs.forEach((o, i) => playNote(midiHz(60 + k.semi + o), t0 + i * gap, dur));
  return offs.length * gap * 1000;
}
async function playChord6(k, mode, seventh) {   // arpège puis accord : fondamentale, tierce, quinte (+ 7e)
  if (!(await audio6())) return;
  const offs = [0, mode === 'moon' ? 3 : 4, 7].concat(seventh === 'low' ? [10] : seventh ? [11] : []), t0 = actx.currentTime + .05;
  offs.forEach((o, i) => playNote(midiHz(60 + k.semi + o), t0 + i * .3, 1.0));
  offs.forEach(o => playNote(midiHz(60 + k.semi + o), t0 + offs.length * .3 + .25, 1.8));
  return offs.length * 300 + 250 + 1800;
}
let demoTok = 0;
// notes qui se dessinent une à une : chaque note sonne quand elle apparaît et reste allumée ; puis l'accord entier
async function drawSound6(el, k, after = true) {
  const tok = ++demoTok, alive = () => tok === demoTok && document.body.contains(el);
  if (!(await audio6())) return;
  const items = $$('g.stp[data-s]', el); if (!items.length) return;
  const dl = e => parseFloat(e.style.animationDelay), end = Math.max(...items.map(dl)) + .5, t0 = actx.currentTime + .05;
  items.forEach(e => playNote(midiHz(60 + k.semi + (+e.dataset.s)), t0 + dl(e), end - dl(e) + .3, .8));
  if (!after) return;
  await sleep(end * 1000 + 600); if (!alive()) return;
  playOffs6(k, items.map(e => +e.dataset.s));
}
async function playOffs6(k, offs) {   // les notes de l'accord en arpège rapide, puis ensemble ; renvoie la durée (ms)
  if (!(await audio6())) return 0;
  const t0 = actx.currentTime + .05;
  offs.forEach((o, i) => playNote(midiHz(60 + k.semi + o), t0 + i * .13, .7));
  offs.forEach(o => playNote(midiHz(60 + k.semi + o), t0 + offs.length * .13 + .1, 1.1));
  return offs.length * 130 + 100 + 700;
}
// 1) l'accord entier, 2) le découpage : un petit son par pas ; chaque note de l'accord reste allumée quand son rond arrive, 3) l'accord entier
async function demo6(el, k) {
  const tok = ++demoTok, alive = () => tok === demoTok && document.body.contains(el);
  const offs = $$('circle[data-c]', el).map(e => +e.dataset.s);
  el.classList.add('wait');
  if (!offs.length || !(await audio6())) { el.classList.remove('wait'); return; }
  await sleep(await playOffs6(k, offs)); if (!alive()) return;
  el.classList.remove('wait');
  const dots = $$('circle.stp', el), end = Math.max(...dots.map(e => parseFloat(e.style.animationDelay))) + .6, t0 = actx.currentTime + .05;
  dots.forEach(e => {
    const f = midiHz(60 + k.semi + (+e.dataset.s)), at = parseFloat(e.style.animationDelay);
    if (e.dataset.c) playNote(f, t0 + at, end - at + .4, .8); else playNote(f, t0 + at, .3, .45);
  });
  await sleep(end * 1000 + 700); if (!alive()) return;
  playOffs6(k, offs);
}

/* ================= Leçons (5) ================= */
const LES6 = [
  { k: 'La tonique', title: k => `La tonalité de ${k.t}M`, kick: 'Chapitre 6', sub: 'La tonique en est le cœur.<br>La note repère, la note de repos.', tl: 'La tonique', ts: 'FM', icon: 'note',
    fig: k => fig6({ k, degs: [1], tonic: true, white: true, outline: 1 }) },
  { k: 'La maison', title: () => 'La fondamentale, la maison', kick: 'Notre premier accord', sub: 'Le point de départ de l’accord.<br>Ici, c’est aussi la tonique.', tl: 'La maison', ts: 'fondamentale', icon: 'house',
    fig: k => fig6({ k, degs: [1], outline: 1, dots: 1, labels: 1 }) },
  { k: 'La montagne', title: () => 'La dominante, la montagne', kick: 'On monte', sub: 'Le point culminant de l’accord.<br>Elle crée une attente : on veut revenir à la maison.', tl: 'La montagne', ts: 'dominante', icon: 'mount',
    fig: k => fig6({ k, degs: [1, 5], stacked: true, outline: 1, dots: 1, labels: 1 }) },
  { k: 'Écoute', title: () => 'Monter, descendre', kick: 'Écoute', sub: 'De la maison à la montagne.<br>Puis dans l’autre sens.', tl: 'Monter, descendre', ts: 'écoute', icon: 'play',
    fig: k => fig6({ k, degs: [1, 5], outline: 1, dots: 1, labels: 1 }),
    listen: [{ html: () => pairHtml('house', 'mount'), snd: k => seq6(k, [0, 7]) }, { html: () => pairHtml('mount', 'house'), snd: k => seq6(k, [7, 0]) }] },
  { k: '☀ ou ☾', title: () => '☀ ou ☾', kick: 'Au milieu', sub: 'Entre la maison et la montagne.<br>Écoute les deux.', tl: 'Le milieu', ts: 'tierce', icon: 'sun', pick: true,
    fig: (k, third) => fig6({ k, degs: [1, 3, 5], stacked: true, outline: 1, third, dots: 1, labels: 1 }) },
  { k: 'La 7e', title: () => 'La 7e, la sensible', kick: 'Un aimant vers la maison', sub: 'À un demi-ton de la tonique<br>(8e degré).<br>Elle pousse à rentrer à la maison.', tl: 'La 7e', ts: 'sensible', icon: 'cloud',
    fig: k => fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, ghost: 1, dots: 1, labels: 1 }) },
  { k: 'Avec le nuage', title: () => 'Avec ou sans nuage ?', kick: 'Écoute', sub: 'La 7e ajoute une couleur.<br>Écoute les deux.', tl: 'Avec le nuage', ts: 'écoute', icon: 'cloud',
    fig: k => fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, h: 190 }),
    listen: [{ html: () => rowHtml(['house', 'sun', 'mount']), snd: k => playChord6(k, 'sun', false) }, { html: () => rowHtml(['house', 'sun', 'mount', 'cloud']), snd: k => playChord6(k, 'sun', true) }] },
  { k: 'Doux ou tendu', title: () => 'Doux ou tendu', kick: 'Un demi-pas de plus', sub: 'Le nuage peut descendre d’un demi-pas.<br>Écoute les deux.', tl: 'Doux ou tendu', ts: 'nuage', icon: 'cloud', dt: true, key: 0,
    fig: (k, t, low) => fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, dots: 1, labels: 1, low }) },
  { k: 'Dans G', title: () => 'Dans G', kick: 'Le ♯ de la clé', sub: 'Le nuage doux est F♯.<br>C’est le ♯ de la clé.', tl: 'Dans G', ts: 'armure', icon: 'cloud', dt: true, key: 2,
    fig: (k, t, low) => fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, dots: 1, labels: 1, low }) },
  { k: 'Les points', title: () => 'Pose les points', kick: 'Sur la ligne', sub: 'Chaque point est un demi-pas.<br>On pose la ☀ ou ☾,<br>la montagne, le nuage.', tl: 'Les points', ts: 'poser', icon: 'house', key: 2,
    fig: k => fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, dots: 1 }) },
  { k: 'Où il va', title: () => 'Où il veut aller', kick: 'Pour les ♭', sub: 'F7 est tendu : il veut partir.<br>Il arrive chez B♭.<br>Son E♭ devient un ♭ de la clé.', tl: 'Où il va', ts: 'les ♭', icon: 'cloud', res: true, key: 0,
    fig: (k, t, to) => to ? fig6({ k: KB.Bb, degs: [1, 3, 5], stacked: true, outline: 1, dots: 1, labels: 1, h: 226 }) : fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, dots: 1, labels: 1, low: true }) },
];
const DOWN = `<svg class="dn" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="${INK6}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ARROW = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="${INK6}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const pairHtml = (a, b) => `<span class="lrow">${picHtml(a, 34)}${ARROW}${picHtml(b, 34)}</span>`;
const rowHtml = r => `<span class="lrow">${r.map(x => picHtml(x, r.length > 3 ? 28 : 32)).join('')}</span>`;
const lessonIcon = n => n === 'play' ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="${INK6}"/></svg>` : n === 'note' ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="8" ry="5.8" fill="#fff" stroke="${INK6}" stroke-width="2"/></svg>` : `<span class="lpic">${picHtml(n, 24)}</span>`;

function lesson6(i) {   // une leçon plein écran ; renvoie 'next' ou 'quit'
  return new Promise(res => {
    const L = LES6[i], k = KEYS6[L.key || 0];
    const bars = LES6.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('');
    openSheet(`<div class="c6l">
      <div class="c6bar"><button class="ico" id="c6x" aria-label="Fermer">${ICON.close}</button><div class="c6prog">${bars}</div></div>
      <div class="c6body">
        <div class="c6t"><div class="kk">${L.kick}</div><h2${L.title(k).length > 8 ? ' class="s30"' : ''}>${acc(sym(L.title(k)))}</h2><p>${acc(sym(L.sub))}</p></div>
        <div class="c6fig" id="c6fig">${L.fig(k, 'sun', false)}</div>
        ${L.listen ? `<div class="c6two">${L.listen.map((b, j) => `<button class="card c6c" data-lis="${j}">${b.html()}</button>`).join('')}</div>` : ''}
        ${L.dt ? `<div class="c6two"><button class="card c6c sel" id="d-0"><span class="nm">Doux</span></button><button class="card c6c" id="d-1"><span class="nm">Tendu</span></button></div>` : ''}
        ${L.res ? `<div class="c6two"><button class="card c6c sel" id="r-0"><span class="nm">F7</span></button><button class="card c6c" id="r-1"><span class="nm">${acc('B♭M')}</span></button></div>` : ''}
        ${L.pick ? `<div class="c6two"><button class="card c6c sel" id="p-sun">${picHtml('sun', 40)}</button><button class="card c6c" id="p-moon">${picHtml('moon', 40)}</button></div>` : ''}
      </div>
      <button class="primary" id="c6n">${i === LES6.length - 1 ? 'OK' : 'Suivant'}</button></div>`, true);
    $('#c6x').onclick = () => { closeSheet(); res('quit'); };
    $('#c6n').onclick = () => { closeSheet(); res('next'); };
    if (L.dt) [0, 1].forEach(j => {
      $('#d-' + j).onclick = () => {
        $('#d-0').classList.toggle('sel', j === 0); $('#d-1').classList.toggle('sel', j === 1);
        $('#c6fig').innerHTML = L.fig(k, 'sun', j === 1); demo6($('#c6fig'), k);
      };
    });
    if (L.res) [0, 1].forEach(j => {
      $('#r-' + j).onclick = () => {
        $('#r-0').classList.toggle('sel', j === 0); $('#r-1').classList.toggle('sel', j === 1);
        $('#c6fig').innerHTML = L.fig(k, 'sun', j === 1);
        if (j === 0) demo6($('#c6fig'), k); else { ++demoTok; playChord6(k, 'sun', 'low'); setTimeout(() => playChord6(KB.Bb, 'sun'), 2300); }
      };
    });
    if (L.listen) $$('[data-lis]').forEach(b => b.onclick = () => L.listen[+b.dataset.lis].snd(k));
    if ($('#c6fig').innerHTML.includes('stp')) demo6($('#c6fig'), k);
    if (L.pick) ['sun', 'moon'].forEach(m => {
      $('#p-' + m).onclick = () => {
        $('#p-sun').classList.toggle('sel', m === 'sun'); $('#p-moon').classList.toggle('sel', m === 'moon');
        $('#c6fig').innerHTML = L.fig(k, m); demo6($('#c6fig'), k);
      };
    });
  });
}
async function lessons6(list) { for (const i of list) { if (await lesson6(i) === 'quit') return false; } return true; }

/* ================= Questions (3 jeux) ================= */
const G6 = {
  peak: { titre: 'Trouve la montagne', fin: 'Tu grimpes jusqu’à la montagne !' },
  listen: { titre: 'Écoute l’accord', fin: 'Tu entends la couleur de l’accord !' },
  picto: { titre: 'Les pictos', fin: 'Tu lis les accords d’un coup d’œil !' },
  dir: { titre: 'Monte ou descend', fin: 'Tu entends où l’on va !' },
  cloud: { titre: 'Le nuage', fin: 'Tu entends la 7e !' },
  tense: { titre: 'Doux ou tendu', fin: 'Tu entends la différence !' },
  points: { titre: 'Pose les points', fin: 'Tu poses l’accord sur les points !' },
  where: { titre: 'Où il va', fin: 'Tu entends où il veut aller !' },
  build: { titre: 'Construis l’accord', fin: 'Tu sais construire un accord !' },
};
const PLAYBTN = `<button class="c6play" id="c6play" aria-label="Écouter"><svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="#FAFAF7"/></svg></button>`;
function q6(g) {
  const k = pick(KEYS6);
  if (g === 'peak') {
    const right = nm6(k, k.d + 4), others = shuffle([1, 2, 3, 5, 6]).slice(0, 3).map(i => nm6(k, k.d + i));
    return { g, k, q: `La maison est ${nm6(k, k.d)}.<br>Où est la montagne ?`, prompt: fig6({ k, degs: [1], outline: 1, pictos: false, anim: 1 }), draw: 1, drawAfter: false,
      reveal: () => fig6({ k, degs: [1, 5], outline: 5, pictos: false, anim: 1 }), revealMs: 2000,
      opts: shuffle([{ html: `<span class="nm">${right}</span>`, right: true }, ...others.map(n => ({ html: `<span class="nm">${n}</span>` }))]),
      err: `5 pas : ${[0, 1, 2, 3, 4].map(i => nm6(k, k.d + i)).join(' ')}.<br>La montagne est ${right}.` };
  }
  if (g === 'listen') {
    const mode = pick(['sun', 'moon']);
    return { g, k, mode, q: 'Écoute l’accord.<br>Quelle couleur ?', prompt: PLAYBTN, big: true,
      opts: ['sun', 'moon'].map(m => ({ html: picHtml(m, 46), right: m === mode })),
      reveal: () => fig6({ k, third: mode, degs: [1, 3, 5], stacked: true, stackOnly: true, pictos: false, h: 126, anim: 1 }), revealMs: 2900,
      err: sym(`C’était ${mode === 'sun' ? '☀' : '☾'}. ${mode === 'sun' ? 'Clair.' : 'Sombre.'}`) };
  }
  if (g === 'dir') {
    const up = Math.random() < .5, to = up ? 'mount' : 'house';
    return { g, k, q: 'Écoute.<br>Où va-t-on ?', prompt: PLAYBTN, big: true, snd: () => seq6(k, up ? [0, 7] : [7, 0]),
      opts: shuffle(['mount', 'house'].map(r => ({ html: picHtml(r, 50), right: r === to }))),
      reveal: () => fig6({ k, degs: [1, 5], order: up ? [1, 5] : [5, 1], pictos: false, anim: 1, step: .6 }), revealMs: 2400,
      err: up ? 'On monte vers la montagne.' : 'On rentre à la maison.' };
  }
  if (g === 'cloud') {
    const third = pick(['sun', 'moon']), first = Math.random() < .5;   // first : le nuage est dans le 1er accord
    const play = async () => { await playChord6(k, third, first); await sleep(2600); await playChord6(k, third, !first); };
    return { g, k, q: 'Écoute les deux.<br>Où est le nuage ?', prompt: PLAYBTN, big: true, snd: play,
      opts: [1, 2].map(i => ({ html: `<span class="nm">${i}</span>`, right: (i === 1) === first })),
      reveal: () => fig6({ k, third, degs: [1, 3, 5, 7], stacked: true, stackOnly: true, pictos: false, h: 126, anim: 1 }), revealMs: 3200,
      err: `Le nuage est dans le ${first ? 1 : 2}.` };
  }
  if (g === 'tense') {
    const low = Math.random() < .5;
    return { g, k, q: 'Écoute.<br>Doux ou tendu ?', prompt: PLAYBTN, big: true, snd: () => playChord6(k, 'sun', low ? 'low' : true),
      opts: [{ html: '<span class="nm">Doux</span>', right: !low }, { html: '<span class="nm">Tendu</span>', right: low }],
      reveal: () => fig6({ k, degs: [1, 3, 5, 7], stacked: true, stackOnly: true, pictos: false, h: 126, anim: 1, low }), revealMs: 3200,
      err: low ? `Le nuage est un demi-pas plus bas (${lowName(k)}) : tendu.` : `Le nuage est collé à la maison (${nm6(k, k.d + 6)}) : doux.` };
  }
  if (g === 'points') { const b = q6('build'); b.g = 'points'; b.build = false; b.points = true; b.q = `Pose<br>${b.q.split('<br>')[1]}`; return b; }
  if (g === 'where') {
    const F = pick(KFLAT);
    return { g, k: F.k, q: 'Écoute.<br>Où veut-il aller ?', prompt: PLAYBTN, big: true, snd: () => playChord6(F.k, 'sun', 'low'),
      opts: shuffle([{ html: `<span class="nm">${F.dest}</span>`, right: true }, { html: `<span class="nm">${F.up}</span>` }]),
      after: () => { playChord6(F.k, 'sun', 'low'); setTimeout(() => playChord6(F.dk, 'sun'), 2600); },
      err: `${lowName(F.k)} est le dernier ♭ de ${F.dest}.` };
  }
  if (g === 'pointsb') {
    const F = pick(KFLAT), name = nm6(F.k, F.k.d) + '7';
    return { g: 'points', k: F.k, third: 'sun', cl: 2, points: true, dest: F.dest, q: `Pose<br>${name}` };
  }
  if (g === 'build') {
    const third = pick(['sun', 'moon']), cl = third === 'sun' ? pick([0, 1, 2]) : 0;   // cl : 0 sans nuage, 1 nuage doux (M7), 2 nuage tendu (7)
    const name = nm6(k, k.d) + (third === 'moon' ? 'm' : cl === 2 ? '' : 'M') + (cl ? '7' : '');
    const want = ['house', third, 'mount'].concat(cl ? ['cloud'] : []);
    return { g, k, third, want, cl, build: true, q: `Construis<br>${acc(name)}`,
      err: `${acc(name)} : ${want.map(r => ({ house: 'maison', sun: '☀', moon: '☾', mount: 'montagne', cloud: cl === 2 ? 'nuage plus bas' : 'nuage' })[r]).join(', ')}.` };
  }
  const n = pick([1, 3, 5, 7]), roles = { 1: 'house', 3: 'sun', 5: 'mount', 7: 'cloud' }, names = { 1: 'la maison', 3: 'la tierce', 5: 'la montagne', 7: 'la 7e' };
  return { g, k, q: 'Quelle est la note<br>entourée ?', prompt: fig6({ k, degs: [1, 3, 5, 7], white: true, outline: n, anim: 1, step: .35 }), draw: 1,
    opts: shuffle(Object.entries(roles).map(([m, r]) => ({ html: picHtml(r, 50), right: +m === n }))),
    err: `${nm6(k, k.d + n - 1)} : ${names[n]}.` };
}

async function ask6(q) {
  $('#gname').textContent = G6[q.g].titre;
  const st = $('#stage'); st.innerHTML = ''; st.className = ''; setMsg('');
  if (q.points) return askPoints6(q);
  if (q.build) return askBuild6(q);
  const wrap = h(`<div class="q c6q"><div class="c6p"><div class="c6qt">${acc(q.q)}</div><div class="c6pr">${q.prompt}</div></div><div class="grid2 c6g"></div></div>`);
  const box = $('.c6g', wrap);
  const O = q.opts.map(o => { const e = h(`<button class="card c6c${q.big ? ' big' : ''}">${acc(o.html)}</button>`); e.dataset.right = o.right ? '1' : '0'; box.append(e); return e; });
  st.append(wrap);
  const snd = q.snd || (q.g === 'listen' ? () => playChord6(q.k, q.mode) : null);
  if (snd) { $('#c6play').onclick = snd; sleep(350).then(snd); }
  const box0 = $('.c6pr', wrap), reveal = () => { if (!q.reveal) return; box0.innerHTML = q.reveal(); drawSound6(box0, q.k, q.drawAfter !== false); };
  if (q.draw) drawSound6(box0, q.k, q.drawAfter !== false);
  const el = await tapAny(O);
  wrap.classList.add('lock');
  if (q.after) q.after();
  if (el.dataset.right === '1') { el.classList.add('good'); chime(); st.classList.add('flash'); reveal(); await sleep(q.reveal ? q.revealMs : 750); return { ok: true }; }
  el.classList.add('bad'); O.filter(e => e.dataset.right === '1').forEach(e => e.classList.add('good'));
  setMsg(acc(sym(q.err)), 'err'); reveal(); await skippable(q.reveal ? Math.max(3000, q.revealMs + 600) : 3000);
  return { ok: false };
}

async function askPoints6(q) {   // on pose l'accord sur la ligne de points : chaque point = un demi-pas
  $('#gname').textContent = G6.points.titre;
  const st = $('#stage'); st.innerHTML = ''; st.className = ''; setMsg('');
  const k = q.k, SEMI = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12], BIG = [0, 2, 4, 5, 7, 9, 11, 12];
  const steps = [{ r: q.third, s: q.third === 'moon' ? 3 : 4, d: 3 }, { r: 'mount', s: 7, d: 5 }].concat(q.cl ? [{ r: 'cloud', s: q.cl === 2 ? 10 : 11, d: 7 }] : []);
  const names = [nm6(k, k.d), nm6(k, k.d + 2) + (q.third === 'moon' ? '♭' : ''), nm6(k, k.d + 4)].concat(q.cl ? [q.cl === 2 ? lowName(k) : nm6(k, k.d + 6)] : []);
  const wrap = h(`<div class="q c6q"><div class="c6p"><div class="c6qt">${acc(q.q)}</div><div class="c6pr" id="c6b"></div><div class="c6next" id="c6nx"></div></div><div class="c6dots" id="c6d"></div></div>`);
  st.append(wrap);
  let i = 0, bad = false;
  const draw = () => {
    const done = steps.slice(0, i);
    $('#c6b').innerHTML = fig6({ k, third: q.third, degs: [1].concat(done.map(x => x.d)), stacked: true, pictos: false, h: 126, stackOnly: true, low: done.some(x => x.r === 'cloud') && q.cl === 2 });
    $('#c6nx').innerHTML = [{ r: 'house' }].concat(steps).map((x, j) => `<span class="${j <= i ? '' : 'dim'}">${picHtml(x.r, j === i + 1 ? 40 : 30)}</span>`).join('');
  };
  const col = { house: C6.house, sun: C6.sun, moon: C6.moon, mount: C6.mount, cloud: C6.cloud };
  $('#c6d').innerHTML = SEMI.map(sm => `<button class="pt" data-s="${sm}"><i class="${BIG.includes(sm) ? 'b' : 'h'}"${sm === 0 ? ` style="background:${C6.house}"` : ''}></i></button>`).join('');
  draw();
  await new Promise(res => $$('#c6d .pt').forEach(b => b.onclick = () => {
    if (i >= steps.length) return;
    const sm = +b.dataset.s, want = steps[i];
    if (sm === want.s) {
      b.firstChild.style.background = col[want.r]; i++; draw(); seq6(k, [sm], .1, .7);
      if (i === steps.length) res();
    } else { bad = true; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); }
  }));
  wrap.classList.add('lock');
  const msg = names.join(' ') + (q.dest ? `.<br>${lowName(k)} : le dernier ♭ de ${q.dest} !` : '') + (q.cl === 1 && k.sig > 0 ? `.<br>${nm6(k, k.d + 6)} : le ♯ de la clé !` : '');
  playChord6(k, q.third, q.cl === 2 ? 'low' : q.cl === 1);
  if (!bad) { chime(); st.classList.add('flash'); setMsg(acc(msg)); await sleep(2200); return { ok: true }; }
  setMsg(acc(msg), 'err'); await skippable(3500);
  return { ok: false };
}

async function askBuild6(q) {   // jeu final : on pose les pictos de l'accord demandé
  $('#gname').textContent = G6.build.titre;
  const st = $('#stage'); st.innerHTML = ''; st.className = ''; setMsg('');
  const roles = ['house', 'sun', 'moon', 'mount', 'cloud'], sel = new Set(); let cs = 0;   // cs : nuage absent / doux / plus bas
  const wrap = h(`<div class="q c6q"><div class="c6p"><div class="c6qt">${q.q}</div><div class="c6pr" id="c6b"></div></div><div class="grid2 c6g"></div></div>`);
  const box = $('.c6g', wrap), draw = () => {
    const third = sel.has('moon') ? 'moon' : 'sun', deg = { house: 1, sun: 3, moon: 3, mount: 5, cloud: 7 };
    $('#c6b').innerHTML = fig6({ k: q.k, third, degs: [...sel].map(r => deg[r]).sort((a, b) => a - b), stacked: true, pictos: false, h: 126, stackOnly: true, low: cs === 2 });
  };
  const O = roles.map(r => { const e = h(`<button class="card c6c">${picHtml(r, 46)}</button>`); e.dataset.r = r; box.append(e); return e; });
  const ok = h(`<button class="card c6c okc">OK</button>`); box.append(ok);
  st.append(wrap); draw();
  O.forEach(e => e.onclick = () => {
    const r = e.dataset.r;
    if (r === 'cloud') {
      cs = (cs + 1) % 3; if (cs) sel.add('cloud'); else sel.delete('cloud');
      e.innerHTML = picHtml('cloud', 46) + (cs === 2 ? DOWN : '');
      O.forEach(x => x.classList.toggle('sel', sel.has(x.dataset.r))); draw();
      if (cs) seq6(q.k, [cs === 2 ? 10 : 11], .1, .6);
      return;
    }
    if (sel.has(r)) sel.delete(r); else { sel.add(r); if (r === 'sun') sel.delete('moon'); if (r === 'moon') sel.delete('sun'); }
    O.forEach(x => x.classList.toggle('sel', sel.has(x.dataset.r))); draw();
    seq6(q.k, [{ house: 0, sun: 4, moon: 3, mount: 7, cloud: 11 }[r]], .1, .6);
  });
  await tapAny([ok]);
  wrap.classList.add('lock');
  const good = sel.size === q.want.length && q.want.every(r => sel.has(r)) && cs === q.cl;
  if (good) { ok.classList.add('good'); playChord6(q.k, q.third, q.cl === 2 ? 'low' : q.cl === 1); chime(); st.classList.add('flash'); await sleep(1200); return { ok: true }; }
  ok.classList.add('bad'); setMsg(acc(sym(q.err)), 'err'); await skippable(3500);
  return { ok: false };
}

/* ================= Paliers ================= */
const PAL6 = [
  { lessons: [0, 1, 2, 3], games: ['peak', 'dir'], n: 6, nom: 'Montagne' },
  { lessons: [4], games: ['listen'], n: 4, nom: 'Écoute' },
  { lessons: [5, 6], games: ['picto', 'cloud'], n: 6, nom: 'Pictos' },
  { lessons: [7, 8], games: ['tense'], n: 6, nom: 'Tendu' },
  { lessons: [9], games: ['points'], n: 4, nom: 'Points' },
  { lessons: [10], games: ['where', 'pointsb'], n: 6, nom: 'Bémols' },
  { lessons: [], games: ['peak', 'dir', 'listen', 'picto', 'cloud', 'tense'], n: 10, nom: 'Mélange', fin: 'Tu lis et tu entends tout !' },
  { lessons: [], games: ['build'], n: 4, nom: 'Construis', fin: 'Tu sais construire un accord !' },
];
const KEY6 = 'jazzette-ch6-v1';
const fresh6 = () => ({ v: 1, done: 0, seen: {} });
let S6 = (() => { try { const j = JSON.parse(localStorage.getItem(KEY6)); if (j && j.v === 1) return j; } catch (e) {} return fresh6(); })();
const save6 = () => { try { localStorage.setItem(KEY6, JSON.stringify(S6)); } catch (e) {} };
const dots6 = d => { $('#dots').innerHTML = `<span class="grp solo cur">${d.map(s => `<i class="${s}"></i>`).join('')}</span>`; };

async function playPalier6(n) {
  const my = ++token, P = PAL6[n - 1];
  run = { n: 0, dots: {} };
  closeSheet(); show('game'); $('#strip').innerHTML = ''; $('#stage').innerHTML = ''; setMsg('');
  $('#gname').textContent = P.games.length === 1 ? G6[P.games[0]].titre : 'Tout ensemble';
  const total = P.n; let dots = Array(total).fill(''); dots6(dots);
  if (P.lessons.length && !S6.seen[n]) { const ok = await lessons6(P.lessons); if (my !== token) return; if (!ok) return renderHome(); S6.seen[n] = true; save6(); }
  let list = Array.from({ length: total }, (_, i) => P.games[i % P.games.length]);
  if (P.games.length > 1) list = shuffle(list);
  let errors = 0, retry = [], i = 0;
  for (; i < list.length; i++) {
    const r = await ask6(q6(list[i])); if (my !== token) return;
    dots[i] = r.ok ? 'ok' : 'bad'; dots6(dots);
    if (!r.ok) { errors++; retry.push(list[i]); if (errors >= 2) { retry.push(...list.slice(i + 1)); break; } }
  }
  let lost = errors >= 2;
  while (lost) {   // trop d'erreurs : « Tu peux le faire ! », puis seulement les questions ratées
    await new Promise(res => {
      openSheet(`<div class="micro">${CHEER}<h2>Tu peux le faire !</h2><p class="big">On refait les questions ratées.</p></div><button class="primary" id="mOk">Réessayer</button>`, true);
      $('#mOk').onclick = () => { closeSheet(); res(); };
    });
    if (my !== token) return;
    const again = retry; retry = []; dots = Array(again.length).fill(''); dots6(dots);
    for (let j = 0; j < again.length; j++) {
      const r = await ask6(q6(again[j])); if (my !== token) return;
      dots[j] = r.ok ? 'ok' : 'bad'; dots6(dots);
      if (!r.ok) retry.push(again[j]);
    }
    lost = retry.length > 0;
  }
  S6.done = Math.max(S6.done, n); save6();
  $('#stage').classList.add('fin'); chime(); setMsg('');
  await new Promise(res => {
    openSheet(`<div class="micro">${BRAVO}<h2>Palier réussi</h2><p class="big">${P.fin || G6[P.games[0]].fin}</p></div><button class="primary" id="mOk">Continuer</button>`, true);
    $('#mOk').onclick = () => { closeSheet(); res(); };
  });
  if (my !== token) return;
  return n >= PAL6.length ? showEnd6() : playPalier6(n + 1);
}

/* ================= Accueil du chapitre 6 + passage d'un chapitre à l'autre ================= */
const setCh = c => { try { localStorage.setItem('jazzette-ch', String(c)); } catch (e) {} token++; renderHome(); };
const chSwitch = cur => `<div class="chs" role="tablist"><button data-ch="5" class="${cur === 5 ? 'on' : ''}">Chapitre 5</button><button data-ch="6" class="${cur === 6 ? 'on' : ''}">Chapitre 6</button></div>`;
document.addEventListener('click', e => { const b = e.target.closest('.chs button'); if (b) setCh(+b.dataset.ch); });

function renderHome6() {
  token++; closeSheet(); run = null;
  const next = Math.min(S6.done + 1, PAL6.length);
  const pill = i => {
    const L = LES6[i], lk = S6.done < PAL6.findIndex(p => p.lessons.includes(i));
    return `<button class="lesson${lk ? ' locked' : ''}" data-l="${i}" ${lk ? 'disabled' : ''}>${lessonIcon(L.icon)}<span class="lt">${sym(L.tl)}</span><span class="ls">${L.ts}</span></button>`;
  };
  const tile = p => {
    const st = p <= S6.done ? 'done' : p === S6.done + 1 ? 'now' : 'locked';
    return `<button class="tile wide ${st}" data-p="${p}" ${st === 'locked' ? 'disabled' : ''}><b>Palier ${p}</b><small>${PAL6[p - 1].nom}</small>${st === 'done' ? ICON.check : st === 'locked' ? ICON.lock : ''}</button>`;
  };
  const sec = (t, pills, p) => `<section><div class="cyc-h"><span>${t}</span></div>${pills.map(pill).join('')}<div class="tiles one">${tile(p)}</div></section>`;
  const finished = S6.done >= PAL6.length;
  $('#home').innerHTML = `${chSwitch(6)}
    <div class="top"><div><h1>Les accords</h1></div><button class="ico" id="hdbg" aria-label="Menu debug">${ICON.tune}</button></div>
    <div class="path">${sec('La maison et la montagne', [0, 1, 2, 3], 1)}${sec('Au milieu', [4], 2)}${sec('Tout en haut', [5, 6], 3)}${sec('Doux ou tendu', [7, 8], 4)}${sec('Sur les points', [9], 5)}${sec('Les ♭', [10], 6)}${sec('Tout ensemble', [], 7)}${sec('Construis', [], 8)}</div>
    <div class="cta"><button class="primary" id="go">${finished ? 'Récompense' : 'Palier ' + next}${ICON.arrow}</button></div>`;
  $('#hdbg').onclick = openDebug6;
  $('#go').onclick = () => finished ? showEnd6() : playPalier6(next);
  $$('.tile:not(.locked)').forEach(t => t.onclick = () => playPalier6(+t.dataset.p));
  $$('.lesson:not(.locked)').forEach(b => b.onclick = async () => { await lessons6([+b.dataset.l]); });
  show('home');
}

function showEnd6() {
  token++; closeSheet();
  $('#end').innerHTML = `${BRAVO}<h2>Chapitre 6 terminé.</h2><p>Tu sais construire un accord.</p>
    <button class="primary ghost" id="back" style="max-width:300px;margin-top:10px">Retour</button>`;
  $('#back').onclick = renderHome;
  show('end');
}

function openDebug6() {
  openSheet(`<h3>Debug · chapitre 6</h3><p class="sm">Sauter à un palier (progression : ${S6.done}/${PAL6.length})</p>
    <div class="dgrid" style="grid-template-columns:repeat(4,1fr)">${PAL6.map((_, i) => `<button class="dbtn" data-go="${i + 1}">${i + 1}</button>`).join('')}</div>
    <div class="drow"><button class="dbtn" id="dSnd">Son : ${S.sound ? 'oui' : 'non'}</button><button class="dbtn" id="dUnl">Tout débloquer</button></div>
    <div class="drow"><button class="dbtn" id="dEnd">Fin du chapitre</button><button class="dbtn danger" id="dReset">Remettre à zéro</button></div>
    <button class="dbtn wide" id="dClose">Fermer</button>`);
  $$('[data-go]').forEach(b => b.onclick = () => { const n = +b.dataset.go; S6.done = Math.max(S6.done, n - 1); save6(); playPalier6(n); });
  $('#dSnd').onclick = () => { S.sound = !S.sound; save(); openDebug6(); };
  $('#dUnl').onclick = () => { S6.done = PAL6.length - 1; save6(); renderHome(); };
  $('#dEnd').onclick = () => showEnd6();
  $('#dClose').onclick = closeSheet;
  let armed = false;
  $('#dReset').onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Toucher encore pour confirmer'; return; } S6 = fresh6(); save6(); renderHome(); };
}

renderHome();   // app.js a déjà dessiné un accueil sans le sélecteur de chapitre : on le redessine
