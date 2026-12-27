/* Arbetsblad: lösta exempel, rutinuppgifter och textproblem till samma mål.
   Innehållet finns i innehall.js och i mallarna i uppgifter/. Bladet bestäms av ett frö, så att en kod kan ta fram det igen. */
(() => {
  const NYCKEL = 'pm-arbetsblad', $ = id => document.getElementById(id), vy = $('vy'), { rent, html, medLosning } = Matte;
  const MAL = Mallar.filter(m => Innehall[m.id]), STANDARD = 6, STORST = 24;

  let data = { version: 1, mal: 'a8-ekv', fro: Kod.nyttFro(), antal: {}, text: 4, exempel: true, losningar: true, kol: 3, rad: 26 };
  try { const s = JSON.parse(Demo.minne.getItem(NYCKEL)); if (s?.version === 1) data = { ...data, ...s }; } catch { /* trasigt minne: börja om */ }
  if (!MAL.some(m => m.id === data.mal)) data.mal = MAL[0].id;
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(data)); } catch { saga('Det gick inte att spara i webbläsaren.'); } };
  let tid; const saga = t => { $('besked').textContent = t; clearTimeout(tid); tid = setTimeout(() => $('besked').textContent = '', 6000); };

  const mal = () => MAL.find(m => m.id === data.mal), antal = s => data.antal[s.id] ?? Innehall[data.mal].start?.[s.id] ?? STANDARD;
  /* Delmålen på bladet. Några mål har egna rutinuppgifter här, utan den text som startuppgifterna har. */
  const steg = () => { const { utan = [], ovning = {} } = Innehall[data.mal]; return mal().steg.filter(s => !utan.includes(s.id)).map(s => ({ ...s, ...ovning[s.id] })); };
  const kod = () => Kod.skriv({ typ: 'ark', fro: data.fro, steg: steg().map(s => [s.id, antal(s)]), text: data.text });

  /* ---------- Innehållet på bladet ---------- */
  const ny = (id, mallar, plats, undvik = []) => Motor.ny({ id, gor: '', mallar }, { undvik, fro: Kod.hash(`${data.fro}/ark/${id}/${plats}`) });
  function skapa() {
    const tagna = [], inne = Innehall[data.mal];
    const lagg = (u, till) => { if (u && !tagna.includes(Motor.nyckel(u))) { tagna.push(Motor.nyckel(u)); till.push(u); } };
    const delar = steg().filter(s => antal(s)).map(s => {
      const ex = inne.exempel[s.id], exempel = [], upp = []; if (ex) lagg(ny(s.id, [{ ...ex, l: `${ex.l}${(ex.k || ex.prov || '').split('\n').map(r => r && `\n¦¦${r}`).join('')}` }], 'exempel'), exempel);
      /* Uppgifter med längre text varieras: samma sorts berättelse kommer igen först när alla har varit med. */
      const tur = inne.brett?.includes(s.id) && s.mallar.map((m, i) => ({ m, o: Kod.hash(`${data.fro}/ordning/${s.id}/${i}`) })).sort((a, b) => a.o - b.o).map(x => x.m);
      for (let i = 0; i < antal(s); i++) lagg(ny(s.id, tur ? [tur[i % tur.length]] : s.mallar, i, tagna), upp);
      return { steg: s, exempel: exempel[0], upp };
    });
    /* Textproblemen tas i slumpad ordning. Samma sorts problem kommer igen först när alla har varit med. */
    const med = inne.text.map((m, i) => ({ m, i, o: Kod.hash(`${data.fro}/ordning/${i}`) })).filter(x => delar.some(d => d.steg.id === x.m.kraver)).sort((a, b) => a.o - b.o), text = [];
    if (med.length) for (let i = 0; i < data.text; i++) { const x = med[i % med.length]; lagg(ny('text' + x.i, [x.m], i, tagna), text); }
    return { delar, text };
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
    const { delar, text } = skapa(), k = kod(); let nr = 0;
    const lista = (upp, kol, rad) => `<div class="tal" style="--kol:${kol};--rad:${rad}mm">${upp.map(u => `<div><span>${++nr}.</span><span>${facit ? (data.losningar ? medLosning(u) : html(u.s)) : html(u.t) + Figur.html(u.fig)}</span></div>`).join('')}</div>`;
    return `<div class="blad ark"><div class="blad__topp"><h2>${rent(mal().namn)}${facit ? ': facit' : ''}</h2><span>${facit ? `Kod: ${k}` : 'Namn: ______________________'}</span></div>
      ${delar.map((d, i) => `<section class="del"><h3>${'ABCDEFG'[i]}. ${rent(d.steg.namn)}</h3>${!facit && data.exempel && d.exempel ? exempelHtml(d.exempel, Innehall[data.mal].exempel[d.steg.id]) : ''}
        ${facit ? '' : `<p class="gor">${rent(d.steg.gor)}</p>`}${lista(d.upp, facit ? 3 : Innehall[data.mal].brett?.includes(d.steg.id) ? 1 : data.kol, facit ? 9 : data.rad)}</section>`).join('')}
      ${text.length ? `<section class="del"><h3>${'ABCDEFGH'[delar.length]}. Textproblem</h3>${facit ? '' : `<p class="gor">${rent(Innehall[data.mal].gor)}</p>`}${lista(text, facit ? 2 : 1, facit ? 9 : Math.max(20, data.rad * (data.mal.endsWith('ekv') ? 1.6 : 1)))}</section>` : ''}
      ${delar.length ? '' : '<p>Välj minst en uppgift.</p>'}</div>`;
  }
  function rita() {
    const val = (id, v, alt) => `<select class="falt" id="${id}">${alt.map(([x, t]) => `<option value="${x}"${x === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    const kryss = (id, text) => `<label class="kryss"><input type="checkbox" id="${id}"${data[id] ? ' checked' : ''}> ${text}</label>`;
    const rad = (id, namn, v) => `<li><label for="${id}">${rent(namn)}</label><input class="falt" type="number" inputmode="numeric" min="0" max="${STORST}" value="${v}" id="${id}"></li>`;
    vy.innerHTML = `
      <div class="dagens"><label class="pt-etikett" for="mal">Mål</label><select class="falt" id="mal">${[...new Set(MAL.map(m => m.omrade))].map(o => `<optgroup label="${rent(o)}">${MAL.filter(m => m.omrade === o).map(m => `<option value="${m.id}"${m.id === data.mal ? ' selected' : ''}>Åk ${m.ak}: ${rent(m.namn)}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <p class="pt-etikett">Antal uppgifter. Skriv 0 för att hoppa över en del.</p>
      <ol class="trappa">${steg().map(s => rad(s.id, s.namn, antal(s))).join('')}${Innehall[data.mal].text.length ? rad('text', 'Textproblem', data.text) : ''}</ol>
      <div class="valrad"><label style="flex:0 1 150px"><span class="pt-etikett">Kolumner</span>${val('kol', data.kol, [[1, '1'], [2, '2'], [3, '3']])}</label>
        <label style="flex:0 1 190px"><span class="pt-etikett">Plats att räkna</span>${val('rad', data.rad, [[12, 'Ingen'], [26, 'Lite'], [42, 'Mycket']])}</label></div>
      <div class="under"><div class="pt-rad"><button class="pt-knapp" type="button" id="skriv">Skriv ut med facit</button><button class="pt-knapp pt-knapp--sekundar" type="button" id="nya">Nya tal</button></div>
        <div class="pt-rad">${kryss('exempel', 'Lösta exempel')}${kryss('losningar', 'Lösningar i facit')}</div></div>
      <div class="kodrad"><span>Kod <b class="kod" id="kod">${kod()}</b></span><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" id="lank">Kopiera länk</button>
        <form class="kodin" id="kodform"><input class="falt" id="kodfalt" aria-label="Skriv en kod" placeholder="Skriv en kod" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="pt-knapp pt-knapp--diskret pt-knapp--liten">Öppna</button></form></div>
      <div class="pt-kort bladyta" id="bladyta">${bladHtml(false)}</div>`;
  }
  /* Bara bladet och koden ritas om, så att fokus och klick i fälten inte tappas */
  const ritaBlad = () => { $('bladyta').innerHTML = bladHtml(false); $('kod').textContent = kod(); };

  /* ---------- Koder ---------- */
  function oppnaKod(text) {
    const l = Kod.las(text); if (!l) return saga('Koden stämmer inte. Kontrollera att alla tecken är med.');
    if (l.typ !== 'ark') { location.href = `../uppgifter/${location.search}#kod=${encodeURIComponent(text)}`; return; }
    const m = MAL.find(x => x.steg.some(s => s.id === l.steg[0][0])); if (!m) return saga('Bladet i koden finns inte längre.');
    Object.assign(data, { mal: m.id, fro: l.fro, text: l.text, antal: { ...data.antal, ...Object.fromEntries(l.steg) } }); spara(); rita(); saga('Bladet från koden.');
  }
  function franLank() { const k = location.hash.match(/^#kod=([^&]+)/); if (!k) return; history.replaceState(null, '', location.pathname + location.search); oppnaKod(decodeURIComponent(k[1])); }

  /* ---------- Knappar och fält ---------- */
  const GOR = {
    nya: () => { data.fro = Kod.nyttFro(); spara(); ritaBlad(); },
    skriv: async () => { $('papper').innerHTML = `<div class="sida">${bladHtml(false)}</div><div class="sida">${bladHtml(true)}</div>`; await document.fonts.ready; window.print(); },
    lank: async () => { try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#kod=${kod().replace(/ /g, '')}`); saga('Länken är kopierad. Den visar samma blad, med facit.'); } catch { saga('Webbläsaren lät inte sidan kopiera länken. Använd koden i stället.'); } }
  };
  vy.onclick = e => GOR[e.target.id]?.();
  vy.onsubmit = e => { e.preventDefault(); oppnaKod($('kodfalt').value); };
  vy.onchange = e => {
    const t = e.target; if (t.id === 'kodfalt') return;
    const tal = () => t.value = Math.min(STORST, Math.max(0, Math.round(+t.value) || 0));
    if (t.type === 'checkbox') data[t.id] = t.checked; else if (t.id === 'mal') data.mal = t.value; else if (t.id === 'kol' || t.id === 'rad') data[t.id] = +t.value;
    else if (t.id === 'text') data.text = +tal(); else data.antal[t.id] = +tal();
    spara(); if (t.id === 'mal') { rita(); $('mal').focus(); } else ritaBlad();
  };
  addEventListener('hashchange', franLank);
  spara(); rita(); franLank();
})();
