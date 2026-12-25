/* Lägger ut arbetsområdena på klassernas lektioner. Filen vet inget om sidan.

   Data:
   { fran, till,                         första och sista skoldagen, "2027-01-11"
     klasser:  [{ id, namn, ak, halvRaknas, schema: [{ id, dag, tid, typ, vecka }] }]
                dag 1 till 5. typ: 'hel', 'h1' eller 'h2' (halvklass). vecka: '', 'udda' eller 'jamn'
     brott:    [{ id, fran, till, namn, galler }]     lov och studiedagar. galler: '' = alla, 'ak8' eller en klass id
     installda:{ 'klass|datum|schemarad': orsak }
     omraden:  [{ id, ak, kod, namn, poster: [{ id, typ, nr, text, antal }] }]     typ: 'mal', 'buffert' eller 'prov'
     avvik:    { 'klass|post': { antal, fore, datum } } }
                det som är eget för en klass: lektioner på målet, buffert före målet, provets datum

   Reglerna: målen fyller lektionerna i tur och ordning. Ett prov med datum ligger fast. Försvinner en lektion
   flyttas allt fram ett steg, och buffert används innan något hamnar efter provet. */
const Flode = (() => {
  const DAG = 864e5, d = v => new Date(v + 'T00:00:00Z'), text = x => new Date(x).toISOString().slice(0, 10);
  const plus = (datum, dagar) => text(+d(datum) + dagar * DAG);
  const veckodag = datum => (d(datum).getUTCDay() + 6) % 7 + 1;
  const mandag = datum => plus(datum, 1 - veckodag(datum));
  function vecka(datum) { const tors = +d(mandag(datum)) + 3 * DAG; return Math.floor((tors - Date.UTC(new Date(tors).getUTCFullYear(), 0, 1)) / DAG / 7) + 1; }

  const brottDag = (data, datum, klass) => data.brott.find(b => b.fran <= datum && datum <= b.till && (!b.galler || !klass || b.galler === klass.id || b.galler === 'ak' + klass.ak));

  /* Klassens alla lektioner i datumordning, även de som inte blir av */
  function lektioner(data, klass) {
    const ut = [];
    for (let dag = data.fran; dag <= data.till; dag = plus(dag, 1)) {
      const vd = veckodag(dag); if (vd > 5) continue;
      const udda = vecka(dag) % 2 === 1, b = brottDag(data, dag, klass);
      klass.schema.filter(s => s.dag === vd && (!s.vecka || (s.vecka === 'udda') === udda)).sort((x, y) => x.tid.localeCompare(y.tid)).forEach(s => {
        const nyckel = `${klass.id}|${dag}|${s.id}`, inst = data.installda[nyckel];
        ut.push({ nyckel, datum: dag, tid: s.tid, typ: s.typ, bort: b ? b.namn : inst !== undefined ? inst || 'Inställd' : '', egen: !b && inst !== undefined });
      });
    }
    return ut;
  }

  /* Platser som målen kan läggas på. Två halvklasser samma vecka får samma innehåll och är därför en plats. */
  function platser(klass, lekt) {
    const ut = [], halv = new Map();
    lekt.filter(l => !l.bort).forEach(l => {
      if (l.typ === 'hel') return ut.push({ datum: l.datum, lekt: [l] });
      if (!klass.halvRaknas) return;
      const v = mandag(l.datum), h = halv.get(v);
      if (h && !h.lekt.some(x => x.typ === l.typ)) h.lekt.push(l); else { const p = { datum: l.datum, lekt: [l] }; halv.set(v, p); ut.push(p); }
    });
    return ut;
  }

  function lagg(data, klass) {
    const lekt = lektioner(data, klass), plats = platser(klass, lekt), omraden = data.omraden.filter(o => o.ak === klass.ak);
    const avvik = post => data.avvik[`${klass.id}|${post.id}`] || {};
    const enheter = omraden.flatMap(omr => omr.poster.flatMap(post => {        // en enhet = en lektion
      const a = avvik(post), antal = post.typ === 'prov' ? 1 : a.antal ?? post.antal;
      return [...Array(a.fore || 0).fill({ typ: 'buffert', omr, post: { id: 'fore-' + post.id, typ: 'buffert' } }),
        ...Array.from({ length: antal }, (_, i) => ({ typ: post.typ, omr, post, del: i + 1, av: antal, datum: post.typ === 'prov' ? a.datum : undefined }))];
    }));
    const pa = new Map(), summa = new Map(omraden.map(o => [o.id, { platser: 0, bortfall: 0, mal: 0, buffert: 0, buffertPlan: 0, kvar: null, saknas: [], fel: '' }]));
    enheter.forEach(e => { const s = summa.get(e.omr.id); if (e.typ === 'mal') s.mal++; if (e.typ === 'buffert') s.buffertPlan++; });

    let nu = 0, i = 0;
    while (i < enheter.length) {
      let j = i; while (j < enheter.length && !(enheter[j].typ === 'prov' && enheter[j].datum)) j++;
      const prov = enheter[j], del = enheter.slice(i, j), forsta = nu, omr = (prov || del.at(-1)).omr, s = summa.get(omr.id);
      let slut = plats.length;
      if (prov) {
        slut = plats.findIndex(p => p.datum >= prov.datum);
        if (slut < 0) { slut = plats.length; s.fel = 'Provet ligger efter sista lektionen.'; }
        else if (slut < nu) { slut = nu; s.fel = 'Provet ligger före det som kommer innan.'; }
        else if (!plats[slut].lekt.some(l => l.datum === prov.datum)) s.fel = 'Klassen har ingen lektion på provdagen. Provet visas på nästa lektion.';
      }
      /* Ryms inte allt används bufferten: först den närmast efter den senast inställda lektionen, annars den sista */
      const rum = slut - nu, kvar = [...del];
      const inst = lekt.filter(l => l.egen && l.typ === 'hel' && l.datum >= (plats[nu]?.datum || '') && (!prov || l.datum <= prov.datum)).at(-1);
      const efter = inst ? plats.slice(nu, slut).filter(p => p.datum < inst.datum).length : Infinity;
      while (kvar.length > rum) {
        let k = kvar.findIndex((e, n) => e.typ === 'buffert' && n >= efter); if (k < 0) k = kvar.findLastIndex(e => e.typ === 'buffert');
        if (k < 0) break; kvar.splice(k, 1);
      }
      kvar.forEach((e, n) => { if (n < rum) { pa.set(plats[nu + n], e); if (e.typ === 'buffert') summa.get(e.omr.id).buffert++; } else summa.get(e.omr.id).saknas.push(e); });
      const fria = Math.max(0, rum - kvar.length);
      if (prov) {
        for (let n = slut - fria; n < slut; n++) pa.set(plats[n], { typ: 'ledig', omr });
        if (plats[slut]) pa.set(plats[slut], prov); else s.saknas.push(prov);
        const start = forsta + kvar.findIndex(e => e.omr === omr), fran = plats[kvar.some(e => e.omr === omr) ? start : forsta]?.datum || data.fran;
        s.platser += slut - Math.max(forsta, kvar.some(e => e.omr === omr) ? start : forsta); s.kvar = (s.kvar || 0) + fria;
        const gransFran = forsta === 0 && start <= 0 ? data.fran : fran;
        s.bortfall += lekt.filter(l => l.bort && (l.typ === 'hel' || klass.halvRaknas) && l.datum >= gransFran && l.datum < prov.datum).length;
        nu = Math.min(plats.length, slut + 1);
      } else nu = Math.min(plats.length, nu + kvar.length);
      i = j + 1;
    }

    /* Vad varje lektion innehåller. En halvklass som inte räknas följer det senaste målet, men inte efter ett prov eller när inget är planerat. */
    const innehall = new Map(); let senast = null;
    plats.forEach(p => p.lekt.forEach(l => innehall.set(l.nyckel, pa.get(p) || { typ: 'tom' })));
    lekt.forEach(l => { const e = innehall.get(l.nyckel); if (e?.typ === 'mal') senast = e; else if (e && ['tom', 'prov'].includes(e.typ)) senast = null; else if (!e && !l.bort) innehall.set(l.nyckel, senast ? { ...senast, foljer: true } : { typ: 'tom' }); });
    return { klass, lekt: lekt.map(l => ({ ...l, inne: l.bort ? null : innehall.get(l.nyckel) })), summa };
  }

  const kod = e => !e || e.typ === 'tom' ? '' : e.typ === 'mal' ? `${e.omr.kod}-${e.post.nr}` : e.typ === 'prov' ? `${e.omr.kod}-${e.post.nr || 'PROV'}` : `${e.omr.kod}-BUF`;

  /* Hur långt klasserna i samma årskurs har kommit till och med ett datum, mätt i den gemensamma planens lektioner */
  function fas(data, resultat, datum) {
    const langd = r => {
      const gjort = new Map(); r.lekt.filter(l => l.datum <= datum && l.inne?.typ === 'mal' && !l.inne.foljer).forEach(l => gjort.set(l.inne.post, Math.max(gjort.get(l.inne.post) || 0, l.inne.del / l.inne.av)));
      let sum = 0; data.omraden.filter(o => o.ak === r.klass.ak).forEach(o => o.poster.forEach(p => { if (p.typ === 'mal') sum += (gjort.get(p) || 0) * p.antal; })); return sum;
    };
    const matt = resultat.map(r => ({ r, m: langd(r), senast: r.lekt.filter(l => l.datum <= datum && l.inne && l.inne.typ !== 'tom' && !l.inne.foljer).at(-1)?.inne }));
    return new Map(matt.map(x => { const lika = matt.filter(y => y.r.klass.ak === x.r.klass.ak); return [x.r.klass.id, { nu: kod(x.senast), efter: Math.round(Math.max(...lika.map(y => y.m)) - x.m), ensam: lika.length < 2 }]; }));
  }
  return { plus, veckodag, mandag, vecka, brottDag, lektioner, lagg, kod, fas };
})();
if (typeof module !== 'undefined') module.exports = Flode;
