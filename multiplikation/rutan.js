/* Rutan i tre lägen. Utforska: tryck på ett tal och se rektangeln, spegelbilden och knepet. Krymp: varför det bara är tio tal kvar att lära.
   Fyll i: skriv svaren, med eller utan spegling. */
const Rutan = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne;
  let lage = 'rutan', N = 10, vald = null, knep = false, monster = '', gomda = false, visade = new Set(), steg = 0, svar = {}, urval = null, rattat = false;
  const cell = (r, c) => $('tabell').querySelector(`[data-r="${r}"][data-c="${c}"]`), alla = f => { for (let r = 1; r <= N; r++) for (let c = 1; c <= N; c++) f(r, c); };
  const sag = (t, s = '') => { $('rutplatta').className = 'platta' + (s && ' ar-' + s); $('rutsagt').innerHTML = t.replace(/ ([·−+=]) /g, '\u00a0$1\u00a0'); };
  const pill = (attr, text, pa) => `<button class="pt-pill" type="button" ${attr}${pa === undefined ? '' : ` aria-pressed="${!!pa}"`}>${text}</button>`;

  function bygg() {
    let h = '<span class="th ar-horn">·</span>';
    const th = (i, a) => lage === 'rutan' ? `<button class="th" type="button" data-${a}="${i}" aria-label="${i} gånger">${i}</button>` : `<span class="th" data-${a}="${i}">${i}</span>`;
    for (let c = 1; c <= N; c++) h += th(c, 'kol');
    for (let r = 1; r <= N; r++) { h += th(r, 'rad'); for (let c = 1; c <= N; c++) h += lage === 'fyll' ? `<input class="tc" data-r="${r}" data-c="${c}" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="${r} gånger ${c}">` : lage === 'krymp' ? `<span class="tc" data-r="${r}" data-c="${c}">${r * c}</span>` : `<button class="tc" type="button" data-r="${r}" data-c="${c}" tabindex="${r === 1 && c === 1 ? 0 : -1}" aria-label="${r} gånger ${c}"></button>`; }
    $('tabell').innerHTML = h; $('tabell').className = `tabell ar-${lage}`; $('tabell').style.setProperty('--n', N + 1); storlek();
  }
  function storlek() {
    if ($('rutvy').hidden) return;
    const yta = $('rutplan'), s = Math.floor(Math.min((Plan.ledig(yta) - 6) / (N + 1), (yta.clientHeight - 6) / (N + 1), 84));
    $('tabell').style.setProperty('--s', s + 'px'); Plan.satt(yta, s * (N + 1) + 6);
  }
  const vakt = new ResizeObserver(storlek); vakt.observe($('rutvy')); vakt.observe($('rutplan'));
  const storlekar = () => [10, 12, 15].map(n => pill(`data-n="${n}"`, `Till ${n}`, n === N)).join('');

  /* ---------- Utforska ---------- */
  const MONSTER = { kvadrat: ['Kvadrattal', (r, c) => r === c, 'Kvadrattalen ligger på diagonalen. Där är båda faktorerna lika.'], jamna: ['Jämna tal', (r, c) => r * c % 2 === 0, 'Tre av fyra svar är jämna. Det räcker att en faktor är jämn.'], lika: ['Samma svar', null, 'Tryck på ett tal, så ser du alla rutor med samma svar.'] };
  function utforska() {
    const [R, C] = vald || [], k = vald && Tal.knep(R, C), bort = k && ['minus', 'halva'].includes(k.typ), del = knep && k && k.typ !== 'inget';
    const dolt = (r, c) => gomda && !visade.has(`${r}-${c}`);
    alla((r, c) => {
      const e = cell(r, c), i = k?.forst ? r : c, inne = vald && r <= R && c <= C, m = monster && (monster === 'lika' ? vald && r * c === R * C : MONSTER[monster][1](r, c)), kl = [];
      if (monster) { if (m) kl.push('ar-monster'); else kl.push('ar-svag'); }
      else if (del && bort && !inne && i <= 10 && (k.forst ? c <= C : r <= R)) kl.push('ar-bort');
      else if (inne) kl.push(del && k.typ === 'plus' && i > k.x ? 'ar-b' : 'ar-a');
      if (vald && r === R && c === C) kl.push('ar-vald');
      if (vald && val.spegla && !monster && r === C && c === R && R !== C) kl.push('ar-spegel');
      if (val.spegla && r === c) kl.push('ar-diagonal');
      e.className = 'tc ' + kl.join(' '); e.textContent = dolt(r, c) ? '' : r * c;
      e.setAttribute('aria-label', `${r} gånger ${c}${dolt(r, c) ? '' : ` är lika med ${r * c}`}`); if (vald) e.tabIndex = r === R && c === C ? 0 : -1;
    });
    document.querySelectorAll('#tabell [data-kol], #tabell [data-rad]').forEach(e => e.classList.toggle('ar-pa', !!vald && (+e.dataset.kol === C || +e.dataset.rad === R)));
    $('rutnamn').textContent = 'Utforska rutan'; $('rutraknare').innerHTML = '';
    if (monster === 'lika' && vald) { const l = []; alla((r, c) => { if (r * c === R * C) l.push(`${r} · ${c}`); }); sag(`<span class="stort">${R * C}</span> ${l.length === 1 ? 'finns bara här' : `finns på ${l.length} ställen`}: ${l.join(', ')}.`); }
    else if (monster) sag(MONSTER[monster][2]);
    else if (!vald) sag(gomda ? 'Talen är gömda. Tryck på en ruta för en fråga och en gång till för svaret.' : 'Tryck på ett tal i rutan.');
    else if (dolt(R, C)) sag(`<span class="stort">${R} · ${C} = ?</span>`);
    else sag(`<span class="stort">${R} · ${C} = ${R * C}</span>${knep ? `${k.namn}${k.led ? `: ${k.led}` : ''}.` : val.spegla && R !== C ? `${C} · ${R} är lika mycket. Rektangeln är bara vriden.` : `${R} rader med ${C} rutor.`}`);
    $('rutknappar').innerHTML = `<div class="pillrad">${pill('data-val="spegla"', 'Spegla', val.spegla)}${pill('data-val="gom"', 'Göm talen', gomda)}${Object.keys(MONSTER).map(m => pill(`data-monster="${m}"`, MONSTER[m][0], m === monster)).join('')}</div><div class="pillrad ar-storlekar">${storlekar()}</div>`;
    $('rutfot').innerHTML = `<button class="pt-knapp" type="button" data-val="knep"${vald && !monster ? '' : ' disabled'}>${knep ? 'Dölj knepet' : 'Visa knepet'}</button>${gomda ? '<button class="pt-knapp pt-knapp--sekundar" type="button" data-val="gomigen">Göm alla igen</button>' : ''}`;
  }
  function valj(r, c) {
    const samma = vald && vald[0] === r && vald[1] === c;
    if (gomda && samma) visade.add(`${r}-${c}`); else if (gomda) knep = false;
    vald = samma && !gomda ? null : [r, c]; utforska();
  }

  /* ---------- Krymp ---------- */
  const uppe = (r, c) => r <= c, KRYMP = [
    ['Rutan har 100 svar. Måste du lära dig alla?', () => true],
    ['Vänd på talen. 4 · 7 är lika mycket som 7 · 4, så halva rutan räcker.', uppe],
    ['Gånger 1 och gånger 10 behöver du inte öva på.', (r, c) => r > 1 && c < 10],
    ['Gånger 2 är dubbelt så mycket.', r => r !== 2],
    ['Gånger 5 är hälften av gånger 10.', (r, c) => r !== 5 && c !== 5],
    ['Gånger 9 är gånger 10 minus en gång.', (r, c) => c !== 9],
    ['Gånger 4 är dubbelt och dubbelt igen.', (r, c) => r !== 4 && c !== 4],
    ['Resten kan du räkna ut med ett knep.', () => true]
  ];
  const kvar = (r, c, s = steg) => KRYMP.slice(0, s + 1).every(([, f]) => f(r, c));
  function krymp() {
    let n = 0; alla((r, c) => { const k = kvar(r, c); n += k; cell(r, c).className = 'tc' + (k ? ' ar-a' : steg && kvar(r, c, steg - 1) ? ' ar-nyss' : ' ar-borta'); });
    $('rutnamn').textContent = 'Hur många måste du lära dig?'; $('rutraknare').innerHTML = '';
    sag(`<span class="stort">${n} kvar</span>${KRYMP[steg][0]}`);
    const sist = steg === KRYMP.length - 1;
    $('rutknappar').innerHTML = `<button class="pt-knapp pt-knapp--sekundar" type="button" data-hopp="-1"${steg ? '' : ' disabled'}>Bakåt</button>${sist ? '<a class="pt-knapp" href="#trana-kvar">Öva på de tio</a>' : '<button class="pt-knapp" type="button" data-hopp="1">Nästa</button>'}`;
    $('rutfot').innerHTML = '';
  }

  /* ---------- Fyll i ---------- */
  const id = (r, c) => `${r}-${c}`, med = (r, c) => !urval || urval.has(id(r, c));
  function nyttUrval() {
    svar = {}; rattat = false; urval = null;
    if (val.fyllurval === 'hela') return;
    const l = []; alla((r, c) => { if (val.fyllurval !== 'klurigt' || [r, c].every(x => x >= 6 && x <= 9)) l.push(id(r, c)); });
    urval = new Set(val.fyllurval === 'klurigt' ? l : Tal.blanda(l).slice(0, 20));
    if (val.fyllurval === 'slump' && val.spegla) [...urval].forEach(x => urval.add(x.split('-').reverse().join('-')));
  }
  function fyll(bara) {
    let tot = 0, ifyllda = 0, ratt = 0; const fela = [];
    alla((r, c) => {
      const e = cell(r, c), v = svar[id(r, c)], m = med(r, c), kl = ['tc'];
      if (m) { tot++; if (v) { ifyllda++; if (+v === r * c) ratt++; else fela.push([r, c]); } } else kl.push('ar-borta');
      const visa = v && (val.ratta === 'direkt' || rattat) && (e !== document.activeElement || v.length >= String(r * c).length || rattat);
      if (visa) kl.push(+v === r * c ? 'ar-ratt' : 'ar-fel'); if (val.spegla && r > c) kl.push('ar-skugga'); if (val.spegla && r === c) kl.push('ar-diagonal');
      e.className = kl.join(' '); e.disabled = !m; if (e.value !== (v || '')) e.value = v || ''; e.setAttribute('aria-invalid', !!visa && +v !== r * c);
    });
    $('rutnamn').textContent = 'Fyll i rutan'; $('rutraknare').innerHTML = `<span>${ifyllda} av ${tot}</span>`;
    const full = ifyllda === tot, facit = full && val.ratta === 'direkt' || rattat;
    if (facit && !fela.length && full) sag('Alla rätt!', 'ratt');
    else if (facit && fela.length) { const p = [...new Set(fela.map(([r, c]) => Tal.par(r, c)))]; sag(`${ratt} av ${tot} rätt. Titta på ${p.slice(0, 5).map(x => x.replace('-', ' · ')).join(', ')}${p.length > 5 ? ' med flera' : ''}.`); }
    else if (!bara) sag(val.spegla ? 'Skriv ett svar, så fylls spegelbilden i av sig själv.' : 'Skriv svaren. Piltangenterna flyttar dig i rutan.');
    if (bara && !(full || rattat)) return;
    const ovbara = facit && fela.some(([r, c]) => r > 1 && c > 1 && r <= 10 && c <= 10);
    $('rutknappar').innerHTML = `<div class="pillrad">${pill('data-urval="hela"', 'Hela rutan', val.fyllurval === 'hela')}${pill('data-urval="slump"', 'Några rutor', val.fyllurval === 'slump')}${pill('data-urval="klurigt"', '6 till 9', val.fyllurval === 'klurigt')}</div><div class="pillrad">${pill('data-val="spegla"', 'Spegla', val.spegla)}${pill('data-val="ratta"', 'Rätta direkt', val.ratta === 'direkt')}</div><div class="pillrad ar-storlekar">${storlekar()}</div>`;
    $('rutfot').innerHTML = `${ovbara ? '<button class="pt-knapp" type="button" data-val="ovafel">Öva på felen</button>' : val.ratta === 'direkt' ? '' : '<button class="pt-knapp" type="button" data-val="rattanu">Rätta</button>'}<button class="pt-knapp pt-knapp--sekundar" type="button" data-val="tom">Töm rutan</button>`;
  }
  const felen = () => [...new Set(Object.keys(svar).filter(k => { const [r, c] = k.split('-').map(Number); return +svar[k] !== r * c; }).map(k => Tal.par(...k.split('-').map(Number))))].filter(p => Tal.ALLA.includes(p));

  $('tabell').addEventListener('input', e => {
    const { r, c } = e.target.dataset, v = e.target.value.replace(/\D/g, ''); if (rattat) rattat = false;
    [[r, c], ...(val.spegla && r !== c ? [[c, r]] : [])].forEach(([x, y]) => { if (med(+x, +y)) { if (v) svar[id(x, y)] = v; else delete svar[id(x, y)]; } }); fyll(true);
  });
  $('tabell').addEventListener('focusin', e => { const { r, c } = e.target.dataset; if (lage !== 'fyll' || !r) return; e.target.select(); document.querySelectorAll('#tabell .th').forEach(t => t.classList.toggle('ar-pa', t.dataset.rad === r || t.dataset.kol === c)); sag(`<span class="stort">${r} · ${c}</span>`); });
  $('tabell').addEventListener('focusout', () => { if (lage === 'fyll') setTimeout(() => { if (lage === 'fyll' && !$('rutvy').hidden) fyll(true); }); });
  $('tabell').addEventListener('keydown', e => {
    const p = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Enter: [0, 1] }[e.key]; if (!p || !e.target.dataset.r || e.key === 'Enter' && lage !== 'fyll') return;
    e.preventDefault(); let r = +e.target.dataset.r, c = +e.target.dataset.c;
    for (;;) { r += p[0]; c += p[1]; if (e.key === 'Enter' && c > N) { c = 1; r++; } const x = cell(r, c); if (!x) return; if (!x.disabled) return x.focus(); }
  });
  $('tabell').onclick = e => {
    if (lage !== 'rutan') return;
    const t = e.target.closest('[data-r], [data-rad], [data-kol]'); if (!t) return;
    if (t.dataset.r) return valj(+t.dataset.r, +t.dataset.c);
    vald = t.dataset.rad ? [+t.dataset.rad, N] : [N, +t.dataset.kol]; knep = false; utforska();
  };
  const klick = e => {      // samma knappar i panelen och, för storleken på mobil, i menyn
    const k = e.target.closest('button'); if (!k) return; const d = k.dataset, sel = `[data-${Object.keys(d)[0]}="${Object.values(d)[0]}"]`;
    if (d.n) { val.storlek = N = +d.n; vald = null; bygg(); if (lage === 'fyll') nyttUrval(); }
    if (d.hopp) steg += +d.hopp;
    if (d.monster) { monster = monster === d.monster ? '' : d.monster; knep = false; }
    if (d.urval) { val.fyllurval = d.urval; nyttUrval(); }
    if (d.val === 'spegla') val.spegla = !val.spegla;
    if (d.val === 'ratta') { val.ratta = val.ratta === 'direkt' ? 'sist' : 'direkt'; rattat = false; }
    if (d.val === 'rattanu') rattat = true;
    if (d.val === 'tom') nyttUrval();
    if (d.val === 'knep') { knep = !knep; if (vald) visade.add(id(...vald)); }
    if (d.val === 'gom') { gomda = !gomda; visade.clear(); knep = false; vald = null; }
    if (d.val === 'gomigen') { visade.clear(); vald = null; knep = false; }
    if (d.val === 'ovafel') { felen().forEach(p => { val.g[p] = { n: 1, d: Tal.idag() }; }); val.form = 'g'; spara(); Rutan.fel = felen(); location.hash = 'trana-fel'; return; }
    spara(); rita(); ($('rutvy').querySelector(`.knappar ${sel}, .fot ${sel}`) || $('rutknappar').querySelector('a, button:not(:disabled)'))?.focus({ preventScroll: true });
  };
  $('rutknappar').onclick = klick; $('rutfot').onclick = klick; $('storlekar').onclick = klick;
  const rita = () => { ({ rutan: utforska, krymp, fyll })[lage](); $('storlekar').hidden = lage === 'krymp'; $('storlekar').innerHTML = storlekar(); };
  document.querySelectorAll('[data-rutlage]').forEach(k => k.onclick = () => { location.hash = k.dataset.rutlage; });
  function visa(l) {
    lage = l; N = l === 'krymp' ? 10 : val.storlek; vald = null; knep = false; monster = ''; steg = 0;
    document.querySelectorAll('[data-rutlage]').forEach(k => k.setAttribute('aria-pressed', k.dataset.rutlage === l));
    if (l === 'fyll') nyttUrval(); bygg(); rita(); storlek();
  }
  const TIO = []; for (let r = 1; r <= 10; r++) for (let c = r; c <= 10; c++) if (kvar(r, c, KRYMP.length - 1)) TIO.push(id(r, c));
  return { visa, TIO, fel: [] };
})();
