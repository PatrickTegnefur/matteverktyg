/* Arbetsblad: lösta exempel, rutinuppgifter och textproblem till samma mål.
   Ett blad kan ha flera mål, ett i taget (Träna) eller blandade (Blandat inför prov).
   Innehållet finns i innehall.js och i mallarna i uppgifter/. Bladet bestäms av ett frö, så att en kod kan ta fram det igen. */
(() => {
  const NYCKEL = 'pm-arbetsblad', $ = id => document.getElementById(id), vy = $('vy'), { rent, html, medLosning } = Matte;
  const MAL = Mallar.filter(m => Innehall[m.id]), STANDARD = 6, STORST = 24, FLEST = 10, OMRADEN = [...new Set(MAL.map(m => m.omrade))];

  /* Ett mål: data.antal och data.text gäller. Flera mål, eller blandat: per[sort] gäller, och egna[sort] för det som läraren har ändrat själv. */
  let data = { version: 1, malen: ['a8-ekv'], sort: 'trana', fro: Kod.nyttFro(), antal: {}, text: 4, per: { trana: { steg: 3, text: 2, kol: 3 }, blandat: { steg: 1, text: 1, kol: 2 } },
    egna: { trana: {}, blandat: {} }, rubrik: 'Repetition', exempel: true, losningar: true, kol: 3, rad: 26 };
  try { const s = JSON.parse(Demo.minne.getItem(NYCKEL)); if (s?.version === 1) data = { ...data, ...s, malen: s.malen || [s.mal] }; } catch { /* trasigt minne: börja om */ }
  delete data.mal; data.malen = data.malen.filter(id => MAL.some(m => m.id === id)); if (!data.malen.length) data.malen = [MAL[0].id];
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(data)); } catch { saga('Det gick inte att spara i webbläsaren.'); } };
  let tid; const saga = t => { $('besked').textContent = t; clearTimeout(tid); tid = setTimeout(() => $('besked').textContent = '', 6000); };

  const hitta = id => MAL.find(m => m.id === id), malen = () => data.malen.map(hitta);
  const blandat = () => data.sort === 'blandat', enkelt = () => data.malen.length === 1 && !blandat(), per = () => data.per[data.sort], egna = () => data.egna[data.sort];
  const antal = (s, m) => enkelt() ? data.antal[s.id] ?? Innehall[m.id].start?.[s.id] ?? STANDARD : egna()[s.id] ?? per().steg;
  const antalText = m => !Innehall[m.id].text.length ? 0 : enkelt() ? data.text : egna()['text-' + m.id] ?? per().text;
  /* Delmålen på bladet. Några mål har egna rutinuppgifter här, utan den text som startuppgifterna har. */
  const steg = m => { const { utan = [], ovning = {} } = Innehall[m.id]; return m.steg.filter(s => !utan.includes(s.id)).map(s => ({ ...s, ...ovning[s.id] })); };
  const kod = () => enkelt() ? Kod.skriv({ typ: 'ark', fro: data.fro, steg: steg(malen()[0]).map(s => [s.id, antal(s, malen()[0])]), text: data.text })
    : Kod.skriv({ typ: 'ark', fro: data.fro, blandat: blandat(), mal: malen().map(m => {
      const med = steg(m), finns = s => med.some(x => x.id === s.id);      // ett utelämnat delmål får samma antal som de andra, så att koden blir kort
      return { steg: m.steg.map(s => [s.id, antal(finns(s) ? s : med[0], m)]), text: antalText(m) };
    }) });

  /* ---------- Innehållet på bladet ---------- */
  const ny = (id, mallar, plats, undvik = []) => Motor.ny({ id, gor: '', mallar }, { undvik, fro: Kod.hash(`${data.fro}/ark/${id}/${plats}`) });
  const nyckelHos = (m, x) => enkelt() ? x : `${m.id}/${x}`;               // så att två mål inte får sina textproblem i samma ordning
  function skapa(m, tagna) {
    const inne = Innehall[m.id];
    const lagg = (u, till) => { if (u && !tagna.includes(Motor.nyckel(u))) { tagna.push(Motor.nyckel(u)); till.push(u); } };
    const delar = steg(m).filter(s => antal(s, m)).map(s => {
      const ex = inne.exempel[s.id], exempel = [], upp = []; if (ex) lagg(ny(s.id, [{ ...ex, l: `${ex.l}${(ex.k || ex.prov || '').split('\n').map(r => r && `\n¦¦${r}`).join('')}` }], 'exempel'), exempel);
      /* Uppgifter med längre text varieras: samma sorts berättelse kommer igen först när alla har varit med. */
      const tur = inne.brett?.includes(s.id) && s.mallar.map((m, i) => ({ m, o: Kod.hash(`${data.fro}/ordning/${s.id}/${i}`) })).sort((a, b) => a.o - b.o).map(x => x.m);
      for (let i = 0; i < antal(s, m); i++) lagg(ny(s.id, tur ? [tur[i % tur.length]] : s.mallar, i, tagna), upp);
      return { steg: s, exempel: exempel[0], upp };
    });
    /* Textproblemen tas i slumpad ordning. Samma sorts problem kommer igen först när alla har varit med. */
    const med = inne.text.map((x, i) => ({ m: x, i, o: Kod.hash(`${data.fro}/ordning/${nyckelHos(m, i)}`) })).filter(x => delar.some(d => d.steg.id === x.m.kraver)).sort((a, b) => a.o - b.o), text = [];
    if (med.length) for (let i = 0; i < antalText(m); i++) { const x = med[i % med.length]; lagg(ny(nyckelHos(m, 'text' + x.i), [x.m], i, tagna), text); }
    return { m, delar, text };
  }
  /* Alla uppgifter i slumpad ordning, men aldrig tre i rad från samma mål om det går att undvika. Med ett enda mål gäller det delmålen. */
  function blanda(delar) {
    const kvar = delar.flatMap(({ m, delar, text }) => [
      ...delar.flatMap(d => d.upp.map(u => ({ u, m, gor: d.steg.gor, sort: d.steg.id }))),
      ...text.map(u => ({ u, m, gor: Innehall[m.id].gor.replace(/^Lös problemet\.( |$)/, ''), sort: 'text' }))
    ]).map((x, i) => ({ ...x, sort: data.malen.length > 1 ? x.m.id : x.sort, o: Kod.hash(`${data.fro}/blandat/${i}`) })).sort((a, b) => a.o - b.o), ut = [];
    while (kvar.length) { const [a, b] = ut.slice(-2), i = a && a.sort === b?.sort ? kvar.findIndex(x => x.sort !== a.sort) : 0; ut.push(...kvar.splice(Math.max(0, i), 1)); }
    return ut;
  }

  /* ---------- Visa ---------- */
  /* Slutsvaret i fetstil, även när det står efter ett likhetstecken. Avrundade svar skrivs med ≈. */
  const arSvar = (a, s) => [s, '= ' + s, '≈ ' + s].includes(a) || a.endsWith(' = ' + s) || a.endsWith(' ≈ ' + s);
  function exempelHtml(u, ex) {
    const rader = u.l.split('\n'), steg = rader.filter(r => !r.startsWith('¦¦')).map(r => r.split('¦').map(x => x.trim())), kontroll = rader.filter(r => r.startsWith('¦¦')).map(r => r.slice(2));
    return `<section class="exempel"><h4>Exempel</h4><div class="exempel__med"><div class="exempel__rader"><p class="fraga">${html(u.t)}</p>${steg.map(([a, b]) => `<p>${arSvar(a, u.s) ? `<b>${html(a)}</b>` : html(a)}</p><p class="varfor">${html(b)}</p>`).join('')}</div>${Figur.html(u.fig)}</div>
      ${ex.k ? `<p class="kontroll"><b>Kontroll.</b> Sätt in ${html(u.s)}. ${kontroll.map(html).join('. ')}. Leden är lika, så lösningen stämmer.</p>` : ''}
      ${ex.prov ? `<p class="kontroll"><b>Kontroll.</b> Prova med x = 10. ${html(kontroll[0])} Samma värde båda gångerna, så det stämmer.</p>` : ''}</section>`;
  }
  function bladHtml(facit) {
    const tagna = [], allt = malen().map(m => skapa(m, tagna)), k = kod(), ett = enkelt(); let nr = 0;
    const losning = u => data.losningar ? medLosning(u) : html(u.s);
    const lista = (rader, kol, rad) => `<div class="tal" style="--kol:${kol};--rad:${rad}mm">${rader.map(r => `<div><span>${++nr}.</span><span>${r}</span></div>`).join('')}</div>`;
    const uppgifter = (upp, kol, rad) => lista(upp.map(u => facit ? losning(u) : html(u.t) + Figur.html(u.fig)), kol, rad);
    const topp = `<div class="blad__topp"><h2>${rent(ett ? malen()[0].namn : data.rubrik)}${facit ? ': facit' : ''}</h2>${!facit ? '<span>Namn: ______________________</span>' : ett ? `<span>Kod: ${k}</span>` : ''}</div>${facit && !ett ? `<p class="langkod">Kod: ${k}</p>` : ''}`;
    if (!allt.some(a => a.delar.length)) return `<div class="blad ark">${topp}<p>Välj minst en uppgift.</p></div>`;

    if (blandat()) {
      const upp = blanda(allt);
      const oversikt = data.malen.length < 2 ? '' : `<table class="malen"><thead><tr><th>Mål</th><th>Uppgifter</th><th>Antal rätt</th></tr></thead><tbody>${malen().map(m => { const n = upp.flatMap((x, i) => x.m === m ? [i + 1] : []); return n.length ? `<tr><td>${rent(m.namn)}</td><td>${n.join(', ')}</td><td>___ av ${n.length}</td></tr>` : ''; }).join('')}</tbody></table>`;
      return `<div class="blad ark">${topp}${facit ? oversikt : ''}${lista(upp.map(x => facit ? losning(x.u) + (data.malen.length > 1 ? `<small class="malnamn">${rent(x.m.namn)}</small>` : '') : `${x.gor ? rent(x.gor) + '<br>' : ''}${html(x.u.t)}${Figur.html(x.u.fig)}`), facit ? 2 : per().kol, facit ? 9 : data.rad + 6)}</div>`;
    }
    const kol = ett ? data.kol : per().kol;
    return `<div class="blad ark">${topp}${allt.map(({ m, delar, text }, g) => {
      const inne = Innehall[m.id], marke = i => (ett ? '' : g + 1) + 'ABCDEFGH'[i];
      return !delar.length ? '' : `${ett ? '' : `<h3 class="malrubrik">${g + 1}. ${rent(m.namn)}</h3>`}
      ${delar.map((d, i) => `<section class="del"><h3>${marke(i)}. ${rent(d.steg.namn)}</h3>${!facit && data.exempel && d.exempel ? exempelHtml(d.exempel, inne.exempel[d.steg.id]) : ''}
        ${facit ? '' : `<p class="gor">${rent(d.steg.gor)}</p>`}${uppgifter(d.upp, facit ? 3 : inne.brett?.includes(d.steg.id) ? 1 : kol, facit ? 9 : data.rad)}</section>`).join('')}
      ${text.length ? `<section class="del"><h3>${marke(delar.length)}. Textproblem</h3>${facit ? '' : `<p class="gor">${rent(inne.gor)}</p>`}${uppgifter(text, facit ? 2 : 1, facit ? 9 : Math.max(20, data.rad * (m.id.endsWith('ekv') ? 1.6 : 1)))}</section>` : ''}`;
    }).join('')}</div>`;
  }
  const antalUppgifter = () => { const n = $('bladyta').querySelectorAll('.tal > div').length; return n === 1 ? '1 uppgift' : `${n} uppgifter`; };
  /* Mål om räknesätten har metoder och ren mängdträning i flera-satt/ */
  const SATT = { add: 'Addition', sub: 'Subtraktion', mul: 'Multiplikation', div: 'Division' };
  function metoder() {
    const med = data.malen.filter(id => MALMETODER[id]), lank = (h, t) => `<a href="../flera-satt/${location.search}#${h}">${t}</a>`; if (!med.length) return '';
    return `<div class="metodlankar"><p><b>Metoder att visa eleverna, och blad med mer mängdträning</b></p>${med.map(id => { const [o, ...s] = MALMETODER[id];
      return `<p>${med.length > 1 ? `${rent(hitta(id).namn)}: ` : ''}${s.map(x => lank(`${o}-${x}`, SATT[x])).join(' ')} ${lank(`trana-${s.join('-')}-${o}`, 'Mängdträning')}</p>`; }).join('')}</div>`;
  }
  function rita() {
    const val = (id, v, alt) => `<select class="falt" id="${id}">${alt.map(([x, t]) => `<option value="${x}"${x === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    const kryss = (id, text) => `<label class="kryss"><input type="checkbox" id="${id}"${data[id] ? ' checked' : ''}> ${text}</label>`;
    const rad = (id, namn, v) => `<li><label for="${id}">${rent(namn)}</label><input class="falt" type="number" inputmode="numeric" min="0" max="${STORST}" value="${v}" id="${id}"></li>`;
    const smalt = (text, falt, bredd = 190) => `<label style="flex:0 1 ${bredd}px"><span class="pt-etikett">${text}</span>${falt}</label>`;
    const rader = m => `<ol class="trappa">${steg(m).map(s => rad(s.id, s.namn, antal(s, m))).join('')}${Innehall[m.id].text.length ? rad(enkelt() ? 'text' : 'text-' + m.id, 'Textproblem', antalText(m)) : ''}</ol>`;
    const kolumner = smalt('Kolumner', val('kol', enkelt() ? data.kol : per().kol, [[1, '1'], [2, '2'], [3, '3']]), 150), plats = smalt('Plats att räkna', val('rad', data.rad, [[12, 'Ingen'], [26, 'Lite'], [42, 'Mycket']]));
    const nu = Object.keys(egna()).length > 0, hogst = Math.max(6, per().steg), siffror = (fran, till) => Array.from({ length: till - fran + 1 }, (_, i) => [fran + i, String(fran + i)]);
    vy.innerHTML = `
      <div class="pt-pillar sorter" role="group" aria-label="Sorts blad">${[['trana', 'Träna'], ['blandat', 'Blandat inför prov']].map(([id, t]) => `<button class="pt-pill" type="button" data-sort="${id}" aria-pressed="${id === data.sort}">${t}</button>`).join('')}</div>
      <p class="sortinfo">${blandat() ? 'Uppgifterna kommer i blandad ordning, utan rubriker och exempel. Facit visar vilket mål varje uppgift hör till.' : 'Målen tränas ett i taget, med exempel, rutinuppgifter och textproblem.'}</p>
      ${data.malen.length === 1 ? `<div class="dagens"><label class="pt-etikett" for="mal">Mål</label><select class="falt" id="mal">${OMRADEN.map(o => `<optgroup label="${rent(o)}">${MAL.filter(m => m.omrade === o).map(m => `<option value="${m.id}"${m.id === data.malen[0] ? ' selected' : ''}>Åk ${m.ak}: ${rent(m.namn)}</option>`).join('')}</optgroup>`).join('')}</select>
        <div><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" id="valj">Lägg till fler mål</button></div></div>`
      : `<p class="pt-etikett">Mål på bladet</p><ol class="valda">${malen().map(m => `<li><span>Åk ${m.ak}: ${rent(m.namn)}</span><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-bort="${m.id}" aria-label="Ta bort ${rent(m.namn)}">Ta bort</button></li>`).join('')}</ol>
        <p><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" id="valj">Ändra mål</button></p>`}
      ${metoder()}
      ${enkelt() ? `<p class="pt-etikett">Antal uppgifter. Skriv 0 för att hoppa över en del.</p>${rader(malen()[0])}<div class="valrad">${kolumner}${plats}</div>`
      : `<div class="valrad">${smalt('Rubrik', `<input class="falt" id="rubrik" maxlength="60" value="${rent(data.rubrik)}">`, 320)}${smalt('Uppgifter per delmål', val('persteg', per().steg, siffror(1, hogst)))}${smalt('Textproblem per mål', val('pertext', per().text, siffror(0, 4)))}${kolumner}${plats}</div>
        <details class="losning finjustera"${nu ? ' open' : ''}><summary>Välj antal för varje del</summary><p class="pt-etikett">Skriv 0 för att hoppa över en del.</p>${malen().map(m => `<h3>${rent(m.namn)}</h3>${rader(m)}`).join('')}</details>`}
      <div class="under"><div class="pt-rad"><button class="pt-knapp" type="button" id="skriv">Skriv ut med facit</button><button class="pt-knapp pt-knapp--sekundar" type="button" id="nya">Nya tal</button></div>
        <div class="pt-rad">${blandat() ? '' : kryss('exempel', 'Lösta exempel')}${kryss('losningar', 'Lösningar i facit')}</div><span class="pt-muted" id="hurmanga"></span></div>
      <div class="kodrad"><span>Kod <b class="kod" id="kod">${kod()}</b></span><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" id="lank">Kopiera länk</button>
        <form class="kodin" id="kodform"><input class="falt" id="kodfalt" aria-label="Skriv en kod" placeholder="Skriv en kod" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="pt-knapp pt-knapp--diskret pt-knapp--liten">Öppna</button></form></div>
      <div class="pt-kort bladyta" id="bladyta"></div>`;
    ritaBlad();
  }
  /* Bara bladet och koden ritas om, så att fokus och klick i fälten inte tappas */
  const ritaBlad = () => { $('bladyta').innerHTML = bladHtml(false); $('kod').textContent = kod(); $('hurmanga').textContent = antalUppgifter(); };

  /* ---------- Rutan där man väljer flera mål ---------- */
  function valjMal() {
    const d = $('ruta'), full = () => { const n = d.querySelectorAll('[data-mal]:checked').length; d.querySelectorAll('[data-mal]').forEach(x => x.disabled = !x.checked && n >= FLEST); $('antalvalda').textContent = `${n} ${n === 1 ? 'mål valt' : 'mål valda'}${n >= FLEST ? '. Fler får inte plats på ett blad.' : ''}`; $('valklar').disabled = !n; };
    let ordning = [...data.malen];
    d.innerHTML = `<form method="dialog"><div class="valtopp"><h2>Välj mål</h2><span id="antalvalda" role="status"></span></div><p class="pt-muted">Målen kommer på bladet i den ordning du kryssar i dem.</p>
      ${OMRADEN.map(o => `<details${MAL.some(m => m.omrade === o && ordning.includes(m.id)) ? ' open' : ''}><summary>${rent(o)}</summary><div class="malval">${MAL.filter(m => m.omrade === o).map(m => `<label class="kryss"><input type="checkbox" data-mal="${m.id}"${ordning.includes(m.id) ? ' checked' : ''}> Åk ${m.ak}: ${rent(m.namn)}</label>`).join('')}</div></details>`).join('')}
      <div class="pt-rad valfot"><button class="pt-knapp" value="ok" id="valklar">Klar</button><button class="pt-knapp pt-knapp--diskret" value="" formnovalidate>Avbryt</button></div></form>`;
    d.onchange = e => { const id = e.target.dataset.mal; ordning = ordning.filter(x => x !== id); if (e.target.checked) ordning.push(id); full(); };
    d.onclose = () => { if (d.returnValue === 'ok' && ordning.length) { data.malen = ordning; spara(); rita(); } $('valj').focus(); };
    d.returnValue = ''; full(); d.showModal(); d.scrollTop = 0;
  }

  /* ---------- Koder ---------- */
  function oppnaKod(text) {
    const l = Kod.las(text); if (!l) return saga('Koden stämmer inte. Kontrollera att alla tecken är med.');
    if (l.typ !== 'ark') { location.href = `../uppgifter/${location.search}#kod=${encodeURIComponent(text)}`; return; }
    const delar = l.mal || [l], valda = delar.map(d => MAL.find(x => x.steg.some(s => s.id === d.steg[0][0]))); if (valda.includes(undefined)) return saga('Bladet i koden finns inte längre.');
    Object.assign(data, { malen: valda.map(m => m.id), sort: l.blandat ? 'blandat' : 'trana', fro: l.fro });
    if (!l.mal) Object.assign(data, { text: l.text, antal: { ...data.antal, ...Object.fromEntries(l.steg) } });
    else {
      /* Det vanligaste antalet blir valet för hela bladet, och bara det som skiljer sig räknas som eget */
      const vanligast = v => v.sort((a, b) => v.filter(x => x === b).length - v.filter(x => x === a).length)[0], alla = delar.flatMap(d => d.steg);
      const texter = delar.map((d, i) => ['text-' + valda[i].id, d.text]).filter((_, i) => Innehall[valda[i].id].text.length);
      Object.assign(per(), { steg: Math.max(1, vanligast(alla.map(s => s[1]))), text: Math.min(4, vanligast(texter.map(t => t[1])) ?? per().text) });
      data.egna[data.sort] = Object.fromEntries([...alla.filter(s => s[1] !== per().steg), ...texter.filter(t => t[1] !== per().text)]);
    }
    spara(); rita(); saga('Bladet från koden.');
  }
  /* #kod= öppnar ett sparat blad, #mal=t7-dec,t8-decmul väljer mål */
  function franLank() {
    const m = location.hash.match(/^#mal=([a-z0-9,-]+)$/), valda = m ? m[1].split(',').filter(hitta).slice(0, FLEST) : [];
    if (valda.length) { data.malen = valda; data.sort = 'trana'; history.replaceState(null, '', location.pathname + location.search); spara(); return rita(); }
    const k = location.hash.match(/^#kod=([^&]+)/); if (!k) return; history.replaceState(null, '', location.pathname + location.search); oppnaKod(decodeURIComponent(k[1]));
  }

  /* ---------- Knappar och fält ---------- */
  const GOR = {
    valj: valjMal,
    nya: () => { data.fro = Kod.nyttFro(); spara(); ritaBlad(); },
    skriv: async () => { $('papper').innerHTML = `<div class="sida">${bladHtml(false)}</div><div class="sida">${bladHtml(true)}</div>`; await document.fonts.ready; window.print(); },
    lank: async () => { try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#kod=${kod().replace(/ /g, '')}`); saga('Länken är kopierad. Den visar samma blad, med facit.'); } catch { saga('Webbläsaren lät inte sidan kopiera länken. Använd koden i stället.'); } }
  };
  vy.onclick = e => {
    const { sort, bort } = e.target.dataset; GOR[e.target.id]?.();
    if (sort) { data.sort = sort; spara(); rita(); vy.querySelector(`[data-sort=${sort}]`).focus(); }
    if (bort) { data.malen = data.malen.filter(id => id !== bort); spara(); rita(); $('valj').focus(); }
  };
  vy.onsubmit = e => { e.preventDefault(); oppnaKod($('kodfalt').value); };
  vy.onchange = e => {
    const t = e.target; if (t.id === 'kodfalt') return;
    const tal = () => t.value = Math.min(STORST, Math.max(0, Math.round(+t.value) || 0));
    let om = false;                                                        // ska hela sidan ritas om, inte bara bladet?
    if (t.type === 'checkbox') data[t.id] = t.checked;
    else if (t.id === 'mal') { data.malen = [t.value]; om = true; }
    else if (t.id === 'rad') data.rad = +t.value;
    else if (t.id === 'kol') (enkelt() ? data : per()).kol = +t.value;
    else if (t.id === 'rubrik') data.rubrik = t.value.trim() || 'Repetition';
    else if (t.id === 'persteg' || t.id === 'pertext') {
      /* Ett nytt antal för hela bladet ersätter det som var ändrat för enskilda delar */
      const text = t.id === 'pertext'; per()[text ? 'text' : 'steg'] = +t.value; om = true;
      data.egna[data.sort] = Object.fromEntries(Object.entries(egna()).filter(([id]) => id.startsWith('text-') !== text));
    }
    else if (!enkelt()) egna()[t.id] = +tal();
    else if (t.id === 'text') data.text = +tal(); else data.antal[t.id] = +tal();
    spara(); if (om) { rita(); $(t.id).focus(); } else ritaBlad();
  };
  addEventListener('hashchange', franLank);
  spara(); rita(); franLank();
})();
