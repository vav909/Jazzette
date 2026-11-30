/* Jazzette — chapitre 6 : Les accords. Prototype, sans dépendance.
   Réutilise les outils de app.js (openSheet, ask-like, ICON, CLEF, PERSO…). Notation anglo-saxonne (C D E F G A B). */
'use strict';

/* ================= Données ================= */
const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
// d = rang diatonique de la tonique (C4 = 0), sig = armure (−1 : B♭, +1 : F♯), semi = demi-tons au-dessus de C
const KEYS6 = [{ t: 'F', d: 3, sig: -1, semi: 5 }, { t: 'C', d: 0, sig: 0, semi: 0 }, { t: 'G', d: 4, sig: 1, semi: 7 }];
const nm6 = (k, d) => { const L = LET[((d % 7) + 7) % 7]; return L + (k.sig < 0 && L === 'B' ? '♭' : k.sig > 0 && L === 'F' ? '♯' : ''); };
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
  const k = o.k, third = o.third || 'sun', degs = o.degs || [1];
  const col = n => n === 1 ? C6.house : n === 3 ? C6[third] : n === 5 ? C6.mount : C6.cloud;
  const role = n => n === 1 ? 'house' : n === 3 ? third : n === 5 ? 'mount' : 'cloud';
  const showPic = o.pictos !== false && !o.white, rows = o.dots || o.labels;
  const H = o.h || (rows ? 226 : o.tonic ? 190 : 126);
  let s = `<svg class="c6s" viewBox="0 24 342 ${H}" role="img" aria-label="Portée en ${k.t}M">`;
  s += `<path stroke="#CFCEC7" stroke-width="1.2" d="M0 44H342M0 60H342M0 76H342M0 92H342M0 108H342"/>`;
  s += `<g class="clef" transform="translate(0 24.8) scale(2.1)"><path d="${CLEF}"/></g>`;
  if (k.sig < 0) s += `<path class="ks" d="M56 56V80M56 80C66 76 70 69 66 64C63 60 58 62 56 68"/>`;
  if (k.sig > 0) s += `<g transform="translate(56 44) scale(1.6) translate(-56 -44)">${sharp(56, 44)}</g>`;
  const note = (n, x, outline) => {
    const d = k.d + n - 1, y = Y6(d);
    let r = d <= 0 ? `<path stroke="#CFCEC7" stroke-width="1.2" d="M${x - 17} ${y}H${x + 17}"/>` : '';
    if (n === 3 && third === 'moon') r += `<g transform="translate(${x - 21} ${y}) scale(1.5) translate(${-(x - 21)} ${-y})">${flat(x - 21, y)}</g>`;
    return r + `<ellipse cx="${x}" cy="${y}" rx="10.5" ry="7.6" fill="${o.white ? '#fff' : col(n)}"${outline ? ` stroke="${INK6}" stroke-width="2.6"` : o.white ? ' stroke="#B9B9B2" stroke-width="1.4"' : ' stroke="none"'}/>`;
  };
  const out = o.outline;     // seule la note entourée (la tonique / la fondamentale, ou la note demandée) a un contour noir
  if (o.stacked) { degs.forEach(n => { s += note(n, 100, n === out); }); s += `<path stroke="#CFCEC7" stroke-width="1.6" stroke-dasharray="2 5" d="M120 30V122"/>`; }
  if (o.ghost) s += `<ellipse cx="${X6(8)}" cy="${Y6(k.d + 7)}" rx="10.5" ry="7.6" fill="#fff" stroke="#B9B9B2" stroke-width="1.4" stroke-dasharray="3 3"/>`;
  degs.forEach(n => { s += note(n, X6(n), n === out); });
  if (o.tonic) {
    s += `<text x="${X6(1)}" y="168" text-anchor="middle" class="t1">${nm6(k, k.d)}</text><text x="${X6(1)}" y="188" text-anchor="middle" class="t2">1er degré</text>`;
  }
  if (showPic && !o.tonic) {
    degs.forEach(n => { s += picSvg(role(n), X6(n) - 22, 140, 44); });
    if (o.ghost) s += `<g opacity=".55">${picSvg('house', X6(8) - 15, 147, 30).replace(/#DBBFEE/g, '#C9C9C2')}</g>`;
  }
  if (o.dots) {
    const up = Math.max(...degs), has3 = degs.includes(3);
    const dc = d => d === 1 ? C6.house : d <= 3 && has3 ? C6[third] : d <= 5 ? C6.mount : C6.cloud;
    for (let d = 1; d <= up; d++) s += `<circle cx="${X6(d)}" cy="202" r="5.5" fill="${dc(d)}" opacity="${d % 2 ? 1 : .5}"/>`;
    if (o.ghost) s += `<circle cx="${X6(8)}" cy="202" r="5" fill="none" stroke="#B9B9B2" stroke-width="1.5" stroke-dasharray="2.5 2.5"/>`;
  }
  if (o.labels) {
    const up = Math.max(...degs);
    for (let d = 1; d <= up; d++) s += `<text x="${X6(d)}" y="238" text-anchor="middle" class="dg${d % 2 ? ' o' : ''}">${d}</text>`;
    if (o.ghost) s += `<text x="${X6(8)}" y="238" text-anchor="middle" class="dg x">8</text>`;
  }
  return s + '</svg>';
}

/* ================= Son : arpège puis accord (triade : fondamentale, tierce, quinte) ================= */
async function playChord6(k, mode) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') await actx.resume();
    const base = 60 + k.semi, notes = [0, mode === 'sun' ? 4 : 3, 7].map(i => base + i), t0 = actx.currentTime + .05;
    notes.forEach((m, i) => playNote(midiHz(m), t0 + i * .32, 1.0));
    notes.forEach(m => playNote(midiHz(m), t0 + 1.1, 1.8));
  } catch (e) {}
}

/* ================= Leçons (5) ================= */
const LES6 = [
  { k: 'La tonique', title: k => `La tonalité de ${k.t}M`, kick: 'Chapitre 6', sub: 'La tonique en est le cœur.<br>La note repère, la note de repos.', tl: 'La tonique', ts: 'FM', icon: 'note',
    fig: k => fig6({ k, degs: [1], tonic: true, white: true, outline: 1 }) },
  { k: 'La maison', title: () => 'La fondamentale, la maison', kick: 'Notre premier accord', sub: 'Le point de départ de l’accord.<br>Ici, c’est aussi la tonique.', tl: 'La maison', ts: 'fondamentale', icon: 'house',
    fig: k => fig6({ k, degs: [1], outline: 1, dots: 1, labels: 1 }) },
  { k: 'La montagne', title: () => 'La dominante, la montagne', kick: 'On monte', sub: 'Le point culminant de l’accord.<br>Elle crée une attente : on veut revenir à la maison.', tl: 'La montagne', ts: 'dominante', icon: 'mount',
    fig: k => fig6({ k, degs: [1, 5], stacked: true, outline: 1, dots: 1, labels: 1 }) },
  { k: '☀ ou ☾', title: () => '☀ ou ☾', kick: 'Au milieu', sub: 'Entre la maison et la montagne.<br>Écoute les deux.', tl: 'Le milieu', ts: 'tierce', icon: 'sun', pick: true,
    fig: (k, third) => fig6({ k, degs: [1, 3, 5], stacked: true, outline: 1, third, dots: 1, labels: 1 }) },
  { k: 'La 7e', title: () => 'La 7e, la sensible', kick: 'Un aimant vers la maison', sub: 'À un demi-ton de la tonique<br>(8e degré).<br>Elle pousse à rentrer à la maison.', tl: 'La 7e', ts: 'sensible', icon: 'cloud',
    fig: k => fig6({ k, degs: [1, 3, 5, 7], stacked: true, outline: 1, ghost: 1, dots: 1, labels: 1 }) },
];
const lessonIcon = n => n === 'note' ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="8" ry="5.8" fill="#fff" stroke="${INK6}" stroke-width="2"/></svg>` : `<span class="lpic">${picHtml(n, 24)}</span>`;

function lesson6(i) {   // une leçon plein écran ; renvoie 'next' ou 'quit'
  return new Promise(res => {
    const L = LES6[i], k = KEYS6[0];
    const bars = LES6.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('');
    openSheet(`<div class="c6l">
      <div class="c6bar"><button class="ico" id="c6x" aria-label="Fermer">${ICON.close}</button><div class="c6prog">${bars}</div></div>
      <div class="c6body">
        <div class="c6t"><div class="kk">${L.kick}</div><h2${L.title(k).length > 8 ? ' class="s30"' : ''}>${sym(L.title(k))}</h2><p>${sym(L.sub)}</p></div>
        <div class="c6fig" id="c6fig">${L.fig(k, 'sun')}</div>
        ${L.pick ? `<div class="c6two"><button class="card c6c sel" id="p-sun">${picHtml('sun', 40)}</button><button class="card c6c" id="p-moon">${picHtml('moon', 40)}</button></div>` : ''}
      </div>
      <button class="primary" id="c6n">${i === LES6.length - 1 ? 'OK' : 'Suivant'}</button></div>`, true);
    $('#c6x').onclick = () => { closeSheet(); res('quit'); };
    $('#c6n').onclick = () => { closeSheet(); res('next'); };
    if (L.pick) ['sun', 'moon'].forEach(m => {
      $('#p-' + m).onclick = () => {
        $('#p-sun').classList.toggle('sel', m === 'sun'); $('#p-moon').classList.toggle('sel', m === 'moon');
        $('#c6fig').innerHTML = L.fig(k, m); playChord6(k, m);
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
};
const PLAYBTN = `<button class="c6play" id="c6play" aria-label="Écouter"><svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="#FAFAF7"/></svg></button>`;
function q6(g) {
  const k = pick(KEYS6);
  if (g === 'peak') {
    const right = nm6(k, k.d + 4), others = shuffle([1, 2, 3, 5, 6]).slice(0, 3).map(i => nm6(k, k.d + i));
    return { g, k, q: `La maison est ${nm6(k, k.d)}.<br>Où est la montagne ?`, prompt: fig6({ k, degs: [1], outline: 1, pictos: false }),
      opts: shuffle([{ html: `<span class="nm">${right}</span>`, right: true }, ...others.map(n => ({ html: `<span class="nm">${n}</span>` }))]),
      err: `5 pas : ${[0, 1, 2, 3, 4].map(i => nm6(k, k.d + i)).join(' ')}.<br>La montagne est ${right}.` };
  }
  if (g === 'listen') {
    const mode = pick(['sun', 'moon']);
    return { g, k, mode, q: 'Écoute l’accord.<br>Quelle couleur ?', prompt: PLAYBTN, big: true,
      opts: ['sun', 'moon'].map(m => ({ html: picHtml(m, 46), right: m === mode })),
      err: sym(`C’était ${mode === 'sun' ? '☀' : '☾'}. ${mode === 'sun' ? 'Clair.' : 'Sombre.'}`) };
  }
  const n = pick([1, 3, 5, 7]), roles = { 1: 'house', 3: 'sun', 5: 'mount', 7: 'cloud' }, names = { 1: 'la maison', 3: 'la tierce', 5: 'la montagne', 7: 'la 7e' };
  return { g, k, q: 'Quelle est la note<br>entourée ?', prompt: fig6({ k, degs: [1, 3, 5, 7], white: true, outline: n }),
    opts: shuffle(Object.entries(roles).map(([m, r]) => ({ html: picHtml(r, 50), right: +m === n }))),
    err: `${nm6(k, k.d + n - 1)} : ${names[n]}.` };
}

async function ask6(q) {
  $('#gname').textContent = G6[q.g].titre;
  const st = $('#stage'); st.innerHTML = ''; st.className = ''; setMsg('');
  const wrap = h(`<div class="q c6q"><div class="c6p"><div class="c6qt">${q.q}</div><div class="c6pr">${q.prompt}</div></div><div class="grid2 c6g"></div></div>`);
  const box = $('.c6g', wrap);
  const O = q.opts.map(o => { const e = h(`<button class="card c6c${q.big ? ' big' : ''}">${o.html}</button>`); e.dataset.right = o.right ? '1' : '0'; box.append(e); return e; });
  st.append(wrap);
  if (q.g === 'listen') { $('#c6play').onclick = () => playChord6(q.k, q.mode); sleep(350).then(() => playChord6(q.k, q.mode)); }
  const el = await tapAny(O);
  wrap.classList.add('lock');
  if (el.dataset.right === '1') { el.classList.add('good'); chime(); st.classList.add('flash'); await sleep(750); return { ok: true }; }
  el.classList.add('bad'); O.filter(e => e.dataset.right === '1').forEach(e => e.classList.add('good'));
  setMsg(q.err, 'err'); await skippable(3000);
  return { ok: false };
}

/* ================= Paliers ================= */
const PAL6 = [
  { lessons: [0, 1, 2], games: ['peak'], n: 4, nom: 'Montagne' },
  { lessons: [3], games: ['listen'], n: 4, nom: 'Écoute' },
  { lessons: [4], games: ['picto'], n: 4, nom: 'Pictos' },
  { lessons: [], games: ['peak', 'listen', 'picto'], n: 6, nom: 'Mélange', fin: 'Tu sais construire un accord !' },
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
    const L = LES6[i], lk = (i === 3 && S6.done < 1) || (i === 4 && S6.done < 2);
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
    <div class="path">${sec('La maison et la montagne', [0, 1, 2], 1)}${sec('Au milieu', [3], 2)}${sec('Tout en haut', [4], 3)}${sec('Tout ensemble', [], 4)}</div>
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
