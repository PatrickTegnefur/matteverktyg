/* Gemensamt för spelen i pixelstil (Erövra ön, Greedy Pig, Dragkampen och Bygg muren): bokstäver, startsida, svarsrutor, tärning och hav. */
const PX = (() => {
  const $ = id => document.getElementById(id), K = '#1B1433', lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  const ruta = (c, f, x, y, b, h) => { c.fillStyle = f; c.fillRect(x, y, b, h); };
  const fast = f => () => (f = (f * 16807) % 2147483647) / 2147483647;
  const tal = t => String(t).replace('-', '−').replace('.', ',');

  /* ---------- Bokstäver och siffror, 5 × 7 ---------- */
  const T = {
    0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100010001000100011111', 3: '11111000100010000010000011000101110', 4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110', 9: '01110100011000101111000010001001100',
    A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111', G: '01110100011000010111100011000101111', I: '01110001000010000100001000010001110', K: '10001100101010011000101001001010001', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001', P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', Y: '10001100010101000100001000010000100', O: '01110100011000110001100011000101110',
    H: '10001100011000111111100011000110001', L: '10000100001000010000100001000011111', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', '?': '01110100010000100010001000000000100',
    C: '01110100011000010000100001000101110', F: '11111100001000011110100001000010000', J: '00111000100001000010000101001001100',
    k: '10000100001001010100110001010010010', m: '00000000001101010101101011010110101', v: '00000000001000110001100010101000100', '°': '01100100101001001100000000000000000', X: '10001100010101000100010101000110001', '%': '11000110010001000100010001001100011', '=': '00000000001111100000111110000000000',
    '−': '00000000000000011110000000000000000', ',': '00000000000000000000001000010001000', '+': '00000001000010011111001000010000000'
  };
  function text(c, s, x, y, farg) { c.fillStyle = farg; for (const t of s) { if (t !== ' ') { if ('ÖÄ'.includes(t)) { c.fillRect(x + 1, y - 2, 1, 1); c.fillRect(x + 3, y - 2, 1, 1); } if (t === 'Å') c.fillRect(x + 2, y - 2, 1, 1); [...T[{ Ö: 'O', Ä: 'A', Å: 'A' }[t] || t]].forEach((p, i) => { if (p === '1') c.fillRect(x + i % 5, y + Math.floor(i / 5), 1, 1); }); } x += 6; } }
  /* Text med mörk kant, centrerad runt x */
  function skylt(c, s, x, y, farg = '#FFFFFF') { x = Math.round(x - (s.length * 6 - 1) / 2); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => text(c, s, x + a, y + b, K)); text(c, s, x, y, farg); }
  function titel(canvas, s) { const c = canvas.getContext('2d'), m = s.indexOf(' ') < 0 ? s.length : s.indexOf(' '); canvas.width = s.length * 6 + 3; canvas.height = 12; canvas.style.width = canvas.width * 5 + 'px'; text(c, s, 2, 4, K); [...s].forEach((t, i) => text(c, t, 1 + i * 6, 3, i < m ? '#FFFFFF' : '#FDD04E')); }

  /* ---------- Spelarnas figurer, lånade från Algebraloppets rutor ---------- */
  function sprite(c, rader, farger, x, y, vand) { rader.forEach((rad, j) => { const r = vand ? [...rad].reverse() : [...rad]; r.forEach((t, i) => { if (t !== '.' && t !== ' ') ruta(c, farger[t], x + i, y + j, 1, 1); }); }); }

  /* ---------- Tärningen, 24 × 24 ---------- */
  const PRICK = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  function tarning(canvas, n, farg = '#FFFFFF', skugga = '#C9C6D6') {
    canvas.width = canvas.height = 24; const c = canvas.getContext('2d');
    ruta(c, K, 2, 0, 20, 24); ruta(c, K, 0, 2, 24, 20); ruta(c, K, 1, 1, 22, 22); ruta(c, skugga, 2, 2, 20, 20); ruta(c, farg, 2, 2, 20, 17);
    PRICK[n].forEach(i => ruta(c, n === 1 ? '#C42C1A' : K, 4 + (i % 3) * 6, 3 + Math.floor(i / 3) * 6, 4, 4));
  }
  /* Låter tärningarna rulla en stund. satt(n) ritar ett tillfälligt värde, klart() körs när de har stannat */
  function rulla(satt, klart, varv = 9) { if (lugnt.matches) { klart(); return; } let i = 0; const steg = () => { if (i++ < varv) { satt(); setTimeout(steg, 45 + i * 9); } else klart(); }; steg(); }

  /* ---------- Storlek: canvas förstoras i hela skärmpixlar ---------- */
  function passa(canvas) { const b = canvas.parentElement, t = devicePixelRatio || 1; if (!b.offsetParent) return; const plats = Math.max(448, innerHeight - b.getBoundingClientRect().top - scrollY - 74), h = Math.floor(Math.min(b.clientWidth * t / canvas.width, plats * t / canvas.height)), k = h >= 1 ? h / t : b.clientWidth / canvas.width; canvas.style.width = canvas.width * k + 'px'; canvas.style.height = canvas.height * k + 'px'; }
  const iCanvas = (k, e) => { const r = k.getBoundingClientRect(); return [(e.clientX - r.left) * k.width / r.width, (e.clientY - r.top) * k.height / r.height]; };

  /* ---------- Startsidan ----------
     o: { titel, under, minne, grupper: [{ id, namn, val: [[värde, namn, kort]] }], regler(val), starta(val), vy(c, b, h), extra: [[text, funktion]] } */
  function sida(o) {
    let val = Object.fromEntries(o.grupper.map(g => [g.id, g.val[0][0]]));
    try { const m = JSON.parse(localStorage.getItem(o.minne) || '{}'); o.grupper.forEach(g => { if (g.val.some(v => v[0] === m[g.id])) val[g.id] = m[g.id]; }); } catch (e) { /* första gången */ }
    const h = location.hash.slice(1); o.grupper.forEach(g => { if (g.val.some(v => v[0] === h)) val[g.id] = h; });
    const vyer = [...document.querySelectorAll('.vyn')], vy = document.createElement('canvas'); vy.className = 'vy'; vy.setAttribute('aria-hidden', 'true'); $('start').before(vy);
    const bakgrund = () => { const m = vy.parentElement, b = Math.ceil(m.clientWidth / 3), hh = Math.ceil(m.clientHeight / 3); vy.width = b; vy.height = hh; o.vy(vy.getContext('2d'), b, hh); };
    const visa = id => { vyer.forEach(v => { v.hidden = v.id !== id; }); vy.hidden = id !== 'start'; if (id === 'start') bakgrund(); scrollTo(0, 0); };
    $('start').innerHTML = `<div class="titel"><h2 class="pt-dold">${o.namn}</h2><canvas aria-hidden="true"></canvas><p>${o.under}</p></div><div class="lada">${o.grupper.map(g => `<h3>${g.namn}</h3><div class="val" data-grupp="${g.id}" role="group" aria-label="${g.namn}"></div>`).join('')}</div><div class="lada"><h3 data-rubrik></h3><ol class="regler"></ol><button class="knapp stor" type="button" data-starta>Börja spela</button>${(o.extra || []).map((x, i) => `<button class="lank" type="button" data-extra="${i}">${x[0]}</button>`).join('')}</div>`;
    titel($('start').querySelector('canvas'), o.titel);
    o.grupper.forEach(g => { const d = $('start').querySelector(`[data-grupp="${g.id}"]`); d.style.gridTemplateColumns = `repeat(${g.kol || Math.min(3, g.val.length)}, 1fr)`; d.innerHTML = g.val.map(v => `<button type="button" data-v="${v[0]}"><b>${v[1]}</b>${v[2]}</button>`).join(''); });
    /* Knapparna byggs en gång och får bara ny markering. Byggs de om vid varje tryck tappar Safari på telefon färgen tills man skrollar. */
    function rita() {
      o.grupper.forEach(g => $('start').querySelectorAll(`[data-grupp="${g.id}"] button`).forEach(k => k.setAttribute('aria-pressed', k.dataset.v === val[g.id])));
      $('start').querySelector('[data-rubrik]').textContent = o.ensam || ['dator', 'sjalv', 'mastare'].includes(val.mot) ? 'Så spelar du' : 'Så spelar ni'; $('start').querySelector('.regler').innerHTML = o.regler(val).map(r => `<li>${r}</li>`).join('');
    }
    $('start').addEventListener('click', e => {
      const k = e.target.closest('button'); if (!k) return;
      if (k.dataset.v) { const g = k.parentElement.dataset.grupp; val[g] = k.dataset.v; try { localStorage.setItem(o.minne, JSON.stringify(val)); } catch (f) { /* privat fönster */ } rita(); }
      else if (k.dataset.extra) o.extra[k.dataset.extra][1](val); else if ('starta' in k.dataset) o.starta(val);
    });
    addEventListener('resize', () => { if (!$('start').hidden) bakgrund(); }); rita(); visa('start');
    return { visa, val: () => val, hem: () => { rita(); visa('start'); $('start').querySelector('[data-starta]').focus({ preventScroll: true }); } };
  }

  /* ---------- Svarsrutor med sifferplatta ----------
     mall är html där varje <i data-falt> blir en ruta. klar(varden) får texterna när eleven trycker på Svara. */
  let aktivt = null;
  function svar(rot, { mall, komma, minus, max = 0, knapp = 'Svara', klar }) {
    rot.innerHTML = `<div class="svarsrad">${mall}</div><div class="platta">${['7', '8', '9', '⌫', '4', '5', '6', komma ? ',' : minus ? '−' : '', '1', '2', '3', '0'].map(t => t ? `<button type="button" data-t="${t}"${t === '⌫' ? ' aria-label="Sudda"' : ''}>${t}</button>` : '<span></span>').join('')}</div><button class="knapp stor" type="button" data-svara>${knapp}</button>`;
    const falt = [...rot.querySelectorAll('[data-falt]')], v = falt.map(() => ''); let nu = 0;
    falt.forEach((f, i) => { f.outerHTML = `<button type="button" class="falt" data-nr="${i}" aria-label="${f.dataset.falt || 'Svar'}"></button>`; }); const rutor = [...rot.querySelectorAll('.falt')];
    const rita = () => { rutor.forEach((r, i) => { r.textContent = v[i] || '?'; r.className = 'falt' + (i === nu ? ' nu' : '') + (v[i] ? '' : ' tom'); }); rot.querySelector('[data-svara]').disabled = v.some(t => !/\d/.test(t)); };
    const tryck = t => { if (t === '⌫') { if (!v[nu] && nu) nu--; v[nu] = v[nu].slice(0, -1); } else if (t === '−') { if (minus) v[nu] = v[nu][0] === '−' ? v[nu].slice(1) : '−' + v[nu]; } else if (t === ',') { if (komma && !v[nu].includes(',')) v[nu] = (v[nu] || '0') + ','; } else if (v[nu].length < (max || 5)) { v[nu] += t; if (max && v[nu].length === max && nu < v.length - 1) nu++; } rita(); };
    const skicka = () => { if (v.some(t => !/\d/.test(t))) { nu = v.findIndex(t => !/\d/.test(t)); rita(); return; } aktivt = null; klar(v); };
    rot.onclick = e => { const k = e.target.closest('button'); if (!k) return; if (k.dataset.t) tryck(k.dataset.t); else if (k.dataset.nr) { nu = Number(k.dataset.nr); rita(); } else if ('svara' in k.dataset) skicka(); };
    aktivt = { rot, tryck, komma, skicka, byt: d => { nu = Math.max(0, Math.min(v.length - 1, nu + d)); rita(); } }; rita();
  }
  addEventListener('keydown', e => {
    if (!aktivt || !aktivt.rot.isConnected || !aktivt.rot.querySelector('.falt') || !aktivt.rot.offsetParent || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = e.key; if (/^\d$/.test(s)) aktivt.tryck(s); else if (s === ',' || s === '.' || s === ':') { if (aktivt.komma) aktivt.tryck(','); else aktivt.byt(1); } else if (s === '-' || s === '−') aktivt.tryck('−'); else if (s === 'Backspace') aktivt.tryck('⌫'); else if (s === 'Enter' && !e.target.closest('.lank, .pt-banner')) aktivt.skicka();
    else if (s === '/' || s === 'ArrowDown' || s === 'ArrowRight') aktivt.byt(1); else if (s === 'ArrowUp' || s === 'ArrowLeft') aktivt.byt(-1); else return; e.preventDefault();
  });
  const varde = s => Number(s.replace(',', '.').replace('−', '-'));

  const namn = (val, i) => ['dator', 'mastare'].includes(val.mot) ? ['Du', 'Datorn'][i] : `Spelare ${i + 1}`;
  const stallning = (val, varden, tur) => `<div class="stallning">${[0, 1].map(i => `<div class="${tur === i ? 'tur' : ''}"><span>${namn(val, i)}</span><b>${varden[i]}</b></div>`).join('')}</div>`;
  const vann = (val, i) => i < 0 ? 'Oavgjort!' : ['dator', 'mastare'].includes(val.mot) ? ['Du vann!', 'Datorn vann!'][i] : `Spelare ${i + 1} vann!`;

  /* ---------- Bakgrunder ---------- */
  function hav(c, b, h, f = 31) { const r = fast(f); ruta(c, '#2C77BE', 0, 0, b, h); for (let i = 0; i < b * h / 900; i++) { const x = r() * b | 0, y = r() * h | 0, l = 14 + r() * 30 | 0; ruta(c, '#2A70B4', x, y, l, 5); ruta(c, '#2A70B4', x + 4, y - 3, l - 9, 11); } for (let i = 0; i < b * h / 420; i++) { const x = r() * b | 0, y = r() * h | 0; ruta(c, '#4C95D8', x, y, 4, 1); ruta(c, '#4C95D8', x + 4, y - 1, 2, 1); } }
  function gras(c, x0, y0, b, h, f = 7) { const r = fast(f); ruta(c, '#62B84F', x0, y0, b, h); for (let i = 0; i < b * h / 60; i++) { const x = x0 + r() * (b - 3) | 0, y = y0 + r() * (h - 2) | 0; ruta(c, r() < .5 ? '#4FA243' : '#7CCB60', x, y, 1, 2); ruta(c, '#4FA243', x + 2, y + 1, 1, 1); } }
  function himmel(c, b, h, f = 3) { const r = fast(f); ruta(c, '#8CCBF2', 0, 0, b, h); ruta(c, '#A9DAF7', 0, h * .55 | 0, b, h); for (let i = 0; i < Math.max(3, b / 70); i++) { const x = r() * b | 0, y = 4 + r() * h * .5 | 0; ruta(c, '#FFFFFF', x, y + 4, 26, 5); ruta(c, '#FFFFFF', x + 5, y, 12, 5); ruta(c, '#DDF1FC', x, y + 8, 26, 2); } }
  const SPELARE = [{ bas: '#5B9BE6', mork: '#2F74C4', ljus: '#CFE3FB' }, { bas: '#EC6095', mork: '#B92F68', ljus: '#FFD3E3' }];
  return { $, K, lugnt, ruta, fast, tal, text, skylt, titel, sprite, tarning, rulla, passa, iCanvas, sida, svar, varde, namn, stallning, vann, hav, gras, himmel, SPELARE };
})();
