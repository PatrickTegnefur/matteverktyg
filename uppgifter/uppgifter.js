/* Sidan: väljer mål, visar uppgifterna och sparar. Talen slumpas i motor.js och bilden ritas i bild.js. */
(() => {
  const NYCKEL = 'pm-uppgifter', $ = id => document.getElementById(id), vy = $('vy');
  const STEG = new Map(Mallar.flatMap(m => m.steg.map(s => [s.id, { ...s, mal: m }])));
  const rent = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Bråk blir uppställda. I ett dubbelt bråk, ⟬⟦3|4⟧‖⟦2|5⟧⟭, är täljaren eller nämnaren själv ett bråk. */
  const brak = t => t.replace(/⟬([^‖⟭]*)‖([^⟭]*)⟭|⟦([^|⟧]*)\|([^⟧]*)⟧/g, (_, a, b, c, d) => `<span class="pt-brak"><span>${c ?? brak(a)}</span><span>${d ?? brak(b)}</span></span>`);
  const html = t => brak(rent(t).replace(/⟪([^⟫]*)⟫/g, '<sup>$1</sup>')).replace(/▢/g, '<span class="tomruta"></span>').replace(/\n/g, '<br>');
  const nyttId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const idag = () => new Date().toLocaleDateString('sv-SE');

  /* ---------- Det som sparas ---------- */
  const grund = () => ({
    version: 1, flik: 'start', egna: [],
    start: { rubriker: true, poster: [['Förra lektionen', 'a8-ekv-1'], ['Förra veckan', 'a8-mult-1'], ['Förra området', 't8-neg-1'], ['Förra året', 'a7-ekv-2']].map(([etikett, steg]) => ({ etikett, steg, flerval: false })) },
    exit: { rubriker: false, poster: [false, false, true].map(flerval => ({ etikett: '', steg: 'a8-ekv-1', flerval })) },
    blad: { mal: 'a8-ekv', antal: {}, kol: 2, rad: 22, text: 1, losningar: true, tal: [] },
    tidigare: []
  });
  let data = grund();
  try { const s = JSON.parse(Demo.minne.getItem(NYCKEL)); if (s?.version === 1) data = { ...data, ...s }; } catch { /* trasigt minne: börja om */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(data)); } catch { saga('Det gick inte att spara i webbläsaren.'); } };
  let tid; const saga = t => { $('besked').textContent = t; clearTimeout(tid); tid = setTimeout(() => $('besked').textContent = '', 6000); };

  /* ---------- Uppgifter ---------- */
  const egnaTill = malId => data.egna.filter(e => e.mal === malId);
  /* Uppgiften i en ruta bestäms av passets frö, rutans nummer och varianten k. Därför kan koden ta fram den igen. */
  const skapa = (pass, i, k) => { const p = pass.poster[i]; return Motor.ny(STEG.get(p.steg), { flerval: p.flerval, fro: Kod.hash(`${pass.fro}/${p.steg}/${i}/${k}`) }); };
  /* Ny uppgift i ruta i. Den blir inte som någon annan i passet eller som de i "aven". */
  function slumpa(pass, i, aven = []) {
    const post = pass.poster[i], undvik = [...pass.poster.filter(p => p.upp).map(p => Motor.nyckel(p.upp)), ...aven], forra = post.k ?? -1;
    post.visaSvar = false; post.visade = 0; post.k = undefined; pass.fro ??= Kod.nyttFro();
    if (post.steg.startsWith('egna:')) {
      const alla = egnaTill(post.steg.slice(5)), nya = alla.filter(e => !undvik.includes(Motor.nyckel(e))), val = nya.length ? nya : alla;
      if (val.length) { const e = val[Math.floor(Math.random() * val.length)]; post.upp = { gor: e.gor, t: e.t, s: e.s, l: '', fig: e.fig }; return; }
      post.steg = STEG.has(post.steg.slice(5) + '-1') ? post.steg.slice(5) + '-1' : 'a8-ekv-1';
    }
    if (!STEG.has(post.steg)) post.steg = 'a8-ekv-1';
    for (let n = 1; n <= Kod.OMSLAG; n++) { post.k = (forra + n) % Kod.OMSLAG; post.upp = skapa(pass, i, post.k); if (!undvik.includes(Motor.nyckel(post.upp))) break; }
  }
  const pass = () => data[data.flik], lista = () => pass().poster;
  /* Samma delmål med nya tal i alla rutor */
  function alla(pass) {
    const gamla = pass.poster.filter(p => p.upp).map(p => Motor.nyckel(p.upp));
    pass.fro = Kod.nyttFro(); pass.poster.forEach(p => { p.upp = p.k = undefined; }); pass.poster.forEach((_, i) => slumpa(pass, i, gamla));
  }
  const malAv = steg => steg.startsWith('egna:') ? steg.slice(5) : STEG.get(steg).mal.id;
  const hittaMal = id => Mallar.find(m => m.id === id), stegnamn = steg => STEG.get(steg)?.namn || 'Mina egna uppgifter';

  /* ---------- Välja mål: först årskurs och område, sedan mål och delmål ---------- */
  const prick = ak => `<span class="pt-prick" style="--farg:var(--ak${ak})"></span>`;
  const malknapp = (attr, m, rubrik) => `<button class="valknapp" type="button" ${attr}><span><small>${prick(m.ak)}Åk ${m.ak} · ${m.omrade}${rubrik === m.namn ? '' : ': ' + rent(m.namn)}</small><b>${rent(rubrik)}</b></span></button>`;
  /* valt är ett delmål, eller ett mål om baraMal är sant. klar får det nya valet. */
  function valj(valt, klar, baraMal) {
    const d = $('valjare'), nu = hittaMal(baraMal ? valt : malAv(valt)); let ak = nu.ak, omrade = nu.omrade;
    const pill = (typ, v, valdt, text) => `<button class="pt-pill" type="button" data-${typ}="${v}" aria-pressed="${v === valdt}">${text}</button>`;
    const delmal = (v, namn) => `<li><button class="delval" type="button" data-val="${v}"${v === valt ? ' aria-current="true"' : ''}>${rent(namn)}</button></li>`;
    function visa() {
      const omraden = [...new Set(Mallar.filter(m => m.ak === ak).map(m => m.omrade))]; if (!omraden.includes(omrade)) omrade = omraden[0];
      const mal = Mallar.filter(m => m.ak === ak && m.omrade === omrade);
      $('valform').innerHTML = `<div class="valtopp"><h2 id="valrubrik">${baraMal ? 'Välj mål' : 'Välj uppgiftstyp'}</h2><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" value="">Stäng</button></div>
        <div class="pt-pillar" role="group" aria-label="Årskurs">${['7', '8', '9'].map(a => pill('ak', a, ak, prick(a) + 'Åk ' + a)).join('')}</div>
        <div class="pt-pillar" role="group" aria-label="Område">${omraden.map(o => pill('omrade', o, omrade, o)).join('')}</div>
        ${baraMal ? `<ul class="delmal">${mal.map(m => delmal(m.id, m.namn)).join('')}</ul>`
          : mal.map(m => `<details name="mal"${m === nu || mal.length === 1 ? ' open' : ''}><summary>${rent(m.namn)}</summary><ul class="delmal">${m.steg.map(s => delmal(s.id, s.namn)).join('')}${egnaTill(m.id).length ? delmal('egna:' + m.id, 'Mina egna uppgifter') : ''}</ul></details>`).join('')}`;
    }
    $('valform').onclick = e => {
      const k = e.target.closest('button'); if (!k) return;
      if (k.dataset.ak) { ak = k.dataset.ak; visa(); $('valform').querySelector(`[data-ak="${ak}"]`).focus(); }
      else if (k.dataset.omrade) { omrade = k.dataset.omrade; visa(); $('valform').querySelector(`[data-omrade="${omrade}"]`).focus(); }
      else if (k.dataset.val) { d.close(); klar(k.dataset.val); }
    };
    visa(); d.showModal(); d.scrollTop = 0; $('valform').querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Koder, uppföljning och tidigare pass ---------- */
  const TYPNAMN = { start: 'Startuppgift', exit: 'Exit-ticket', blad: 'Mängdträning' };
  /* Egna och ändrade uppgifter finns bara här i webbläsaren och kan inte bli en kod */
  function kod(typ = data.flik) {
    const p = data[typ];
    if (typ === 'blad') return p.fro === undefined || !p.tal.length ? null : Kod.skriv({ typ, fro: p.fro, steg: bladmal().steg.map(s => [s.id, antal(s)]) });
    return p.poster.some(x => x.k === undefined || !STEG.has(x.steg)) ? null : Kod.skriv({ typ, fro: p.fro, poster: p.poster });
  }
  /* Sparar passet under Tidigare. Görs när det används: kopieras, visas på tavlan eller skrivs ut. */
  function minns(typ = data.flik) {
    const p = data[typ], delar = typ === 'blad' ? p.tal.map(d => d.steg) : p.poster.map(x => x.steg); if (!delar.length || typ !== 'blad' && p.poster.some(x => !x.upp)) return;
    const innehall = typ === 'blad' ? { mal: p.mal, fro: p.fro, tal: p.tal, antal: Object.fromEntries(bladmal().steg.map(s => [s.id, antal(s)])) } : { fro: p.fro, poster: p.poster.map(x => ({ ...x, visaSvar: false, visade: 0 })) };
    const nyckel = typ + (typ === 'blad' ? p.tal.flatMap(d => d.upp) : p.poster.map(x => x.upp)).map(Motor.nyckel).join('|');
    data.tidigare = [{ id: nyttId(), nyckel: Kod.hash(nyckel), typ, datum: idag(), kod: kod(typ), innehall: structuredClone(innehall) }, ...data.tidigare.filter(t => t.nyckel !== Kod.hash(nyckel))].slice(0, 40);
    spara();
  }
  /* Lägger in ett pass från en kod eller från Tidigare. Det som låg där sparas först. */
  function oppna(typ, innehall) { minns(typ); Object.assign(data[typ], structuredClone(innehall)); data.flik = typ; spara(); rita(); }
  function oppnaKod(text) {
    const l = Kod.las(text); if (!l) return false;
    if (l.typ === 'blad') {
      const mal = malAv(l.steg[0][0]); minns('blad'); data.flik = 'blad'; Object.assign(data.blad, { mal, fro: l.fro, antal: { ...data.blad.antal, ...Object.fromEntries(l.steg) } }); nyttBlad(true); rita();
    } else {
      const p = { fro: l.fro, poster: l.poster.map((x, i) => ({ etikett: data[l.typ].poster[i]?.etikett || '', ...x, visaSvar: false, visade: 0 })) };
      p.poster.forEach((x, i) => x.upp = skapa(p, i, x.k)); oppna(l.typ, p);
    }
    saga(`${TYPNAMN[l.typ]} från koden.`); return true;
  }
  function uppfoljning() {
    minns(); if (data.flik === 'blad') nyttBlad(); else { alla(pass()); spara(); }
    rita(); saga('Samma delmål med nya tal. Den förra ligger under Tidigare och koder.');
  }
  const kodrad = () => { const k = kod(); return `<div class="kodrad">${k ? `<span>Kod <b class="kod">${k}</b></span><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="lank">Kopiera länk</button>` : '<span class="pt-muted">Egna och ändrade uppgifter får ingen kod, men passet sparas under Tidigare när du använder det.</span>'}
    <button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="uppfoljning" id="uppfoljning">Gör en uppföljning</button><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="tidigare" id="tidigare">Tidigare och koder</button></div>`; };
  function tidigare() {
    const d = $('valjare'), f = $('valform'), datum = t => new Date(t + 'T12:00').toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' });
    const mal = t => [...new Set((t.typ === 'blad' ? [t.innehall.mal] : t.innehall.poster.map(p => malAv(p.steg))).map(id => hittaMal(id)?.namn))].filter(Boolean).join(', ');
    f.innerHTML = `<div class="valtopp"><h2 id="valrubrik">Tidigare och koder</h2><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" value="">Stäng</button></div>
      <label for="kodfalt" class="pt-etikett">Skriv en kod</label><div class="kodin"><input class="falt" id="kodfalt" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="kodfel"><button class="pt-knapp" type="button" data-kod>Öppna</button></div><p class="kodfel" id="kodfel" role="alert"></p>
      <ul class="tidigare">${data.tidigare.map(t => `<li><div><b>${TYPNAMN[t.typ]}, ${datum(t.datum)}</b><small>${rent(mal(t))}</small></div><div class="pt-rad"><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-oppna="${rent(t.id)}">Öppna</button><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-folj="${rent(t.id)}">Uppföljning</button></div></li>`).join('') || '<li><span class="pt-muted">Här hamnar det du kopierar, visar på tavlan eller skriver ut.</span></li>'}</ul>`;
    const las = () => { if (oppnaKod($('kodfalt').value)) d.close(); else $('kodfel').textContent = 'Koden stämmer inte. Kontrollera att alla tecken är med.'; };
    f.onclick = e => {
      const k = e.target.closest('button'), t = k && data.tidigare.find(x => x.id === (k.dataset.oppna || k.dataset.folj)); if (!k) return;
      if ('kod' in k.dataset) las(); else if (t) { d.close(); oppna(t.typ, t.innehall); if (k.dataset.folj) uppfoljning(); }
    };
    $('kodfalt').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); las(); } };
    d.showModal(); d.scrollTop = 0;
  }

  /* ---------- Startuppgift och exit-ticket ---------- */
  const STEGLANGD = .15, STORST = 1.75, MINST = .7;
  const storleksknappar = id => `<button class="rund" type="button" data-gor="mindre" id="mindre-${id}" aria-label="Mindre text">A−</button><button class="rund" type="button" data-gor="storre" id="storre-${id}" aria-label="Större text">A+</button>`;
  /* nr saknas när alla uppgifter ska ändras */
  function storlek(nr, andring) {
    (Number.isNaN(nr) ? lista() : [lista()[nr]]).forEach(p => p.storlek = Math.min(STORST, Math.max(MINST, +((p.storlek || 1) + andring).toFixed(2))));
    spara(); ritaBild();
  }
  function ritaPass() {
    const p = data[data.flik], exit = data.flik === 'exit';
    if (p.poster.some(x => !x.upp)) { alla(p); spara(); }
    vy.innerHTML = `
      ${exit ? `<div class="dagens"><span class="pt-etikett">Dagens mål</span>${malknapp('data-gor="dagens" id="dagens"', hittaMal(malAv(p.poster[0].steg)), stegnamn(p.poster[0].steg))}</div>` : ''}
      <div class="pt-kort bildkort"><canvas class="duk" id="duk" role="img"></canvas></div>
      <div class="snabb">
        <div class="snabb__grupp" role="group" aria-label="Slumpa om"><span>Slumpa om</span>${p.poster.map((_, i) => `<button class="rund" type="button" data-gor="byt" data-nr="${i}" id="om-${i}" aria-label="Slumpa om uppgift ${i + 1}">${i + 1}</button>`).join('')}<button class="rund" type="button" data-gor="nya" id="om-alla">Alla</button></div>
        <div class="snabb__grupp" role="group" aria-label="Textstorlek för alla uppgifter"><span>Text</span>${storleksknappar('alla')}</div>
        <div class="snabb__grupp" role="group" aria-label="Visa lösningen steg för steg"><span>Lösning</span>${p.poster.map((_, i) => `<button class="rund" type="button" data-gor="losning" data-nr="${i}" id="losning-${i}" aria-label="Nästa steg i lösningen till uppgift ${i + 1}">${i + 1}</button>`).join('')}</div>
      </div>
      <div class="under">
        <div class="pt-rad"><button class="pt-knapp" type="button" data-gor="kopiera">Kopiera bild</button>
          <button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="tavla">Visa på tavlan</button>
          <button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="svar">${p.poster.every(x => x.visaSvar) ? 'Dölj svar' : 'Visa svar'}</button></div>
        <div class="pt-rad">${exit ? '<button class="pt-knapp pt-knapp--diskret" type="button" data-gor="lappar">Skriv ut lappar</button>' : ''}
          <button class="pt-knapp pt-knapp--diskret" type="button" data-gor="sparabild">Spara bild</button>
          <button class="pt-knapp pt-knapp--diskret" type="button" data-gor="text">Kopiera som text</button>
          ${exit ? '' : `<label class="kryss"><input type="checkbox" id="rubriker"${p.rubriker ? ' checked' : ''}> Rubriker på bilden</label>`}</div>
      </div>
      ${kodrad()}
      <div class="poster">${p.poster.map((x, i) => `
        <section class="pt-kort post" data-nr="${i}" aria-label="Uppgift ${i + 1}">
          <div class="post__topp"><span class="nr">${i + 1}</span>
            ${exit ? `<b>${x.flerval ? 'Flerval som visar hur eleven tänker' : 'Räkneuppgift'}</b>` : `<input class="falt" data-falt="etikett" value="${rent(x.etikett)}" aria-label="Rubrik för uppgift ${i + 1}" maxlength="30">`}</div>
          ${malknapp(`data-gor="valj" id="valj-${i}" aria-label="Mål för uppgift ${i + 1}: ${rent(stegnamn(x.steg))}. Ändra"`, hittaMal(malAv(x.steg)), stegnamn(x.steg))}
          <p class="svar">${html(x.upp.t)}</p>
          <p class="svar"><b>Svar:</b> ${html(x.upp.s)}</p>
          ${x.upp.l ? `<details class="losning"><summary>Lösning</summary><p>${html(x.upp.l)}</p></details>` : ''}
          ${x.upp.alt ? `<ul class="tankar">${x.upp.alt.map((a, k) => a.ratt ? '' : `<li>${'ABCD'[k]}: ${rent(a.tanke)}</li>`).join('')}</ul>` : x.flerval ? '<p class="pt-muted svar">Här finns inga färdiga svarsalternativ, så eleven skriver sitt svar.</p>' : ''}
          <div class="pt-rad"><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-gor="byt" id="byt-${i}">Slumpa ny</button>
            <button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="andra">Ändra</button>
            <button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="en">Kopiera bara den här</button>
            <span class="snabb__grupp" role="group" aria-label="Textstorlek för uppgift ${i + 1}">${storleksknappar(i)}</span>
            <label class="kryss"><input type="checkbox" data-falt="flerval"${x.flerval ? ' checked' : ''}> Flerval</label></div>
        </section>`).join('')}</div>`;
    ritaBild();
  }
  const somText = (p, i) => `${i + 1}. ${p.upp.gor} ${Motor.tillText(p.upp.t)}${p.upp.fig ? ' (Figuren finns på bilden.)' : ''}` + (p.upp.alt ? '\n' + p.upp.alt.map((a, k) => `   ${'ABCD'[k]}) ${Motor.tillText(a.t)}`).join('\n') : '');
  function ritaBild() {
    const p = data[data.flik];
    [$('duk'), $('tavla').open && $('tavelduk')].filter(Boolean).forEach(d => {
      Bild.rita(d, p.poster, p);
      d.setAttribute('aria-label', p.poster.map((x, i) => somText(x, i) + (x.visade ? ` Lösning: ${Motor.tillText(x.upp.l.split('\n').slice(0, x.visade).join(', '))}` : '') + (x.visaSvar ? ` Svar: ${Motor.tillText(x.upp.s)}` : '')).join('. '));
    });
    $('tavelsteg').innerHTML = p.poster.map((_, i) => `<button class="rund" type="button" data-tavla="losning" data-ruta="${i}" aria-label="Nästa steg i lösningen till uppgift ${i + 1}">${i + 1}</button>`).join('');
    const alltVisat = p.poster.every(x => x.visaSvar);
    document.querySelectorAll('[data-gor="svar"], [data-tavla="svar"]').forEach(b => b.textContent = alltVisat ? 'Dölj svar' : 'Visa svar');
  }
  const vaxlaSvar = () => { const pa = !lista().every(p => p.visaSvar); lista().forEach(p => { p.visaSvar = pa; if (!pa) p.visade = 0; }); spara(); ritaBild(); };
  /* Varje tryck visar nästa rad i lösningen, sedan svaret. Därefter döljs allt igen. */
  function losning(i) {
    const p = lista()[i], rader = p.upp.l ? p.upp.l.split('\n').length : 0;
    if (p.visaSvar) { p.visaSvar = false; p.visade = 0; } else if ((p.visade || 0) < rader) p.visade = (p.visade || 0) + 1; else p.visaSvar = true;
    spara(); ritaBild();
  }
  /* Tryck på en ruta i bilden visar bara det svaret */
  function tryck(e) {
    const r = e.currentTarget.getBoundingClientRect(), i = Bild.traff(lista().length, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    if (i >= 0) { const p = lista()[i]; p.visaSvar = !p.visaSvar; if (!p.visaSvar) p.visade = 0; spara(); ritaBild(); }
  }

  /* ---------- Bilden till bildspelet ---------- */
  const blob = nr => new Promise((ja, nej) => {
    const d = document.createElement('canvas'), p = data[data.flik];
    Bild.rita(d, nr === undefined ? p.poster : [p.poster[nr]], p, nr === undefined ? 0 : nr + 1); d.toBlob(b => b ? ja(b) : nej(), 'image/png');
  });
  function hamta(b, namn) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = namn; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  const bildnamn = nr => `${data.flik === 'exit' ? 'exit-ticket' : 'startuppgift'}-${idag()}${nr === undefined ? '' : '-' + (nr + 1)}.png`;
  async function kopiera(nr) {
    minns();
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob(nr) })]); saga('Bilden är kopierad. Klistra in den i bildspelet med Ctrl + V.'); }
    catch { hamta(await blob(nr), bildnamn(nr)); saga('Webbläsaren lät inte sidan kopiera, så bilden sparades bland dina hämtade filer.'); }
  }

  /* ---------- Tavlan ---------- */
  function tavla() { minns(); $('tavla').showModal(); $('tavla').requestFullscreen?.().catch(() => {}); ritaBild(); }
  $('tavla').addEventListener('close', () => { if (document.fullscreenElement) document.exitFullscreen(); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && $('tavla').open) $('tavla').close(); });
  $('tavelduk').onclick = tryck;
  $('tavla').onclick = e => { const v = e.target.dataset.tavla; if (v === 'svar') vaxlaSvar(); if (v === 'losning') { const i = e.target.dataset.ruta; losning(+i); $('tavelsteg').children[i].focus(); } if (v === 'stang') $('tavla').close(); };

  /* ---------- Ändra eller skriva en egen uppgift ---------- */
  function redigera({ rubrik, upp, mal, sparaval, klar }) {
    $('rutform').innerHTML = `<h2 id="rutrubrik">${rubrik}</h2>
      ${sparaval ? '' : `<div id="r-mal"></div>`}
      <label><span class="pt-etikett">Instruktion</span><input class="falt" id="r-gor" value="${rent(upp.gor)}"></label>
      <label><span class="pt-etikett">Uppgift</span><textarea class="falt" id="r-t" required>${rent(Motor.tillText(upp.t))}</textarea></label>
      <label><span class="pt-etikett">Svar</span><input class="falt" id="r-s" value="${rent(Motor.tillText(upp.s))}"></label>
      <p class="pt-muted" style="margin:0">Skriv divisioner med snedstreck så blir de uppställda bråk: 3/4, (x + 3)/4 eller (3/4)/(2/5).</p>
      ${upp.fig ? '<p class="pt-muted" style="margin:0">Figuren följer med, men dess mått går inte att ändra här.</p>' : ''}
      ${sparaval ? '<label class="kryss"><input type="checkbox" id="r-egen"> Spara bland mina egna</label>' : ''}
      <div class="pt-rad"><button class="pt-knapp" value="ok">Klar</button><button class="pt-knapp pt-knapp--diskret" value="" formnovalidate>Avbryt</button></div>`;
    const visaMal = () => { if (sparaval) return; $('r-mal').innerHTML = malknapp('', hittaMal(mal), hittaMal(mal).namn); $('r-mal').firstChild.onclick = () => valj(mal, v => { mal = v; visaMal(); $('r-mal').firstChild.focus(); }, true); };
    const d = $('ruta'); visaMal(); d.returnValue = ''; d.showModal();
    d.onclose = () => {
      if (d.returnValue !== 'ok') return;
      const tal = t => Motor.franText(t.trim().replace(/(^|[\s(=])-(?=[\dA-Za-z(])/g, '$1−').replace(/ - /g, ' − ').replace(/ \* /g, ' · '));
      klar({ gor: $('r-gor').value.trim(), t: tal($('r-t').value), s: tal($('r-s').value), l: '' }, mal, $('r-egen')?.checked);
    };
  }
  /* ---------- Mängdträning ---------- */
  const antal = s => data.blad.antal[s.id] ?? (s.figur ? 4 : 5), bladmal = () => Mallar.find(m => m.id === data.blad.mal) || Mallar[0];
  /* sammaTal: behåll fröet, till exempel när bara antalet ändras */
  function nyttBlad(sammaTal) {
    const b = data.blad, tagna = []; if (!sammaTal || b.fro === undefined) b.fro = Kod.nyttFro();
    b.tal = bladmal().steg.map(s => ({
      steg: s.id, upp: Array.from({ length: antal(s) }, (_, i) => { const u = Motor.ny(s, { undvik: tagna, fro: Kod.hash(`${b.fro}/${s.id}/${i}`) }); return u && !tagna.includes(Motor.nyckel(u)) ? (tagna.push(Motor.nyckel(u)), u) : null; }).filter(Boolean)
    })).filter(x => x.upp.length);
    spara();
  }
  /* Lösningen med svaret i fetstil sist, utan att svaret skrivs två gånger */
  function medLosning(u) {
    const svar = `<b>${html(u.s)}</b>`; if (!u.l) return svar;
    if (u.l === u.s) return svar;
    if (u.l.endsWith('\n' + u.s) || u.l.endsWith(' = ' + u.s)) return html(u.l.slice(0, -u.s.length)) + svar;
    return html(u.l) + '<br>' + svar;
  }
  function bladHtml(facit) {
    const b = data.blad, m = bladmal(), grupper = [], visaL = facit && b.losningar !== false, k = facit && kod('blad'); let nr = 0;
    /* Ny rubrik bara när instruktionen byts. I facit har varje steg sin rubrik. */
    b.tal.forEach(d => d.upp.forEach(u => {
      const rubrik = facit ? STEG.get(d.steg)?.namn : u.gor;
      if (grupper.at(-1)?.rubrik !== rubrik) grupper.push({ rubrik, upp: [] });
      grupper.at(-1).upp.push(u);
    }));
    return `<div class="blad" style="--text:${facit ? 1 : +b.text || 1}"><div class="blad__topp"><h2>${rent(m.namn)}${facit ? ': facit' : ''}</h2>${facit ? (k ? `<span>Kod: ${k}</span>` : '') : '<span>Namn: ______________________</span>'}</div>
      ${grupper.map(g => `<h3>${rent(g.rubrik)}</h3><div class="tal" style="--kol:${facit ? (visaL ? 2 : 3) : b.kol};--rad:${facit ? '9mm' : b.rad + 'mm'}">${g.upp.map(u => `<div><span>${++nr}.</span><span>${facit ? (visaL ? medLosning(u) : html(u.s)) : html(u.t) + Figur.html(u.fig)}</span></div>`).join('')}</div>`).join('')}</div>`;
  }
  function ritaBlad() {
    const b = data.blad, m = bladmal(); if (!b.tal.length || malAv(b.tal[0].steg) !== m.id) nyttBlad();
    const val = (n, v, alt) => `<select class="falt" id="${n}">${alt.map(([x, t]) => `<option value="${x}"${+x === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    const saknas = m.steg.some(s => (antal(s)) > (b.tal.find(x => x.steg === s.id)?.upp.length || 0));
    vy.innerHTML = `<div class="dagens"><span class="pt-etikett">Mål</span>${malknapp('data-gor="bladmal" id="b-mal"', m, m.namn)}</div><div class="valrad">
        <label style="flex:0 1 150px"><span class="pt-etikett">Kolumner</span>${val('b-kol', b.kol, [[1, '1'], [2, '2'], [3, '3']])}</label>
        <label style="flex:0 1 190px"><span class="pt-etikett">Plats att räkna</span>${val('b-rad', b.rad, [[10, 'Ingen'], [22, 'Lite'], [38, 'Mycket']])}</label>
        <label style="flex:0 1 150px"><span class="pt-etikett">Text</span>${val('b-text', b.text || 1, [[.88, 'Liten'], [1, 'Normal'], [1.2, 'Stor'], [1.45, 'Extra stor']])}</label></div>
      <p class="pt-etikett">Antal uppgifter per steg, från lättast till svårast</p>
      <ol class="trappa">${m.steg.map(s => `<li><span>${rent(s.namn)}</span><input class="falt" type="number" min="0" max="30" value="${antal(s)}" data-antal="${s.id}" aria-label="Antal: ${rent(s.namn)}"></li>`).join('')}</ol>
      ${saknas ? '<p class="pt-muted">Något steg har färre olika uppgifter än du bad om, så bladet blev lite kortare.</p>' : ''}
      <div class="under"><div class="pt-rad"><button class="pt-knapp" type="button" data-gor="skrivblad">Skriv ut med facit</button><button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="nyttblad">Nya tal</button><label class="kryss"><input type="checkbox" id="b-losningar"${b.losningar !== false ? ' checked' : ''}> Lösningar i facit</label></div></div>
      ${kodrad()}
      <div class="pt-kort bladyta">${bladHtml(false)}</div>`;
  }

  /* ---------- Utskrift ---------- */
  async function skrivUt(innehall) { $('papper').innerHTML = innehall; await document.fonts.ready; window.print(); }
  function lappar() {
    minns(); const k = kod();
    const p = lista(), lapp = `<div class="lapp"><p class="lapp__namn">Namn: _______________________</p>${p.map((x, i) => `<div><p><b>${i + 1}.</b> ${html(x.upp.gor)} ${html(x.upp.t)}</p>${Figur.html(x.upp.fig)}${x.upp.alt ? `<ol>${x.upp.alt.map(a => `<li>${html(a.t)}</li>`).join('')}</ol>` : ''}</div>`).join('')}</div>`;
    const facit = `<div class="blad"><div class="blad__topp"><h2>Exit-ticket: facit</h2>${k ? `<span>Kod: ${k}</span>` : ''}</div><ol class="facitlista">${p.map(x => `<li>${html(x.upp.t)}<br><b>Svar: ${x.upp.alt ? 'ABCD'[x.upp.alt.findIndex(a => a.ratt)] + ', ' : ''}${html(x.upp.s)}</b>${x.upp.alt ? `<ul>${x.upp.alt.map((a, k) => a.ratt ? '' : `<li>${'ABCD'[k]}: ${rent(a.tanke)}</li>`).join('')}</ul>` : ''}${x.upp.l ? `<p>${html(x.upp.l)}</p>` : ''}</li>`).join('')}</ol></div>`;
    const tva = p.filter(x => x.upp.fig).length > 1;   // med flera figurer får det plats två lappar på ett A4, annars fyra
    skrivUt(`<div class="sida lappar${tva ? ' lappar--tva' : ''}">${lapp.repeat(tva ? 2 : 4)}</div><div class="sida">${facit}</div>`);
  }

  /* ---------- Mina egna ---------- */
  function ritaEgna() {
    vy.innerHTML = `<p>Uppgifter som du har skrivit själv eller sparat. De dyker upp som ”Mina egna uppgifter” under sitt mål när du väljer uppgift.</p>
      <div class="pt-rad"><button class="pt-knapp" type="button" data-gor="nyegen">Skriv en uppgift</button>
        <button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="sparafil"${data.egna.length ? '' : ' disabled'}>Spara som fil</button>
        <button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="oppnafil">Läs in från fil</button></div>
      <div class="egna">${data.egna.map(e => `<section class="pt-kort egen" data-id="${rent(e.id)}"><div><span class="pt-badge ak${rent(Mallar.find(m => m.id === e.mal)?.ak)}">${rent(Mallar.find(m => m.id === e.mal)?.namn)}</span><p>${html(e.gor)} ${html(e.t)}</p>${Figur.html(e.fig)}<p class="pt-muted">Svar: ${html(e.s)}</p></div>
        <div class="pt-rad"><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="andraegen">Ändra</button><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-gor="tabort">Ta bort</button></div></section>`).join('') || '<p class="pt-muted">Du har inga egna uppgifter än.</p>'}</div>`;
  }
  $('fil').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const o = JSON.parse(await f.text()); if (o.typ !== 'matteverktyg-uppgifter' || !Array.isArray(o.egna)) throw 0;
      const nya = o.egna.filter(x => typeof x.t === 'string' && Mallar.some(m => m.id === x.mal) && !data.egna.some(y => y.mal === x.mal && Motor.nyckel(y) === Motor.nyckel(x)));
      data.egna.push(...nya.map(x => ({ id: nyttId(), mal: x.mal, gor: String(x.gor ?? ''), t: x.t, s: String(x.s ?? ''), fig: x.fig && typeof x.fig === 'object' ? x.fig : undefined }))); spara(); rita(); saga(`${nya.length} nya uppgifter lästes in.`);
    } catch { saga('Filen gick inte att läsa. Välj en fil som är sparad här.'); }
  };

  /* ---------- Knappar och fält ---------- */
  const GOR = {
    kopiera: () => kopiera(), sparabild: async () => { minns(); hamta(await blob(), bildnamn()); }, tavla, svar: vaxlaSvar, lappar,
    nya: () => { alla(pass()); spara(); rita(); }, losning, uppfoljning, tidigare,
    lank: async () => { minns(); try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#kod=${kod().replace(/ /g, '')}`); saga('Länken är kopierad. Den visar samma uppgifter, med svar.'); } catch { saga('Webbläsaren lät inte sidan kopiera länken. Använd koden i stället.'); } },
    text: async () => { try { await navigator.clipboard.writeText(lista().map(somText).join('\n\n')); saga('Uppgifterna är kopierade som text.'); } catch { saga('Webbläsaren lät inte sidan kopiera texten.'); } },
    storre: i => storlek(i, STEGLANGD), mindre: i => storlek(i, -STEGLANGD),
    valj: i => { const p = lista()[i]; valj(p.steg, v => { p.steg = v; p.k = undefined; slumpa(pass(), i); spara(); rita(); }); },
    dagens: () => valj(lista()[0].steg, v => { lista().forEach(p => p.steg = v); alla(pass()); spara(); rita(); }),
    bladmal: () => valj(bladmal().id, v => { data.blad.mal = v; nyttBlad(); rita(); }, true),
    byt: i => { slumpa(pass(), i); spara(); rita(); }, en: i => kopiera(i),
    andra: i => { const p = lista()[i]; redigera({ rubrik: 'Ändra uppgiften', upp: p.upp, mal: malAv(p.steg), sparaval: true, klar: (u, mal, egen) => { p.upp = { ...u, fig: p.upp.fig }; p.k = undefined; p.visaSvar = false; p.visade = 0; if (egen) data.egna.push({ id: nyttId(), mal, gor: u.gor, t: u.t, s: u.s, fig: p.upp.fig }); spara(); ritaPass(); } }); },
    nyttblad: () => { nyttBlad(); ritaBlad(); }, skrivblad: () => { minns(); skrivUt(`<div class="sida">${bladHtml(false)}</div><div class="sida">${bladHtml(true)}</div>`); },
    nyegen: () => redigera({ rubrik: 'Skriv en uppgift', upp: { gor: 'Beräkna.', t: '', s: '' }, mal: 'a8-ekv', klar: (u, mal) => { data.egna.unshift({ id: nyttId(), mal, gor: u.gor, t: u.t, s: u.s }); spara(); ritaEgna(); } }),
    andraegen: (_, id) => { const e = data.egna.find(x => x.id === id); redigera({ rubrik: 'Ändra uppgiften', upp: e, mal: e.mal, klar: (u, mal) => { Object.assign(e, { mal, gor: u.gor, t: u.t, s: u.s }); spara(); ritaEgna(); } }); },
    tabort: (_, id) => { data.egna = data.egna.filter(x => x.id !== id); spara(); ritaEgna(); },
    sparafil: () => hamta(new Blob([JSON.stringify({ typ: 'matteverktyg-uppgifter', version: 1, egna: data.egna }, null, 2)], { type: 'application/json' }), `mina-uppgifter-${idag()}.json`),
    oppnafil: () => $('fil').click()
  };
  vy.onclick = e => {
    if (e.target.id === 'duk') return tryck({ currentTarget: e.target, clientX: e.clientX, clientY: e.clientY });
    const k = e.target.closest('[data-gor]'); if (k) GOR[k.dataset.gor](+k.closest('[data-nr]')?.dataset.nr, k.closest('[data-id]')?.dataset.id);
  };
  vy.onchange = e => {
    const t = e.target, p = data[data.flik]; const nr = t.closest('[data-nr]')?.dataset.nr;
    if (t.id === 'rubriker') p.rubriker = t.checked;
    else if (t.id === 'b-text') data.blad.text = +t.value;
    else if (t.id === 'b-losningar') data.blad.losningar = t.checked;
    else if (t.id === 'b-kol') data.blad.kol = +t.value;
    else if (t.id === 'b-rad') data.blad.rad = +t.value;
    else if (t.dataset.antal) { data.blad.antal[t.dataset.antal] = Math.min(30, Math.max(0, Math.round(+t.value) || 0)); nyttBlad(true); }
    else if (nr !== undefined) {
      const x = p.poster[nr], f = t.dataset.falt; x[f] = f === 'flerval' ? t.checked : t.value;
      if (f === 'etikett') { spara(); return ritaBild(); }
      slumpa(p, +nr);
    } else return;
    spara(); rita();
  };
  $('flikar').onclick = e => { const f = e.target.dataset.flik; if (f) { data.flik = f; spara(); rita(); } };
  function rita() {
    /* Fokus stannar på samma fält när vyn ritas om */
    const a = document.activeElement, vag = a && vy.contains(a) ? [a.closest('[data-nr]')?.dataset.nr, a.id, a.dataset.falt, a.dataset.antal] : null;
    document.querySelectorAll('#flikar [data-flik]').forEach(b => b.setAttribute('aria-pressed', b.dataset.flik === data.flik));
    ({ start: ritaPass, exit: ritaPass, blad: ritaBlad, egna: ritaEgna })[data.flik]();
    if (vag) (vag[1] ? $(vag[1]) : vag[3] ? vy.querySelector(`[data-antal="${vag[3]}"]`) : vag[2] && vy.querySelector(`[data-nr="${vag[0]}"] [data-falt="${vag[2]}"]`))?.focus();
  }
  /* En länk med #kod=... öppnar passet direkt */
  function franLank() { const k = location.hash.match(/^#kod=([^&]+)/); if (!k) return; history.replaceState(null, '', location.pathname + location.search); if (!oppnaKod(k[1])) saga('Koden i länken stämmer inte.'); }
  addEventListener('hashchange', franLank);
  rita(); franLank(); Bild.redo().then(() => { if ($('duk')) ritaBild(); });   // typsnittet kan komma efter första ritningen
})();
