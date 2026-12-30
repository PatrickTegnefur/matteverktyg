/* Närmast 1000: sidan. Reglerna finns i spel.js. */
(() => {
  const $ = id => document.getElementById(id), S = Spel, LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  const MINNE = 'pm-narmast', TALSORT = ['hundratusental', 'tiotusental', 'tusental', 'hundratal', 'tiotal', 'ental', 'tiondel', 'hundradel', 'tusendel'];
  const SVAR = { '+': 'summa', '−': 'differens', '·': 'produkt' };

  /* Allt som sparas, bara i den här webbläsaren. Inga namn finns med. */
  let minne = { mall: '1000', eget: { mal: 5000, tecken: '+', tal: 2, hel: 4, dec: 0 }, lage: 0, sidor: 0, slask: 0, parti: null, omgangar: [] };
  try { minne = { ...minne, ...JSON.parse(localStorage.getItem(MINNE) || '{}') }; } catch (e) { /* tomt minne duger */ }
  const spara = () => { try { localStorage.setItem(MINNE, JSON.stringify(minne)); } catch (e) { /* spelet fungerar ändå */ } };
  const SPELSATT = ['Klassen ritar av', 'En på skärmen', 'Två på skärmen'], TARNING = [[1, 6], [0, 9]];
  let upptagen = false, ny = null;

  const regeln = () => S.ratta({ ...(minne.mall === 'eget' ? minne.eget : S.LAGEN.find(l => l.id === minne.mall)), sidor: TARNING[minne.sidor], slask: minne.slask });
  const maltext = r => S.skriv(Math.round(r.mal * 1000), 3).replace(/,?0+$/, '');

  /* ---------- Startsidan ---------- */
  function mini(r) {
    const n = S.siffror(r); let s = '';
    for (let i = 0; i < r.tal; i++) { s += `<s>${i === r.tal - 1 && r.tal > 1 ? r.tecken : ''}</s>`; for (let k = 0; k < n; k++) s += (k === r.hel ? '<u>,</u>' : '') + '<i></i>'; }
    return `<span class="mini" style="grid-template-columns:16px repeat(${n + (r.dec ? 1 : 0)}, auto)">${s}<em></em></span>`;
  }
  const knappar = (id, val, vald) => { $(id).innerHTML = val.map((v, i) => `<button type="button" data-nr="${i}" aria-pressed="${i === vald}">${v}</button>`).join(''); };
  function ritaStart() {
    const r = regeln();
    $('mallar').innerHTML = S.LAGEN.map(l => `<button type="button" data-mall="${l.id}" aria-pressed="${l.id === minne.mall}"><b>${l.namn}</b>${mini(l)}<span>${{ 100: 'Tre tvåsiffriga tal', 1000: 'Tre tresiffriga tal', 10: 'Med decimaltal', minus: 'Med subtraktion' }[l.id]}</span></button>`).join('')
      + `<button type="button" data-mall="eget" aria-pressed="${minne.mall === 'eget'}"><b>Eget mål</b><span class="mini"><strong>?</strong></span><span>Bestäm mål och rutor</span></button>`;
    $('start').classList.toggle('oppet', minne.mall === 'eget');
    $('eget').hidden = minne.mall !== 'eget';
    if (minne.mall === 'eget') ritaEget(r);
    knappar('lagen', SPELSATT, minne.lage); knappar('sidor', ['1 till 6', '0 till 9'], minne.sidor); knappar('slask', ['Ingen', 'En'], minne.slask);
  }
  function ritaEget(r) {
    const steg = (namn, nyckel, lagst, hogst) => `<div><h3>${namn}</h3><div class="steg"><button type="button" data-steg="${nyckel}" data-d="-1" aria-label="${namn}, färre"${r[nyckel] <= lagst ? ' disabled' : ''}>−</button><output>${r[nyckel]}</output><button type="button" data-steg="${nyckel}" data-d="1" aria-label="${namn}, fler"${r[nyckel] >= hogst || S.ratta({ ...r, [nyckel]: r[nyckel] + 1 })[nyckel] !== r[nyckel] + 1 ? ' disabled' : ''}>+</button></div></div>`;
    $('eget').innerHTML = `<div><h3>Mål</h3><input class="kritfalt" id="egetmal" inputmode="decimal" autocomplete="off" aria-label="Mål" value="${maltext(r)}"></div>
      <div><h3>Räknesätt</h3><div class="knappar">${['+', '−', '·'].map(t => `<button type="button" data-tecken="${t}" aria-pressed="${t === r.tecken}">${t}</button>`).join('')}</div></div>
      ${r.tecken === '+' ? steg('Antal tal', 'tal', 1, 4) : ''}${steg('Heltalssiffror', 'hel', 1, 4)}${r.tecken === '·' ? '' : steg('Decimaler', 'dec', 0, 3)}<p id="spann"></p>`;
    ritaSpann(r);
  }
  function ritaSpann(r) {
    const [a, b] = S.granser(r), m = r.mal * S.skala(r), ute = m < a || m > b;
    $('spann').className = ute ? 'utanfor' : ''; $('spann').textContent = `Med de här rutorna går det att få mellan ${S.skriv(a, r.dec)} och ${S.skriv(b, r.dec)}.` + (ute ? ' Målet ligger utanför.' : '');
  }
  const lasTal = t => { const x = t.replace(/[\s\u00A0]/g, '').replace('−', '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : null; };

  $('mallar').onclick = e => { const k = e.target.closest('[data-mall]'); if (!k) return; minne.mall = k.dataset.mall; spara(); ritaStart(); document.querySelector(`[data-mall="${minne.mall}"]`).focus(); };
  ['lagen', 'sidor', 'slask'].forEach(id => { $(id).onclick = e => { const k = e.target.closest('button'); if (!k) return; minne[{ lagen: 'lage' }[id] || id] = Number(k.dataset.nr); spara(); ritaStart(); $(id).children[k.dataset.nr].focus(); }; });
  $('eget').onclick = e => {
    const k = e.target.closest('button'); if (!k) return;
    const r = regeln(); if (k.dataset.tecken) r.tecken = k.dataset.tecken; else r[k.dataset.steg] += Number(k.dataset.d);
    const { mal, tecken, tal, hel, dec } = S.ratta(r); minne.eget = { mal, tecken, tal, hel, dec }; spara(); ritaStart();
    const till = document.querySelector(k.dataset.tecken ? `[data-tecken="${tecken}"]` : `[data-steg="${k.dataset.steg}"][data-d="${k.dataset.d}"]`); if (till) till.focus();
  };
  $('eget').oninput = e => { const x = lasTal(e.target.value); if (x === null || Math.abs(x) > 1e8) return; minne.eget.mal = x; spara(); ritaSpann(regeln()); };
  $('borja').onclick = () => nyOmgang();
  $('installningar').onclick = () => { minne.parti = null; spara(); visa(); };

  /* ---------- En omgång ---------- */
  function nyOmgang() {
    const r = regeln(), tom = () => ({ rader: Array.from({ length: r.tal }, () => Array(S.siffror(r)).fill(null)), slask: Array(r.slask).fill(null) });
    minne.parti = { regel: r, kast: [], planer: Array.from({ length: Math.max(1, minne.lage) }, tom), pappers: !minne.lage, basta: false };
    ny = null; spara(); visa(); $('kasta').focus();
  }
  const placerat = b => [...b.rader.flat(), ...b.slask].filter(x => x !== null).length;
  const vantar = p => !p.pappers && p.planer.some(b => placerat(b) < p.kast.length);
  const slut = p => p.kast.length === S.antalKast(p.regel) && !vantar(p);

  function planen(p, b, nr) {
    const r = p.regel, n = S.siffror(r), visaBasta = p.basta && p.pappers, b2 = visaBasta ? S.basta(r, p.kast) : b, kan = !p.pappers && !upptagen && placerat(b) < p.kast.length, siffra = p.kast[p.kast.length - 1];
    const ruta = (v, var1, k, namn) => { const id = `${nr}-${var1}-${k}`;
      return v !== null && v !== undefined ? `<div class="ruta${visaBasta ? ' basta ny' : ny === id ? ' ny' : ''}"><span>${v}</span></div>` : kan ? `<button type="button" class="ruta" data-plats="${id}" data-siffra="${siffra}" aria-label="Skriv ${siffra} här: ${namn}"></button>` : '<div class="ruta"></div>'; };
    const ord = k => TALSORT[5 - r.hel + 1 + k]; let s = '<span></span>';
    for (let k = 0; k < n; k++) s += (k === r.hel ? '<span></span>' : '') + `<small>${ord(k)}</small>`;
    for (let i = 0; i < r.tal; i++) { s += `<span class="tecken">${i === r.tal - 1 && r.tal > 1 ? r.tecken : ''}</span>`; for (let k = 0; k < n; k++) s += (k === r.hel ? '<span class="komma">,</span>' : '') + ruta(b2.rader[i][k], i, k, `tal ${i + 1}, ${ord(k)}`); }
    const klar = visaBasta || !p.pappers && slut(p);
    if (r.tal > 1) s += `<span class="streck"></span><span class="svar${visaBasta ? ' basta' : ''}">${klar ? S.skriv(S.resultat(r, b2.rader), r.dec) : ''}</span>`;
    const slask = r.slask ? `<div class="slaskruta"><small>slask</small>${Array.from({ length: r.slask }, (_, k) => ruta(b2.slask[k], 's', k, 'slaskrutan')).join('')}</div>` : '';
    const bredd = .5 + n * 1.1 + (r.dec ? .45 : 0);
    return `<div class="plan p${nr}">${p.planer.length > 1 ? `<h3>Spelare ${nr + 1}</h3>` : ''}<div class="yta"><div class="rutor" style="--rader:${r.tal};--bredd:${bredd + (r.slask ? 1.9 : 0)};grid-template-columns:calc(var(--r) * .5) repeat(${r.hel}, var(--r))${r.dec ? ` calc(var(--r) * .25) repeat(${r.dec}, var(--r))` : ''}">${s}${slask}</div></div></div>`;
  }

  const uttryck = (r, b) => S.talen(b.rader).map(t => S.skriv(t, r.dec)).join(` ${r.tecken} `) + ` = ${S.skriv(b.varde, r.dec)}`;
  const stegtext = (r, a) => a ? `${S.skriv(a, r.dec)} från målet` : 'exakt i mål!';

  function visa() {
    const p = minne.parti; $('start').hidden = !!p; $('spel').hidden = !p;
    if (!p) { ritaStart(); return; }
    const r = p.regel, tot = S.antalKast(r), klar = slut(p);
    $('spel').classList.toggle('klar', klar && !p.pappers);
    $('mal').innerHTML = `Närmast <b>${maltext(r)}</b>`;
    $('planer').innerHTML = p.planer.map((b, i) => planen(p, b, i)).join('');
    if (!upptagen) $('scen').innerHTML = `<span class="skugga"></span>${kub(r, p.kast.length ? p.kast[p.kast.length - 1] : r.sidor[1])}`;
    $('kasta').hidden = p.kast.length === tot && !upptagen; $('kasta').disabled = upptagen || vantar(p); $('kasta').textContent = `Kasta (${Math.min(tot, p.kast.length + (upptagen ? 0 : 1))} av ${tot})`;
    const synliga = upptagen ? p.kast.length - 1 : p.kast.length;
    $('kasten').innerHTML = Array.from({ length: tot }, (_, i) => `<li class="${i === synliga - 1 && !klar ? 'senast' : ''}"><small>${i + 1}</small>${i < synliga ? p.kast[i] : ''}</li>`).join('');
    $('visaomg').textContent = `Tidigare omgångar (${minne.omgangar.length})`; $('visaomg').hidden = !minne.omgangar.length;
    ritaBesked(p, r, klar);
  }
  function ritaBesked(p, r, klar) {
    let s = '';
    if (upptagen) s = '';
    else if (!klar) s = !p.kast.length ? `<p>${p.pappers ? 'Rita av rutorna i ditt häfte.' : 'Kasta tärningen för att börja.'}</p>` : p.pappers ? '<p>Skriv siffran i en ruta. Sedan får den inte flyttas.</p>'
      : vantar(p) ? `<p>${p.planer.length > 1 ? p.planer.map((b, i) => placerat(b) < p.kast.length ? `Spelare ${i + 1}` : '').filter(Boolean).join(' och ') + ', välj' : 'Välj'} en ruta för <b>${p.kast[p.kast.length - 1]}</b>.</p>` : '<p>Kasta igen.</p>';
    else {
      const b = S.basta(r, p.kast);
      if (p.pappers) s = p.basta ? `<p class="stort">Bästa möjliga: ${stegtext(r, b.avstand)}</p>` : `<p class="stort">Räkna ut ${r.tal > 1 ? `er ${SVAR[r.tecken]}` : 'avståndet'}.</p><p>Vem kom närmast ${maltext(r)}?</p>`;
      else {
        const a = p.planer.map(x => S.avstand(r, S.resultat(r, x.rader)));
        s = `<p class="stort">${a.length === 1 ? `Du kom ${stegtext(r, a[0])}` : a[0] === a[1] ? 'Oavgjort!' : `Spelare ${a[0] < a[1] ? 1 : 2} vinner!`}</p>` + (a.length > 1 ? a.map((x, i) => `<p>Spelare ${i + 1}: ${stegtext(r, x)}</p>`).join('') : '');
        if (p.basta) s += `<p>Bästa möjliga: ${uttryck(r, b)}${b.slask.length ? `, med ${b.slask[0]} i slask` : ''}</p>`;
      }
      s += `<div class="knapprad"><button type="button" class="kritknapp" data-gor="ny">Ny omgång</button>${p.basta ? '' : '<button type="button" class="kritknapp tom" data-gor="basta">Visa bästa möjliga</button>'}</div>`;
      if (p.pappers) s += p.klassen === undefined ? `<form><input class="kritfalt" id="klassens" inputmode="decimal" autocomplete="off" placeholder="Klassens bästa" aria-label="Klassens bästa ${SVAR[r.tecken]}"><button class="kritknapp">Spara</button></form>` : `<p style="margin-top:10px">Klassens bästa: <b>${S.skriv(p.klassen, r.dec)}</b>, ${stegtext(r, S.avstand(r, p.klassen))}</p>`;
    }
    $('besked').innerHTML = s;
  }

  /* När sista siffran är på plats sparas omgången i listan */
  function arkivera() {
    const p = minne.parti; if (!slut(p) || p.arkiv) return;
    p.arkiv = Date.now(); const b = S.basta(p.regel, p.kast);
    minne.omgangar.unshift({ id: p.arkiv, mal: maltext(p.regel), kast: p.kast, basta: uttryck(p.regel, b), bast: p.pappers ? null : p.planer.map(x => S.skriv(S.resultat(p.regel, x.rader), p.regel.dec)).join(' och ') });
    minne.omgangar.length = Math.min(30, minne.omgangar.length);
  }

  /* ---------- Tärningen ---------- */
  const PRICKAR = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  function kub(r, v) {
    const sex = r.sidor[1] === 6, runt = sex ? [1, 2, 3, 4, 5, 6].filter(x => x !== v && x !== 7 - v) : [3, 8, 1, 6].map(x => (x + v) % 10);
    const sida = x => sex ? `<span class="prickar">${PRICKAR[x].map(q => `<i style="grid-area:${Math.ceil(q / 3)}/${(q - 1) % 3 + 1}"></i>`).join('')}</span>` : x;
    return `<div class="studs"><div class="kub">${[v, sex ? 7 - v : (v + 5) % 10, ...runt].map((x, i) => `<b class="s${i}">${sida(x)}</b>`).join('')}</div></div>`;
  }
  async function kasta() {
    const p = minne.parti; if (!p || upptagen || p.kast.length >= S.antalKast(p.regel) || vantar(p)) return;
    /* Kastet sparas direkt, så att det inte går att ladda om sidan för att få en annan siffra */
    p.kast.push(S.kasta(p.regel)); ny = null; arkivera(); spara();
    if (!LUGN.matches) {
      $('scen').innerHTML = `<span class="skugga"></span>${kub(p.regel, p.kast[p.kast.length - 1])}`; upptagen = true; visa();
      const v = (x, y, z) => `rotateX(${x - 14}deg) rotateY(${y + 18}deg) rotateZ(${z}deg)`, sida = Math.random() < .5 ? 1 : -1, T = { duration: 1150 }, h = (o, y, e) => ({ offset: o, transform: `translateY(${y}px)`, easing: e }), upp = 'cubic-bezier(.2,.6,.45,1)', ned = 'cubic-bezier(.55,0,.8,.4)';
      document.querySelector('.kub').animate([{ transform: v(720, 540 * sida, 180), easing: 'cubic-bezier(.25,.5,.5,1)' }, { offset: .74, transform: v(0, -46 * sida, 0), easing: 'ease-in-out' }, { transform: v(0, 0, 0) }], T);
      const k = document.querySelector('.studs').animate([h(0, 0, upp), h(.2, -75, ned), h(.42, 0, upp), h(.54, -36, ned), h(.66, 0, upp), h(.72, -10, ned), h(.78, 0, 'linear'), h(1, 0, 'linear')], T);
      await k.finished.catch(() => {}); upptagen = false; if (minne.parti !== p) return;
    }
    visa();
    const till = document.querySelector('[data-plats]') || (slut(p) ? document.querySelector('[data-gor="ny"]') : $('kasta')); if (till) till.focus({ preventScroll: true });
  }
  $('kasta').onclick = kasta;

  $('planer').onclick = e => {
    const k = e.target.closest('[data-plats]'), p = minne.parti; if (!k || upptagen) return;
    const [nr, rad, plats] = k.dataset.plats.split('-'), b = p.planer[nr], lista = rad === 's' ? b.slask : b.rader[rad];
    if (lista[plats] !== null || placerat(b) >= p.kast.length) return;
    lista[plats] = p.kast[p.kast.length - 1]; ny = k.dataset.plats; arkivera(); spara(); visa();
    const till = vantar(p) ? document.querySelector('[data-plats]') : slut(p) ? document.querySelector('[data-gor="ny"]') : $('kasta'); if (till) till.focus({ preventScroll: true });
  };
  $('besked').onclick = e => { const k = e.target.closest('[data-gor]'); if (!k) return; if (k.dataset.gor === 'ny') nyOmgang(); else { minne.parti.basta = true; spara(); visa(); } };
  $('besked').onsubmit = e => {
    e.preventDefault(); const p = minne.parti, x = lasTal($('klassens').value); if (x === null) { $('klassens').focus(); return; }
    p.klassen = Math.round(x * S.skala(p.regel)); const o = minne.omgangar.find(q => q.id === p.arkiv); if (o) o.bast = S.skriv(p.klassen, p.regel.dec); spara(); visa();
  };

  /* ---------- Tidigare omgångar ---------- */
  $('visaomg').onclick = () => {
    $('omgangar').innerHTML = `<h2>Tidigare omgångar</h2><table><thead><tr><th>Mål</th><th>Kasten</th><th>Ert bästa</th><th>Bästa möjliga</th></tr></thead><tbody>${minne.omgangar.map(o => `<tr><td>${o.mal}</td><td class="siffror">${o.kast.join(' ')}</td><td>${o.bast || ''}</td><td>${o.basta}</td></tr>`).join('')}</tbody></table><div><button type="button" class="pt-knapp pt-knapp--sekundar" data-gor="rensa">Rensa listan</button><button type="button" class="pt-knapp" data-gor="stang">Stäng</button></div>`;
    $('omgangar').showModal();
  };
  $('omgangar').onclick = e => { const g = e.target === $('omgangar') ? 'stang' : (e.target.closest('[data-gor]') || { dataset: {} }).dataset.gor; if (g === 'rensa') { minne.omgangar = []; spara(); visa(); } if (g) $('omgangar').close(); };

  /* Adressen kan öppna ett mål: #100, #1000, #10 eller #minus */
  const franAdress = location.hash.slice(1); if (S.LAGEN.some(l => l.id === franAdress) && !minne.parti) minne.mall = franAdress;
  visa();
})();
