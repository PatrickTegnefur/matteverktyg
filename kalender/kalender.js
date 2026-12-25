/* Ritar grovplaneringen och sparar den i webbläsaren. Var målen hamnar räknas ut i flode.js. */
(() => {
  const NYCKEL = 'pm-kalender', MINNE = Demo.minne;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const nyttId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const idag = () => new Date().toLocaleDateString('sv-SE');
  const DAGAR = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag'];
  /* Det detaljerade innehållet hör till målet, inte till datumet. Därför följer det med när lektionen flyttas. */
  const DELAR = [['start', 'Plocka fram i början'], ['genomgang', 'Genomgång'], ['arbete', 'Eleverna arbetar med'], ['material', 'Material och länkar']];
  let flik = 'kalender', visaGrund = false, vecka = null, visa = '', tidigare = false, ak = null, fore = null;
  const TIDSVY = 'pm-kalender-tidslinje';
  let tidslinje = MINNE.getItem(TIDSVY) === 'ja';
  let skrivUt = null;                          // { fran, till } medan en PDF eller utskrift görs

  /* ---------- Läsa och spara ---------- */
  function las() { try { return granska(JSON.parse(MINNE.getItem(NYCKEL))); } catch { return null; } }
  const spara = () => MINNE.setItem(NYCKEL, JSON.stringify(data));

  /* En fil kan vara gammal eller ändrad för hand. Bara det som har rätt form släpps in. */
  function granska(d) {
    if (!['matteverktyg-kalender', 'matteverktyg-grund'].includes(d?.typ) || ![d.klasser, d.brott, d.omraden].every(Array.isArray)) return null;
    const t = (v, max = 200) => String(v ?? '').slice(0, max), hel = (v, a, b, annars) => Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, Math.round(+v))) : annars;
    const arDatum = v => /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(new Date(v)), arId = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v), arAk = v => ['7', '8', '9'].includes(v) ? v : '7';
    const par = (o, ok, gor) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([n]) => ok(n.split('|'))).map(([n, v]) => [n, gor(v)]));
    if (!arDatum(d.fran) || !arDatum(d.till) || d.till < d.fran || Flode.plus(d.fran, 400) < d.till) return null;
    const lektion = ([k, datum, s, ...mer]) => arId(k) && arDatum(datum) && arId(s) && !mer.length;
    const ren = { typ: d.typ, version: 1, exempel: !!d.exempel, fran: d.fran, till: d.till,
      klasser: d.klasser.filter(k => arId(k?.id)).map(k => ({ id: k.id, namn: t(k.namn, 12) || 'Klass', ak: arAk(k.ak), halvRaknas: !!k.halvRaknas,
        schema: (Array.isArray(k.schema) ? k.schema : []).filter(s => arId(s?.id)).map(s => ({ id: s.id, dag: hel(s.dag, 1, 5, 1), tid: /^\d\d:\d\d$/.test(s.tid) ? s.tid : '08:00', typ: ['hel', 'h1', 'h2'].includes(s.typ) ? s.typ : 'hel', vecka: ['udda', 'jamn'].includes(s.vecka) ? s.vecka : '' })) })),
      brott: d.brott.filter(b => arId(b?.id) && arDatum(b.fran) && arDatum(b.till)).map(b => ({ id: b.id, fran: b.fran, till: b.till < b.fran ? b.fran : b.till, namn: t(b.namn, 40) || 'Skolfritt', galler: arId(b.galler) ? b.galler : '' })),
      installda: par(d.installda, lektion, v => t(v, 60)), noter: par(d.noter, lektion, v => t(v, 400)),
      omraden: d.omraden.filter(o => arId(o?.id)).map(o => ({ id: o.id, ak: arAk(o.ak), kod: t(o.kod, 5) || 'NY', namn: t(o.namn, 60) || 'Område',
        poster: (Array.isArray(o.poster) ? o.poster : []).filter(p => arId(p?.id) && ['mal', 'buffert', 'prov'].includes(p.typ)).map(p => ({ id: p.id, typ: p.typ, nr: t(p.nr, 6), text: t(p.text), antal: hel(p.antal, 0, 20, 1) })) })),
      lektplan: Object.fromEntries(Object.entries(d.lektplan && typeof d.lektplan === 'object' ? d.lektplan : {}).filter(([n]) => /^[\w-]{1,60}\|(\d{1,2}|h)$/.test(n)).map(([n, v]) => [n, Object.fromEntries(DELAR.filter(([f]) => v?.[f]).map(([f]) => [f, t(v[f], 2000)]))])),
      mina: (Array.isArray(d.mina) ? d.mina : []).filter(arId), skapad: arDatum(d.skapad) ? d.skapad : '', andrad: t(d.andrad, 60), grund: d.grund?.typ === 'matteverktyg-grund' ? granska(d.grund) : null,
      avvik: par(d.avvik, ([k, p, ...mer]) => arId(k) && arId(p) && !mer.length, v => ({ ...(Number.isFinite(v?.antal) ? { antal: hel(v.antal, 0, 20, 1) } : {}), ...(v?.fore ? { fore: hel(v.fore, 0, 20, 0) } : {}), ...(arDatum(v?.datum) ? { datum: v.datum } : {}) })) };
    return d.typ === 'matteverktyg-grund' ? grundAv(ren, ren.skapad) : ren;
  }

  /* Den gemensamma grunden: läsår, lov, klasser, arbetsområden och provdatum. Inget av det som är lärarens eget. */
  const grundAv = (d, skapad) => ({ typ: 'matteverktyg-grund', version: 1, skapad, fran: d.fran, till: d.till, klasser: d.klasser, brott: d.brott, omraden: d.omraden, installda: {},
    avvik: Object.fromEntries(Object.entries(d.avvik).filter(([, a]) => a.datum).map(([n, a]) => [n, { datum: a.datum }])) });

  const sparat = MINNE.getItem(NYCKEL);
  let data = las();
  if (!data) { if (sparat) MINNE.setItem(NYCKEL + '-trasig', sparat); data = Start.data(); spara(); }

  const stampla = () => data.andrad = new Date().toISOString() + ' ' + nyttId();

  /* Alla ändringar går genom den här: läs det senaste, ändra, spara. Går att ångra. */
  function gor(andring, text) {
    data = las() || data; fore = JSON.stringify(data); andring(); data.exempel = false;
    stampla(); spara(); Filkopia.synka(); $('besked').textContent = text; $('angra').hidden = false; rita();
  }
  const sag = text => { $('besked').textContent = text; $('angra').hidden = true; };
  $('angra').onclick = () => { data = JSON.parse(fore); stampla(); spara(); Filkopia.synka(); sag('Ångrat.'); rita(); };
  window.addEventListener('storage', e => { if (e.storageArea === MINNE && e.key === NYCKEL) { data = las() || data; sag('Planeringen ändrades i en annan flik.'); rita(); } });

  /* ---------- Hjälp ---------- */
  const klass = id => data.klasser.find(k => k.id === id), omrade = id => data.omraden.find(o => o.id === id);
  const kort = v => new Date(v + 'T12:00:00').toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' });
  const lang = v => new Date(v + 'T12:00:00').toLocaleDateString('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' });
  const val = (lista, valt) => lista.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(valt) ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const lekt = n => n === 1 ? '1 lektion' : `${n} lektioner`;
  const etik = (t, inne) => `<label><span class="pt-etikett">${t}</span>${inne}</label>`;
  const AK = [['7', 'Åk 7'], ['8', 'Åk 8'], ['9', 'Åk 9']];
  const raknaAlla = (d = data) => d.klasser.map(k => Flode.lagg(d, k));
  const mina = () => { const m = data.klasser.filter(k => data.mina.includes(k.id)); return m.length ? m : data.klasser; };      // ingen markerad = alla
  const planNyckel = l => !l.inne?.post || l.inne.post.id.startsWith('fore-') ? '' : `${l.inne.post.id}|${l.inne.foljer ? 'h' : l.inne.del || 1}`;
  const lektplan = l => data.lektplan[planNyckel(l)];
  const lankar = s => esc(s).replace(/https:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`).replace(/\n/g, '<br>');
  function avvik(klassId, postId, nytt) {      // spara det som är eget för en klass, och ta bort det som är som vanligt
    const n = `${klassId}|${postId}`, a = { ...data.avvik[n], ...nytt }; Object.keys(a).forEach(f => { if (a[f] === undefined || a[f] === '' || (f === 'fore' && !a[f])) delete a[f]; });
    if (Object.keys(a).length) data.avvik[n] = a; else delete data.avvik[n];
  }
  function problem(alla) {                     // det som inte går ihop, i klartext
    return alla.flatMap(r => [...r.summa].flatMap(([id, s]) => {
      const o = omrade(id), ut = [], m = s.saknas.filter(e => e.typ === 'mal');
      if (m.length) ut.push(`${r.klass.namn}: ${[...new Set(m.map(Flode.kod))].join(' och ')} får inte plats${o.poster.some(p => p.typ === 'prov' && data.avvik[`${r.klass.id}|${p.id}`]?.datum) ? ' före provet' : ''} (${lekt(m.length)}).`);
      if (s.fel) ut.push(`${r.klass.namn}, ${o.namn}: ${s.fel}`); return ut;
    }));
  }

  /* ---------- Kalendern ---------- */
  function ritaKalender() {
    const mitt = mina(), alla = raknaAlla().filter(r => mitt.includes(r.klass)), nu = idag(), dennaV = Flode.mandag(nu), per = new Map();
    if (visa && !mitt.some(k => k.id === visa)) visa = '';
    alla.filter(r => !visa || r.klass.id === visa).forEach(r => r.lekt.forEach(l => { per.has(l.datum) ? per.get(l.datum).push([r, l]) : per.set(l.datum, [[r, l]]); }));
    const start = Flode.mandag(data.fran), harTidigare = start < dennaV && dennaV <= data.till, fas = Flode.fas(data, alla, nu < data.fran ? data.fran : nu), fel = problem(alla);
    let rutor = '<div class="huv v">v.</div>' + DAGAR.map(d => `<div class="huv">${d.slice(0, 3)}</div>`).join('');
    for (let v = skrivUt ? skrivUt.fran : harTidigare && !tidigare ? dennaV : start; v <= (skrivUt?.till || data.till); v = Flode.plus(v, 7)) {
      rutor += `<div class="v">${Flode.vecka(v)}</div>`;
      for (let i = 0; i < 5; i++) {
        const dag = Flode.plus(v, i), b = Flode.brottDag(data, dag, visa ? klass(visa) : null), helt = b && (!b.galler || visa);
        if (dag < data.fran || dag > data.till) { rutor += '<div class="dag fri"></div>'; continue; }
        const lista = (per.get(dag) || []).sort((x, y) => x[1].tid.localeCompare(y[1].tid)).filter(([, l]) => !(l.bort && !l.egen));
        rutor += `<div class="dag ${helt ? 'fri' : ''} ${dag === nu ? 'idag' : ''}"><button class="datum" type="button" data-dag="${dag}" aria-label="${lang(dag)}, lägg in lov eller studiedag">${kort(dag)}</button>${data.brott.filter(x => x.fran <= dag && dag <= x.till && (!visa || Flode.brottDag({ brott: [x] }, dag, klass(visa)))).map(x => `<span class="brott">${esc(x.namn)}${x.galler && !visa ? ` (${esc(gallerNamn(x.galler))})` : ''}</span>`).join('')}${lista.map(([r, l]) => lektion(r, l)).join('')}</div>`;
      }
    }
    return `${data.exempel ? '<div class="pt-ruta pt-ruta--tips pt-ej-utskrift" style="margin-bottom:16px"><div class="pt-ruta__rubrik">Exempel</div>Klassernas tider är påhittade. Börja med att skriva in dina egna under Schema och lov.</div>' : ''}
      <div class="rad"><div class="pt-pillar" role="group" aria-label="Visa klass"><button class="pt-pill" type="button" data-visa="" aria-pressed="${!visa}">${mitt.length < data.klasser.length ? 'Mina' : 'Alla'}</button>${mitt.map(k => `<button class="pt-pill" type="button" data-visa="${esc(k.id)}" aria-pressed="${visa === k.id}" style="--farg:var(--ak${k.ak})"><span class="pt-prick"></span>${esc(k.namn)}</button>`).join('')}</div>
      ${harTidigare ? `<button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" id="tidigare">${tidigare ? 'Dölj' : 'Visa'} tidigare veckor</button>` : ''}<button class="pt-knapp pt-knapp--sekundar pt-knapp--liten sist" type="button" data-pdf>Spara som PDF</button></div>${pdfRubrik(visa ? klass(visa).namn : mitt.map(k => k.namn).join(', '))}
      ${nu >= data.fran ? `<p class="fas pt-ej-utskrift">${mitt.map(k => { const f = fas.get(k.id); return `<span><b>${esc(k.namn)}</b>${esc(f.nu || 'inte börjat')}${f.ensam ? '' : f.efter ? `, ${lekt(f.efter)} efter` : ', längst fram'}</span>`; }).join('')}</p>` : ''}
      ${fel.map(f => `<p class="varning">${esc(f)}</p>`).join('')}<div class="kal">${rutor}</div>`;
  }
  const pdfRubrik = vad => skrivUt ? `<h1 class="pdfrubrik">${esc(vad)}, v. ${Flode.vecka(skrivUt.fran)}${skrivUt.till > skrivUt.fran ? ` till ${Flode.vecka(skrivUt.till)}` : ''}</h1>` : '';
  const gallerNamn = g => g.startsWith('ak') && AK.some(([a]) => g === 'ak' + a) ? 'Åk ' + g.slice(2) : klass(g)?.namn || 'borttagen klass';
  function lektion(r, l) {
    const e = l.inne, namn = r.klass.namn, halv = l.typ === 'hel' ? '' : l.typ === 'h1' ? 'gr 1' : 'gr 2', k = Flode.kod(e);
    const typ = l.bort ? 'bort' : e.foljer ? 'halv' : e.typ, text = l.bort ? `${namn} utgår` : k ? `${namn}-${k}` : namn;
    return `<button class="lek ${typ} ak${r.klass.ak}" type="button" data-lekt="${esc(l.nyckel)}" title="${esc(l.bort || e.post?.text || '')}"><span class="${data.noter[l.nyckel] || lektplan(l) ? 'not' : ''}">${esc(text)}</span><small>${halv || l.tid}</small></button>`;
  }

  /* ---------- Klasserna sida vid sida, som en grovplanering ---------- */
  const tema = e => e.typ === 'mal' ? `${e.omr.namn} ${e.post.nr}` : e.typ === 'prov' ? e.post.text || `Prov ${e.omr.namn}` : `${e.omr.namn} buffert`;
  function ritaKlasser() {
    if (!data.grund) visaGrund = false;
    const d = visaGrund ? data.grund : data, alla = raknaAlla(d), dennaV = Flode.mandag(idag()); let rader = '';
    for (let v = skrivUt?.fran || Flode.mandag(d.fran); v <= (skrivUt?.till || d.till); v = Flode.plus(v, 7)) {
      const fre = Flode.plus(v, 4), b = d.brott.filter(x => x.fran <= fre && x.till >= v && !x.galler), fas = Flode.fas(d, alla, fre);
      rader += `<tr class="${v === dennaV ? 'nu' : ''}"><th scope="row">v. ${Flode.vecka(v)}<br><small class="pt-muted">${kort(v)}</small></th>${alla.map(r => {
        const teman = new Map(), iV = r.lekt.filter(l => l.datum >= v && l.datum <= fre); iV.filter(l => l.inne && !l.inne.foljer && l.inne.typ !== 'tom').forEach(l => teman.set(tema(l.inne), l.inne.typ));
        const bort = iV.filter(l => l.bort && l.typ === 'hel').length, efter = fas.get(r.klass.id);
        return `<td class="kodrad">${[...teman].map(([k, t]) => t === 'prov' ? `<b class="p">${esc(k)}</b>` : esc(k)).join('<br>')}${bort ? `<br><small class="pt-muted">${bort} utgår</small>` : ''}${teman.size && !efter.ensam && efter.efter >= 2 ? `<br><small class="varning">${lekt(efter.efter)} efter</small>` : ''}</td>`;
      }).join('')}<td class="pt-muted">${esc([...new Set(b.map(x => x.namn))].join(', '))}</td></tr>`;
    }
    return `<div class="rad">${data.grund ? `<div class="pt-pillar" role="group" aria-label="Välj planering"><button class="pt-pill" type="button" data-grund="" aria-pressed="${!visaGrund}">Min planering</button><button class="pt-pill" type="button" data-grund="1" aria-pressed="${visaGrund}">Gemensam grund</button></div>` : ''}<div class="pt-pillar" role="group" aria-label="Välj vy"><button class="pt-pill" type="button" data-tidsvy="" aria-pressed="${!tidslinje}">Lista</button><button class="pt-pill" type="button" data-tidsvy="ja" aria-pressed="${tidslinje}">Tidslinje</button></div><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten sist" type="button" data-pdf>Spara som PDF</button></div>${pdfRubrik(visaGrund ? 'Gemensam grovplanering' : 'Grovplanering')}
      <section class="pt-kort"><h2>${visaGrund ? 'Gemensam grund' : tidslinje ? 'Alla klasser på en tidslinje' : 'Alla klasser vecka för vecka'}</h2><p class="pt-muted">${visaGrund ? `Från ${kort(data.grund.skapad).replace('.', '')}. Det du ändrar i din planering syns inte här.` : tidslinje ? 'Ett block per arbetsområde, med målens nummer under.' : 'En klass som ligger två lektioner eller mer efter den som har kommit längst i årskursen markeras.'}</p>${d.klasser.length ? tidslinje ? ritaTidslinje(d, alla) : `<div class="rulla"><table class="tabell grov"><thead><tr><th scope="col">Vecka</th>${d.klasser.map(k => `<th scope="col"><span class="pt-badge ak${k.ak}">${esc(k.namn)}</span></th>`).join('')}<th scope="col">Lov och annat</th></tr></thead><tbody>${rader}</tbody></table></div>` : '<p>Lägg till klasser under Schema och lov.</p>'}</section>`;
  }

  /* Samma planering som en tidslinje: en rad per klass, ett block per arbetsområde och en ruta per mål.
     Allt placeras i procent av tidslinjens skoldagar, fem per vecka. */
  function ritaTidslinje(d, alla) {
    const veckor = veckorMellan(skrivUt?.fran || d.fran, skrivUt?.till || d.till), dagar = veckor.length * 5, slut = Flode.plus(veckor.at(-1), 4), dennaV = Flode.mandag(idag());
    const dag = datum => veckor.indexOf(Flode.mandag(datum)) * 5 + Math.min(Flode.veckodag(datum), 6) - 1;      // lördag och söndag hamnar i slutet av veckan
    const plats = (a, b) => `left:${a / dagar * 100}%;width:${(b - a) / dagar * 100}%`;
    const period = (a, b) => a === b ? kort(a) : `${kort(a)} till ${kort(b)}`;
    const lov = lista => lista.filter(b => b.fran <= slut && b.till >= veckor[0]).map(b => ({ b, a: b.fran < veckor[0] ? 0 : dag(b.fran), z: b.till > slut ? dagar : Math.min(dag(b.till) + 1, dagar) })).filter(x => x.z > x.a);
    const manader = []; veckor.forEach(v => { const m = Flode.plus(v, 3).slice(0, 7), sist = manader.at(-1); if (sist?.m === m) sist.antal++; else manader.push({ m, antal: 1 }); });

    const rad = r => {
      const lekt = r.lekt.filter(l => l.datum >= veckor[0] && l.datum <= slut && l.inne && l.inne.typ !== 'tom' && !l.inne.foljer), block = [];
      lekt.forEach(l => {
        let b = block.at(-1); if (b?.omr !== l.inne.omr) block.push(b = { omr: l.inne.omr, delar: [] });
        const sist = b.delar.at(-1); if (sist?.inne.post === l.inne.post) sist.till = l.datum; else b.delar.push({ inne: l.inne, fran: l.datum, till: l.datum });
      });
      return block.map(b => {
        const a = dag(b.delar[0].fran), z = dag(b.delar.at(-1).till) + 1, inom = (x, y) => `left:${(x - a) / (z - a) * 100}%;width:${(y - x) / (z - a) * 100}%`;
        return `<div class="tblock" style="${plats(a, z)}"><b>${esc(b.omr.namn)}</b>${b.delar.map((x, i) => {
          const e = x.inne, x1 = dag(x.fran), x2 = b.delar[i + 1] ? Math.max(dag(b.delar[i + 1].fran), x1 + 1) : z;
          const text = `${r.klass.namn}, ${period(x.fran, x.till)}: ${tema(e)}${e.typ === 'mal' && e.post.text ? `, ${e.post.text}` : ''}`;
          return `<button class="tdel ${e.typ === 'ledig' ? 'buffert' : e.typ}${x2 - x1 < 2 ? ' smal' : ''}" type="button" style="${inom(x1, x2)}" data-tid="${esc(text)}" title="${esc(text)}" aria-label="${esc(text)}">${e.typ === 'mal' ? esc(e.post.nr) : ''}</button>${e.typ === 'prov' ? `<span class="tprov" style="right:${(z - x2) / (z - a) * 100}%">Prov</span>` : ''}`;
        }).join('')}</div>`;
      }).join('');
    };
    const gemensamma = lov(d.brott.filter(b => !b.galler)).sort((x, y) => x.a - y.a), nu = veckor.indexOf(dennaV);
    return `<div class="rulla"><div class="tid" style="--veckor:${veckor.length}">
      <div class="trad thuvud"><span></span><div>${manader.map(x => `<span style="flex:${x.antal}">${new Date(x.m + '-15T12:00:00').toLocaleDateString('sv-SE', { month: x.antal > 1 ? 'long' : 'short' })}</span>`).join('')}</div></div>
      <div class="trad tveckor"><span>v.</span><div>${veckor.map(v => `<span class="${v === dennaV && !skrivUt ? 'nu' : ''}">${Flode.vecka(v)}</span>`).join('')}</div></div>
      ${gemensamma.length ? `<div class="trad tlov"><span>Lov</span><div>${gemensamma.map((x, i) => { const t = `${x.b.namn}, ${period(x.b.fran, x.b.till)}`; const rum = (gemensamma[i + 1]?.a ?? dagar) - x.a;
        return `<button class="${rum >= 10 ? 'fritt' : ''}" type="button" style="${plats(x.a, x.z)}" data-tid="${esc(t)}" title="${esc(t)}" aria-label="${esc(t)}">${x.z - x.a >= 5 ? esc(x.b.namn) : ''}</button>`; }).join('')}</div></div>` : ''}
      ${alla.map(r => `<div class="trad ak${r.klass.ak}"><b>${esc(r.klass.namn)}</b><div>${lov(d.brott.filter(b => !b.galler || b.galler === r.klass.id || b.galler === 'ak' + r.klass.ak)).map(x => `<i class="tbrott" style="${plats(x.a, x.z)}"></i>`).join('')}${nu >= 0 && !skrivUt ? `<i class="tnu" style="${plats(nu * 5, nu * 5 + 5)}"></i>` : ''}${rad(r)}</div></div>`).join('')}
    </div></div><p class="tforklaring"><span class="tdel mal">1</span> mål <span class="tdel buffert"></span> buffert <span class="tdel prov"></span> prov <span class="tdel tbrott"></span> lov och annat</p><p class="pt-ej-utskrift" id="tidinfo" role="status">Klicka på en ruta för att se målet och datumen.</p>`;
  }

  const veckorMellan = (a, b) => { const ut = []; for (let v = Flode.mandag(a); v <= b; v = Flode.plus(v, 7)) ut.push(v); return ut; };

  /* ---------- Min vecka: lektionerna i detalj ---------- */
  function ritaVecka() {
    const forsta = Flode.mandag(data.fran), sista = Flode.mandag(data.till), denna = Flode.mandag(idag());
    vecka ??= denna; vecka = vecka < forsta ? forsta : vecka > sista ? sista : vecka;
    const alla = mina().map(k => Flode.lagg(data, k)), dagar = v => [0, 1, 2, 3, 4].map(i => Flode.plus(v, i));
    return `<div class="rad"><button class="pt-ikonknapp" type="button" data-vsteg="-7" aria-label="Föregående vecka" ${vecka > forsta ? '' : 'disabled'}>◀</button><h2 class="vrub">Vecka ${Flode.vecka(vecka)}</h2><button class="pt-ikonknapp" type="button" data-vsteg="7" aria-label="Nästa vecka" ${vecka < sista ? '' : 'disabled'}>▶</button><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten sist" type="button" data-pdf>Spara som PDF</button></div>${pdfRubrik('Lektionsplanering')}
      <div class="pt-stapel">${(skrivUt ? veckorMellan(skrivUt.fran, skrivUt.till) : [vecka]).flatMap(dagar).map(dag => {
        const l = alla.flatMap(r => r.lekt.filter(x => x.datum === dag).map(x => [r, x])).sort((a, b) => a[1].tid.localeCompare(b[1].tid)); if (!l.length) return '';
        return `<section class="pt-kort dagkort"><h3>${lang(dag)}${skrivUt ? `, v. ${Flode.vecka(dag)}` : ''}</h3>${l.map(([r, x]) => {
          const p = lektplan(x), e = x.inne, k = Flode.kod(e);
          return `<div class="detalj"><div class="detaljhuvud"><span>${x.tid}</span><b>${esc(r.klass.namn)}${x.typ === 'hel' ? '' : ` grupp ${x.typ[1]}`}</b><span>${x.bort ? `Utgår: ${esc(x.bort)}` : k ? esc(`${tema(e)}${e.post?.text && e.typ === 'mal' ? ': ' + e.post.text : ''}`) : 'Inget utlagt'}</span><button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-lekt="${esc(x.nyckel)}" aria-label="Planera ${esc(r.klass.namn)} ${x.tid}">${p ? 'Ändra' : 'Planera'}</button></div>
            ${!x.bort && p ? `<dl>${DELAR.filter(([f]) => p[f]).map(([f, n]) => `<dt>${n}</dt><dd>${lankar(p[f])}</dd>`).join('')}</dl>` : ''}${data.noter[x.nyckel] ? `<p class="tillf">${lankar(data.noter[x.nyckel])}</p>` : ''}</div>`;
        }).join('')}</section>`;
      }).join('') || '<section class="pt-kort"><p>Inga lektioner den här veckan.</p></section>'}</div>`;
  }

  /* ---------- Arbetsområden ---------- */
  function ritaOmraden() {
    ak ??= data.klasser[0]?.ak || '8';
    const alla = raknaAlla().filter(r => r.klass.ak === ak), lista = data.omraden.filter(o => o.ak === ak);
    return `<div class="rad"><div class="pt-pillar" role="group" aria-label="Årskurs">${AK.map(([a, t]) => `<button class="pt-pill" type="button" data-ak="${a}" aria-pressed="${a === ak}" style="--farg:var(--ak${a})"><span class="pt-prick"></span>${t}</button>`).join('')}</div><button class="pt-knapp" type="button" id="nyttomr">Nytt område</button></div>
      <div class="pt-stapel">${lista.map((o, i) => omradeskort(o, i, lista.length, alla)).join('') || '<section class="pt-kort"><p>Inga arbetsområden i den här årskursen än.</p></section>'}</div>`;
  }
  function omradeskort(o, i, antal, alla) {
    const prov = o.poster.filter(p => p.typ === 'prov');
    const rad = (p, n) => {
      const knappar = `<span><button class="ikon" type="button" data-flytta="-1" aria-label="Flytta upp" ${n ? '' : 'disabled'}>▲</button><button class="ikon" type="button" data-flytta="1" aria-label="Flytta ned" ${n < o.poster.length - 1 ? '' : 'disabled'}>▼</button><button class="ikon" type="button" data-bortpost aria-label="Ta bort raden">✕</button></span>`;
      const antalFalt = `<input class="falt" type="number" min="0" max="20" inputmode="numeric" data-post="antal" value="${p.antal}" aria-label="Antal lektioner">`;
      if (p.typ === 'buffert') return `<li class="b" data-id="${esc(p.id)}"><span class="rubr">${esc(o.kod)}-BUF</span><span>Buffert eller repetition</span>${antalFalt}${knappar}</li>`;
      return `<li class="${p.typ === 'prov' ? 'p' : ''}" data-id="${esc(p.id)}"><input class="falt" data-post="nr" value="${esc(p.nr)}" maxlength="6" aria-label="Nummer eller kod"><input class="falt" data-post="text" value="${esc(p.text)}" maxlength="200" placeholder="${p.typ === 'prov' ? 'Prov' : 'Mål'}" aria-label="Beskrivning">${p.typ === 'prov' ? '<span class="rubr">1 lektion</span>' : antalFalt}${knappar}</li>`;
    };
    return `<section class="pt-kort" data-omr="${esc(o.id)}"><div class="falten">${etik('Område', `<input class="falt" data-omrf="namn" value="${esc(o.namn)}" maxlength="60">`)}${etik('Kod', `<input class="falt" data-omrf="kod" value="${esc(o.kod)}" maxlength="5">`)}
      <span class="pt-rad" style="align-self:end"><button class="ikon" type="button" data-omrflytt="-1" aria-label="Lägg området tidigare" ${i ? '' : 'disabled'}>▲</button><button class="ikon" type="button" data-omrflytt="1" aria-label="Lägg området senare" ${i < antal - 1 ? '' : 'disabled'}>▼</button></span></div>
      <ol class="poster"><li class="rubr"><span>Nummer</span><span>Innehåll</span><span>Lektioner</span><span></span></li>${o.poster.map(rad).join('')}</ol>
      <div class="pt-rad"><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-nypost="mal">Lägg till mål</button><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-nypost="buffert">Lägg till buffert</button><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-nypost="prov">Lägg till prov</button></div>
      ${alla.length ? `<h3 style="margin-top:24px">Går det ihop?</h3><div class="rulla"><table class="tabell"><thead><tr><th scope="col">Klass</th>${prov.map(p => `<th scope="col">${esc(p.text || p.nr || 'Prov')}</th>`).join('')}<th class="tal" scope="col">Lektioner</th><th class="tal" scope="col">Utgår</th><th class="tal" scope="col">Målen</th><th class="tal" scope="col">Buffert</th><th class="tal" scope="col">Lediga</th></tr></thead><tbody>${alla.map(r => {
        const s = r.summa.get(o.id), kort = s.saknas.filter(e => e.typ === 'mal').length, satt = s.kvar !== null;
        return `<tr><th scope="row"><b>${esc(r.klass.namn)}</b></th>${prov.map(p => `<td><input class="falt" type="date" data-prov="${esc(p.id)}" data-k="${esc(r.klass.id)}" min="${data.fran}" max="${data.till}" value="${esc(data.avvik[`${r.klass.id}|${p.id}`]?.datum || '')}" aria-label="Datum för ${esc(p.text || p.nr)}, ${esc(r.klass.namn)}"></td>`).join('')}<td class="tal">${satt ? s.platser : '–'}</td><td class="tal">${satt ? s.bortfall : '–'}</td><td class="tal">${s.mal}</td><td class="tal">${s.buffert}${s.buffert < s.buffertPlan ? ` av ${s.buffertPlan}` : ''}</td><td class="tal">${kort ? `<span class="varning">${lekt(kort)} för lite</span>` : satt ? s.kvar : '–'}</td></tr>${s.fel ? `<tr><td colspan="${6 + prov.length}" class="varning">${esc(r.klass.namn)}: ${esc(s.fel)}</td></tr>` : ''}`;
      }).join('')}</tbody></table></div><p class="pt-muted">Lektioner är de som finns kvar före provet, när lov och inställda lektioner är borträknade. Sätt ett provdatum för att räkna.</p>` : ''}
      <button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-bortomr>Ta bort området</button></section>`;
  }

  /* ---------- Schema och lov ---------- */
  function ritaSchema() {
    const galler = [['', 'Alla klasser'], ...AK.map(([a, t]) => ['ak' + a, t]), ...data.klasser.map(k => [k.id, k.namn])];
    return `<div class="pt-stapel"><section class="pt-kort"><h2>Läsåret</h2><div class="falten">${etik('Första dagen', `<input class="falt" type="date" data-ar="fran" value="${data.fran}">`)}${etik('Sista dagen', `<input class="falt" type="date" data-ar="till" value="${data.till}">`)}</div>
      <h3>Lov, studiedagar och annat som bryter schemat</h3>${data.brott.length ? '' : '<p class="pt-muted">Inget inlagt än. Du kan också klicka på ett datum i kalendern.</p>'}${[...data.brott].sort((a, b) => a.fran.localeCompare(b.fran)).map(b => `<div class="brottrad" data-brott="${esc(b.id)}"><input class="falt" data-b="namn" value="${esc(b.namn)}" maxlength="40" aria-label="Namn"><input class="falt" type="date" data-b="fran" value="${b.fran}" aria-label="Från"><input class="falt" type="date" data-b="till" value="${b.till}" aria-label="Till och med"><select class="falt" data-b="galler" aria-label="Gäller">${val(galler, b.galler)}</select><button class="ikon" type="button" data-bortbrott aria-label="Ta bort ${esc(b.namn)}">✕</button></div>`).join('')}
      <button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" id="nyttbrott" style="margin-top:8px">Lägg till</button></section>
      ${data.klasser.map(k => `<section class="pt-kort" data-klass="${esc(k.id)}"><div class="falten">${etik('Klass', `<input class="falt" data-kf="namn" value="${esc(k.namn)}" maxlength="12">`)}${etik('Årskurs', `<select class="falt" data-kf="ak">${val(AK, k.ak)}</select>`)}<label class="kryss" style="align-self:end"><input type="checkbox" data-min ${data.mina.includes(k.id) ? 'checked' : ''}> Min klass</label></div>
        <h3>Lektioner i veckan</h3><ul class="tider">${[...k.schema].sort((a, b) => a.dag - b.dag || a.tid.localeCompare(b.tid)).map(s => `<li data-tid="${esc(s.id)}"><select class="falt" data-s="dag" aria-label="Dag">${val(DAGAR.map((d, i) => [i + 1, d]), s.dag)}</select><input class="falt" type="time" data-s="tid" value="${s.tid}" aria-label="Tid"><select class="falt" data-s="typ" aria-label="Typ">${val([['hel', 'Helklass'], ['h1', 'Halvklass, grupp 1'], ['h2', 'Halvklass, grupp 2']], s.typ)}</select><select class="falt" data-s="vecka" aria-label="Veckor">${val([['', 'Varje vecka'], ['udda', 'Udda veckor'], ['jamn', 'Jämna veckor']], s.vecka)}</select><button class="ikon" type="button" data-borttid aria-label="Ta bort lektionen">✕</button></li>`).join('')}</ul>
        <button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-nytid>Lägg till lektion</button>
        ${k.schema.some(s => s.typ !== 'hel') ? `<label class="kryss"><input type="checkbox" data-kf="halvRaknas" ${k.halvRaknas ? 'checked' : ''}> Räkna halvklasserna som en egen lektion i planeringen</label><p class="pt-muted">Annars följer de målet från senaste helklasslektionen.</p>` : ''}
        <button class="pt-knapp pt-knapp--diskret pt-knapp--liten" type="button" data-bortklass style="margin-top:16px">Ta bort klassen</button></section>`).join('')}
      <button class="pt-knapp" type="button" id="nyklass">Lägg till klass</button>
      <section class="pt-kort"><h2>Gemensam grund</h2><p>Grunden är det ni har gemensamt: läsår, lov, klasser, arbetsområden och provdatum. Var och en läser in den och anpassar sedan sin egen planering. Det påverkar inte grunden.</p>
        <p class="pt-muted">${data.grund ? `Du har en grund från ${kort(data.grund.skapad).replace('.', '')}.` : 'Du har ingen gemensam grund än.'}</p><div class="pt-rad"><button class="pt-knapp pt-knapp--sekundar" type="button" id="delagrund">Dela min planering som grund</button><button class="pt-knapp pt-knapp--sekundar" type="button" data-oppna>Läs in en grund</button>${data.grund ? '<button class="pt-knapp pt-knapp--diskret" type="button" id="utga">Börja om från grunden</button>' : ''}</div></section>
      <section class="pt-kort"><h2>Säkerhetskopia</h2><p>Kopian innehåller allt, även dina lektionsplaneringar. Planeringen behöver inga elevnamn, så skriv inte in några.</p>
        ${Filkopia.stod ? `<h3>Spara automatiskt</h3>${Filkopia.lage() === 'ingen' ? `<p>Välj en plats i skolans OneDrive, så uppdateras filen varje gång du ändrar något. Då kan du också fortsätta på en annan dator.</p><div class="pt-rad"><button class="pt-knapp" type="button" data-fil="skapa">Skapa en fil</button><button class="pt-knapp pt-knapp--sekundar" type="button" data-fil="oppna">Använd en fil som redan finns</button></div>` : `<p>${Filkopia.lage() === 'igang' ? 'Sparas automatiskt till' : 'Kopplad till'} <b>${esc(Filkopia.namn())}</b>.</p><button class="pt-knapp pt-knapp--diskret" type="button" data-fil="sluta">Sluta spara automatiskt</button>`}<h3 style="margin-top:24px">Spara själv</h3>` : ''}
        <div class="pt-rad"><button class="pt-knapp pt-knapp--sekundar" type="button" id="sparafil">Spara till fil</button><button class="pt-knapp pt-knapp--sekundar" type="button" data-oppna>Läs in från fil</button></div>${Filkopia.stod ? '' : '<p class="pt-muted" style="margin-top:12px">I Edge och Chrome på dator kan filen även sparas automatiskt.</p>'}</section></div>`;
  }

  function rita() {
    const F = '#vy input,#vy select,#vy button', fokus = [...document.querySelectorAll(F)].indexOf(document.activeElement), rull = [...document.querySelectorAll('.rulla')].map(x => x.scrollLeft);
    document.querySelectorAll('[data-flik]').forEach(b => b.setAttribute('aria-pressed', b.dataset.flik === flik));
    $('vy').innerHTML = { kalender: ritaKalender, vecka: ritaVecka, klasser: ritaKlasser, omraden: ritaOmraden, schema: ritaSchema }[flik]();
    document.querySelectorAll('.rulla').forEach((x, i) => x.scrollLeft = rull[i] || 0);
    ritaKopia();
    const nuV = document.querySelector('.tveckor .nu'); if (nuV) nuV.closest('.rulla').scrollLeft = nuV.offsetLeft - nuV.offsetWidth;
    if (fokus >= 0) document.querySelectorAll(F)[fokus]?.focus({ preventScroll: true });
  }

  /* ---------- Rutorna ---------- */
  function ruta(html, vidSvar) {
    const r = $('ruta'); $('rutform').innerHTML = html; r.returnValue = ''; r.onclose = () => { if (r.returnValue) vidSvar(r.returnValue); }; r.showModal();
  }
  function visaLektion(nyckel) {
    const [klassId, datum] = nyckel.split('|'), k = klass(klassId), l = Flode.lagg(data, k).lekt.find(x => x.nyckel === nyckel); if (!l) return;
    const e = l.inne, kod = Flode.kod(e), post = e?.post, pn = l.bort ? '' : planNyckel(l), plan = data.lektplan[pn] || {}, fler = pn && mina().length > 1, a = data.avvik[`${klassId}|${post?.id}`] || {}, egen = !l.bort && !e.foljer, mal = egen && e.typ === 'mal', prov = egen && e.typ === 'prov';
    const om = l.bort ? `Utgår: ${esc(l.bort)}` : e.foljer ? `Halvklass. Samma mål som i helklass: ${esc(kod)} ${esc(post.text)}` : e.typ === 'ledig' ? 'Ledig lektion före provet. Vill du ha den tidigare klickar du på ett mål och lägger buffert före det.' : e.typ === 'tom' ? 'Inget är utlagt här.' : e.typ === 'buffert' ? 'Buffert eller repetition.' : `${esc(post.text)}${e.av > 1 ? `, lektion ${e.del} av ${e.av}` : ''}`;
    ruta(`<h2 id="rutrubrik">${esc(k.namn)}${kod ? '-' + esc(kod) : ''}</h2><p class="pt-muted">${lang(datum)} ${l.tid}</p><p>${om}</p>
      ${prov ? etik('Provets datum', `<input class="falt" id="r-datum" type="date" min="${data.fran}" max="${data.till}" value="${esc(a.datum || '')}">`) : ''}
      ${pn ? `<h3>${e.foljer ? 'Halvklassens innehåll' : 'Lektionens innehåll'}</h3><p class="pt-muted">Följer med ${esc(kod)} om lektionen flyttas${fler ? ' och är samma för alla dina klasser i årskursen' : ''}.</p>${DELAR.map(([f, n]) => etik(n, `<textarea class="falt" id="p-${f}" rows="2" maxlength="2000">${esc(plan[f])}</textarea>`)).join('')}` : ''}
      ${etik(`Bara för ${esc(k.namn)} den här dagen`, `<input class="falt" id="r-not" maxlength="400" value="${esc(data.noter[nyckel])}">`)}
      ${mal ? `<h3>Plats i planeringen</h3><div class="falten">` + etik(`Lektioner på ${esc(kod)} i ${esc(k.namn)}`, `<input class="falt" id="r-antal" type="number" min="0" max="20" inputmode="numeric" value="${a.antal ?? post.antal}">`) + etik(`Extra buffert före ${esc(kod)} i ${esc(k.namn)}`, `<input class="falt" id="r-fore" type="number" min="0" max="20" inputmode="numeric" value="${a.fore || 0}">`) + '</div>' : ''}
      <div class="pt-knapprad"><button class="pt-knapp" value="spara">Spara</button><button class="pt-knapp pt-knapp--sekundar" value="byt">${l.bort ? 'Lektionen blir av' : 'Ställ in lektionen'}</button><button class="pt-knapp pt-knapp--diskret" value="">Avbryt</button></div>`, svar => {
      const not = $('r-not').value.trim(), sparaNot = () => { if (not) data.noter[nyckel] = not; else delete data.noter[nyckel]; if (pn) { const ny = Object.fromEntries(DELAR.map(([f]) => [f, $('p-' + f).value.trim()]).filter(([, v]) => v)); if (Object.keys(ny).length) data.lektplan[pn] = ny; else delete data.lektplan[pn]; } };
      if (svar === 'byt') {
        const pa = l.bort; gor(() => { sparaNot(); if (pa) delete data.installda[nyckel]; else data.installda[nyckel] = ''; }, '');
        const s = Flode.lagg(data, k), fel = problem([s]);
        $('besked').textContent = pa ? 'Lektionen är tillbaka och planeringen är omräknad.' : prov ? 'Provdagen är inställd. Välj ett nytt datum under Arbetsområden.' : `Lektionen är inställd. ${fel.length ? fel.join(' ') : 'Resten är framflyttat och allt får plats.'}`; return;
      }
      const tal = (id, annars) => { const v = $(id)?.value; return v === '' || v === undefined || +v < 0 || +v > 20 ? annars : Math.round(+v); };
      const antal = mal ? tal('r-antal', post.antal) : 0, fore = mal ? tal('r-fore', 0) : 0, nyttDatum = prov ? $('r-datum').value : '';
      gor(() => { sparaNot(); if (mal) avvik(klassId, post.id, { antal: antal === post.antal ? undefined : antal, fore }); if (prov) avvik(klassId, post.id, { datum: nyttDatum }); }, 'Sparat och omräknat.');
    });
  }
  function visaDag(datum) {
    const galler = [['', 'Alla klasser'], ...AK.map(([a, t]) => ['ak' + a, t]), ...data.klasser.map(k => [k.id, k.namn])];
    ruta(`<h2 id="rutrubrik">Schemabrytande dag</h2>${etik('Vad händer?', '<input class="falt" id="r-namn" maxlength="40" value="Studiedag">')}${etik('Från', `<input class="falt" id="r-fran" type="date" value="${datum}">`)}${etik('Till och med', `<input class="falt" id="r-till" type="date" value="${datum}">`)}${etik('Gäller', `<select class="falt" id="r-galler">${val(galler, '')}</select>`)}
      <div class="pt-knapprad"><button class="pt-knapp" value="spara">Lägg in</button><button class="pt-knapp pt-knapp--diskret" value="">Avbryt</button></div>`, () => {
      const fran = $('r-fran').value || datum, till = $('r-till').value || fran, namn = $('r-namn').value.trim() || 'Skolfritt', g = $('r-galler').value;
      gor(() => data.brott.push({ id: nyttId(), namn, fran, till: till < fran ? fran : till, galler: g }), `${namn} är inlagt och planeringen är omräknad.`);
    });
  }

  /* PDF görs med webbläsarens egen utskrift, där "Spara som PDF" är ett av valen */
  function visaPdf() {
    const d = flik === 'klasser' && visaGrund ? data.grund : data, veckor = veckorMellan(d.fran, d.till), nu = Flode.mandag(idag()), forsta = flik === 'vecka' ? vecka : veckor.includes(nu) && !visaGrund ? nu : veckor[0];
    const lista = veckor.map(v => [v, `Vecka ${Flode.vecka(v)}, ${kort(v)}`]);
    ruta(`<h2 id="rutrubrik">Spara som PDF</h2>${etik('Från', `<select class="falt" id="r-fran">${val(lista, forsta)}</select>`)}${etik('Till och med', `<select class="falt" id="r-till">${val(lista, flik === 'vecka' ? vecka : veckor.at(-1))}</select>`)}
      <p>I nästa ruta väljer du <b>Spara som PDF</b> som skrivare. Där går det också att skriva ut på papper.</p><div class="pt-knapprad"><button class="pt-knapp" value="ja">Fortsätt</button><button class="pt-knapp pt-knapp--diskret" value="">Avbryt</button></div>`, () => {
      const [fran, till] = [$('r-fran').value, $('r-till').value].sort(), titel = document.title;
      skrivUt = { fran, till }; $('sidformat').textContent = `@page { size: A4 ${flik === 'vecka' ? 'portrait' : 'landscape'}; margin: 10mm; }`;
      document.title = `${flik === 'vecka' ? 'Lektionsplanering' : flik === 'klasser' && visaGrund ? 'Gemensam grovplanering' : 'Grovplanering'} v ${Flode.vecka(fran)}-${Flode.vecka(till)}`;      // blir filens namn
      window.addEventListener('afterprint', () => { skrivUt = null; document.title = titel; rita(); }, { once: true });
      rita(); window.print();
    });
  }

  /* ---------- Säkerhetskopia ---------- */
  const KOPIA = 'pm-kalender-kopia';
  function kopiaGammal() {                     // påminn när det finns något eget och ingen kopia på två veckor
    if (Demo.pa || data.exempel || Filkopia.lage() !== 'ingen') return '';
    const s = MINNE.getItem(KOPIA); return s && Flode.plus(s, 14) > idag() ? '' : s ? `Senaste säkerhetskopian är från ${s}.` : 'Du har ingen säkerhetskopia än. Allt finns bara i den här webbläsaren.';
  }
  function ritaKopia() {
    const l = Filkopia.lage(), n = `<b>${esc(Filkopia.namn())}</b>`, knapp = (f, t, k = 'sekundar') => `<button class="pt-knapp pt-knapp--${k} pt-knapp--liten" type="button" data-fil="${f}">${t}</button>`, g = kopiaGammal();
    $('kopia').innerHTML = l === 'vantar' ? `<p>Webbläsaren behöver ditt ja för att fortsätta spara till ${n}.</p>${knapp('fortsatt', 'Fortsätt spara')}`
      : l === 'konflikt' ? `<p class="varning">${n} har ändrats på ett annat ställe, och du har egna ändringar här. Vilken gäller?</p>${knapp('hamtaFilen', 'Använd filen')}${knapp('behallMin', 'Använd det som visas här')}`
      : l === 'fel' ? `<p class="varning">Det gick inte att spara till filen. Den kan vara flyttad eller vara något annat än en grovplanering.</p>${knapp('synka', 'Försök igen')}${knapp('sluta', 'Sluta använda filen', 'diskret')}`
      : g ? `<p>${g}</p><button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" id="kopieranu">Säkerhetskopiera</button>` : '';
    $('kopia').hidden = !$('kopia').innerHTML;
  }
  $('kopia').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'kopieranu') sparaKopia(); else Filkopia.gor(b.dataset.fil); };
  function sparaKopia() { sparaFil(data, 'grovplanering'); MINNE.setItem(KOPIA, idag()); sag('Säkerhetskopian hamnar bland dina hämtade filer. Flytta den gärna till skolans OneDrive.'); rita(); }

  /* ---------- Klick och ändringar ---------- */
  $('flikar').onclick = e => { const f = e.target.dataset.flik; if (f) { flik = f; sag(''); rita(); } };
  const flyttaI = (lista, i, steg) => lista.splice(i + steg, 0, lista.splice(i, 1)[0]);
  const stada = ok => ['avvik', 'installda', 'noter'].forEach(f => Object.keys(data[f]).forEach(n => { if (!ok(f, n.split('|'))) delete data[f][n]; }));

  $('vy').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, oId = b.closest('[data-omr]')?.dataset.omr, kId = b.closest('[data-klass]')?.dataset.klass, pId = b.closest('li')?.dataset.id;
    if (d.lekt) return visaLektion(d.lekt);
    if (d.dag) return visaDag(d.dag);
    if (d.tidsvy !== undefined) { tidslinje = !!d.tidsvy; MINNE.setItem(TIDSVY, d.tidsvy); return rita(); }
    if (d.tid) { $('tidinfo').textContent = d.tid; return; }
    if (d.grund !== undefined) { visaGrund = !!d.grund; return rita(); }
    if (d.vsteg) { vecka = Flode.plus(vecka, +d.vsteg); return rita(); }
    if (d.pdf !== undefined) return visaPdf();
    if (d.fil) return Filkopia.gor(d.fil);
    if (d.visa !== undefined) { visa = d.visa; return rita(); }
    if (b.id === 'tidigare') { tidigare = !tidigare; return rita(); }
    if (d.ak) { ak = d.ak; return rita(); }
    if (b.id === 'nyttomr') return gor(() => data.omraden.push({ id: nyttId(), ak, kod: 'NY', namn: 'Nytt område', poster: [{ id: nyttId(), typ: 'mal', nr: '1', text: '', antal: 1 }, { id: nyttId(), typ: 'prov', nr: 'PROV', text: 'Prov', antal: 1 }] }), 'Nytt område skapat. Det ligger sist i årskursen.');
    if (d.nypost) return gor(() => {
      const p = omrade(oId).poster, prov = p.at(-1)?.typ === 'prov' && d.nypost !== 'prov' ? p.length - 1 : p.length;      // nya rader hamnar före provet
      const nr = d.nypost === 'mal' ? String(Math.max(0, ...p.filter(x => x.typ === 'mal').map(x => parseInt(x.nr) || 0)) + 1) : d.nypost === 'prov' ? 'PROV' : '';
      p.splice(prov, 0, { id: nyttId(), typ: d.nypost, nr, text: d.nypost === 'prov' ? 'Prov' : '', antal: 1 });
    }, 'Raden är tillagd.');
    if (d.flytta) return gor(() => { const p = omrade(oId).poster; flyttaI(p, p.findIndex(x => x.id === pId), +d.flytta); }, 'Ordningen är ändrad.');
    if (d.bortpost !== undefined) return gor(() => { const o = omrade(oId); o.poster = o.poster.filter(x => x.id !== pId); stada((f, n) => f !== 'avvik' || n[1] !== pId); Object.keys(data.lektplan).forEach(n => { if (n.split('|')[0] === pId) delete data.lektplan[n]; }); }, 'Raden är borttagen.');
    if (d.omrflytt) return gor(() => { const o = omrade(oId), lista = data.omraden.filter(x => x.ak === o.ak), annan = lista[lista.indexOf(o) + +d.omrflytt], i = data.omraden.indexOf(o), j = data.omraden.indexOf(annan); [data.omraden[i], data.omraden[j]] = [annan, o]; }, 'Områdena har bytt plats.');
    if (d.bortomr !== undefined) { const o = omrade(oId), id = new Set(o.poster.map(p => p.id)); return gor(() => { data.omraden = data.omraden.filter(x => x.id !== oId); stada((f, n) => f !== 'avvik' || !id.has(n[1])); Object.keys(data.lektplan).forEach(n => { if (id.has(n.split('|')[0])) delete data.lektplan[n]; }); }, `${o.namn} är borttaget.`); }
    if (b.id === 'nyttbrott') return visaDag(idag() > data.fran && idag() <= data.till ? idag() : data.fran);
    if (d.bortbrott !== undefined) { const id = b.closest('[data-brott]').dataset.brott; return gor(() => data.brott = data.brott.filter(x => x.id !== id), 'Borttaget och omräknat.'); }
    if (b.id === 'nyklass') return gor(() => data.klasser.push({ id: nyttId(), namn: 'Ny', ak: data.klasser.at(-1)?.ak || '8', halvRaknas: false, schema: [{ id: nyttId(), dag: 1, tid: '08:00', typ: 'hel', vecka: '' }] }), 'Ny klass tillagd. Skriv namn och lektionstider.');
    if (d.nytid !== undefined) return gor(() => klass(kId).schema.push({ id: nyttId(), dag: 1, tid: '08:00', typ: 'hel', vecka: '' }), 'Lektion tillagd.');
    if (d.borttid !== undefined) { const id = b.closest('li').dataset.tid; return gor(() => { const k = klass(kId); k.schema = k.schema.filter(s => s.id !== id); stada((f, n) => f === 'avvik' || n[0] !== kId || n[2] !== id); }, 'Lektionen är borttagen ur schemat.'); }
    if (d.bortklass !== undefined) { const namn = klass(kId).namn; return gor(() => { data.klasser = data.klasser.filter(k => k.id !== kId); data.brott = data.brott.filter(x => x.galler !== kId); stada((f, n) => n[0] !== kId); }, `${namn} är borttagen.`); }
    if (b.id === 'sparafil') return sparaKopia();
    if (b.id === 'delagrund') { gor(() => data.grund = grundAv(JSON.parse(JSON.stringify(data)), idag()), 'Filen med den gemensamma grunden hamnar bland dina hämtade filer. Skicka den till kollegorna.'); return sparaFil(data.grund, 'gemensam-grund'); }
    if (b.id === 'utga') return gor(utgaFranGrund, 'Din planering utgår nu från grunden. Lektionernas innehåll är kvar.');
    if (d.oppna !== undefined) $('fil').click();
  };
  function sparaFil(innehall, namn) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(innehall, null, 2)], { type: 'application/json' })); a.download = `${namn}-${idag()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  /* Ersätter planeringen med grunden. Lektionernas innehåll och anteckningar är lärarens egna och blir kvar. */
  function utgaFranGrund() {
    const g = JSON.parse(JSON.stringify(data.grund)); ['fran', 'till', 'klasser', 'brott', 'omraden', 'avvik', 'installda'].forEach(f => data[f] = g[f]);
    data.mina = data.mina.filter(id => klass(id));
  }
  $('fil').onchange = async e => {
    const fil = e.target.files[0]; e.target.value = ''; if (!fil) return;
    let ny; try { ny = granska(JSON.parse(await fil.text())); } catch { ny = null; }
    if (!ny) return sag('Den filen är inte en grovplanering härifrån. Inget har ändrats.');
    ak = null;
    if (ny.typ === 'matteverktyg-grund') {     // egen planering skrivs aldrig över av en ny grund
      const forsta = data.exempel; ny.skapad ||= idag();
      return gor(() => { data.grund = ny; if (forsta) { data.lektplan = {}; data.noter = {}; utgaFranGrund(); } }, forsta ? 'Grunden är inläst. Kryssa i vilka klasser som är dina.' : 'Den nya grunden är inläst och syns under Klasserna. Din egen planering är oförändrad.');
    }
    gor(() => data = ny, `Inläst: ${ny.klasser.map(k => k.namn).join(', ')}. Det som fanns här innan är ersatt.`);
  };

  $('vy').onchange = e => {
    const f = e.target, d = f.dataset, v = f.value.trim(), oId = f.closest('[data-omr]')?.dataset.omr, kId = f.closest('[data-klass]')?.dataset.klass;
    const nej = text => { rita(); sag(text); };
    if (d.prov) return gor(() => avvik(d.k, d.prov, { datum: v }), v ? 'Provet ligger fast och planeringen är omräknad.' : 'Provet ligger inte längre fast.');
    if (d.post) {
      const p = x => omrade(oId).poster.find(y => y.id === f.closest('li').dataset.id);
      if (d.post === 'antal') { if (v === '' || +v < 0 || +v > 20) return nej('Skriv ett antal mellan 0 och 20.'); return gor(() => p().antal = Math.round(+v), 'Antalet är sparat och planeringen är omräknad.'); }
      return gor(() => p()[d.post] = v, 'Sparat.');
    }
    if (d.omrf) return v ? gor(() => omrade(oId)[d.omrf] = d.omrf === 'kod' ? v.toUpperCase() : v, 'Sparat.') : nej('Fältet kan inte vara tomt.');
    if (d.ar) {
      const fran = d.ar === 'fran' ? v : data.fran, till = d.ar === 'till' ? v : data.till;
      return v && fran <= till && Flode.plus(fran, 400) >= till ? gor(() => data[d.ar] = v, 'Läsåret är ändrat.') : nej('Sista dagen måste komma efter den första, och perioden kan vara högst 400 dagar.');
    }
    if (d.b) { const id = f.closest('[data-brott]').dataset.brott; if (!v && d.b !== 'galler') return nej('Fältet kan inte vara tomt.'); return gor(() => { const b = data.brott.find(x => x.id === id); b[d.b] = v; if (b.till < b.fran) b[d.b === 'fran' ? 'till' : 'fran'] = v; }, 'Sparat och omräknat.'); }
    if (d.min !== undefined) return gor(() => { data.mina = data.mina.filter(x => x !== kId); if (f.checked) data.mina.push(kId); }, 'Sparat. Kalendern visar dina klasser.');
    if (d.kf === 'halvRaknas') return gor(() => klass(kId).halvRaknas = f.checked, 'Sparat och omräknat.');
    if (d.kf) return v ? gor(() => klass(kId)[d.kf] = v, 'Klassen är sparad.') : nej('Klassen måste ha ett namn.');
    if (d.s) { const id = f.closest('li').dataset.tid; if (!v && d.s !== 'vecka') return nej('Välj en tid.'); return gor(() => klass(kId).schema.find(s => s.id === id)[d.s] = d.s === 'dag' ? +v : v, 'Schemat är sparat och planeringen är omräknad.'); }
  };

  rita();
  Filkopia.start({ data: () => data, visa: rita, granska: text => { try { const d = granska(JSON.parse(text)); return d?.typ === 'matteverktyg-kalender' ? d : null; } catch { return null; } },
    hamta: ny => { data = ny; ak = null; spara(); sag('Planeringen är hämtad från filen.'); rita(); } });
})();
