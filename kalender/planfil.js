/* Planeringen som blad i en Excel-fil. Själva filen skapas och läses i gemensamt/xlsx.js.

   Planfil.tillBlad(data)                ger bladen
   Planfil.franBlad(bok, data, nyttId)   ger { ny, fel, varningar, andringar }. data ändras inte. Finns det fel ska inget läsas in

   Arbetsområden, Klasser, Lov och Reflektioner ersätter hela listan i verktyget. Övriga blad ändrar bara de rader som står i filen.
   Ett blad som saknas ändrar ingenting. En del av ett område, till exempel ett mål, känns igen på årskurs och kod, som ALG-4. */
const Planfil = (() => {
  const DAGAR = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag'], AK = ['7', '8', '9'];
  const TYP = { mal: 'Mål', buffert: 'Buffert', prov: 'Prov' }, GRUPP = { hel: 'Helklass', h1: 'Halvklass 1', h2: 'Halvklass 2' }, VECKOR = { '': 'Varje vecka', udda: 'Udda veckor', jamn: 'Jämna veckor' };
  const FARG = { '': 'Som årskursen', teal: 'Turkos', gul: 'Gul', rosa: 'Rosa', bla: 'Blå', orange: 'Orange', lila: 'Lila', gra: 'Grå' };
  const INNEHALL = [['start', 'Plocka fram i början'], ['genomgang', 'Genomgång'], ['arbete', 'Eleverna arbetar med'], ['material', 'Material och länkar']];
  const ak = { namn: 'Årskurs', bredd: 10, typ: 'tal', lista: AK }, klassKol = { namn: 'Klass', bredd: 10 };
  const LASMIG = ['Skriv på de andra bladen, spara filen och välj Läs in från Excel under Schema och lov. Du får se vad som ändras innan något sparas.', '',
    'Vill du bara skriva mål räcker bladet Arbetsområden. Tomma celler under Årskurs, Område och Kod betyder samma som raden ovanför. Lämnas Nummer tomt numreras målen, och tomt under Lektioner räknas som 1.', '',
    'Arbetsområden, Klasser, Lov och Reflektioner ersätter det som finns i verktyget. En rad som du tar bort här försvinner alltså även där.', 'På de andra bladen ändras bara raderna som står i filen.', 'Ett blad som du inte vill läsa in kan du ta bort.', '',
    'Grå kolumner räknas ut av verktyget, så ändra inte i dem. Byt inte namn på blad eller rubriker.', 'Delar skrivs med områdets kod och målets nummer, till exempel ALG-4. Buffert heter ALG-BUF.', '',
    'Skriv inga elevnamn i filen. Filen innehåller även dina egna anteckningar och privata reflektioner.'];

  /* Varje del av områdena får ett namn som är unikt i årskursen: ALG-4, ALG-BUF, ALG-BUF (2) */
  function delnamn(data) {
    const namn = new Map(), post = new Map(), antal = new Map();
    data.omraden.forEach(o => o.poster.forEach(p => {
      const s = `${o.kod}-${p.typ === 'buffert' ? 'BUF' : p.nr || (p.typ === 'prov' ? 'PROV' : '?')}`, n = `${o.ak}|${s}`.toUpperCase(), nr = (antal.get(n) || 0) + 1; antal.set(n, nr);
      const hela = nr > 1 ? `${s} (${nr})` : s; namn.set(p.id, hela); post.set(`${o.ak}|${hela}`.toUpperCase(), p);
    }));
    return { namn, post };
  }

  /* ---------- Till Excel ---------- */
  function tillBlad(d) {
    const { namn } = delnamn(d), galler = g => !g ? 'Alla klasser' : /^ak[789]$/.test(g) ? `Åk ${g[2]}` : d.klasser.find(k => k.id === g)?.namn || '', post = d.omraden.flatMap(o => o.poster.map(p => [o, p]));
    const veckor = []; for (let v = Flode.mandag(d.fran); v <= d.till; v = Flode.plus(v, 7)) veckor.push(v);
    const text = e => !e || e.typ === 'tom' ? '' : e.typ === 'mal' ? `${Flode.kod(e)} ${e.post.text}` : e.typ === 'prov' ? e.post.text || 'Prov' : 'Buffert';
    return [
      { namn: 'Läs mig', kolumner: [{ namn: 'Så här fungerar filen', bredd: 110 }], rader: LASMIG.map(t => [t]) },
      { namn: 'Arbetsområden', kolumner: [ak, { namn: 'Område', bredd: 22 }, { namn: 'Kod', bredd: 8 }, { namn: 'Typ', bredd: 10, lista: Object.values(TYP) }, { namn: 'Nummer', bredd: 10, typ: 'tal' }, { namn: 'Innehåll', bredd: 60 }, { namn: 'Lektioner', bredd: 11, typ: 'tal' }],
        rader: post.map(([o, p]) => [o.ak, o.namn, o.kod, TYP[p.typ], p.nr, p.text, p.typ === 'prov' ? 1 : p.antal]) },
      { namn: 'Veckor', kolumner: [{ namn: 'Vecka', bredd: 8, typ: 'tal', las: true }, { namn: 'Måndag', bredd: 12, typ: 'datum' }, ...AK.map(a => ({ namn: `Åk ${a}`, bredd: 28 }))], rader: veckor.map(v => [Flode.vecka(v), v, ...AK.map(a => d.kort[`ak${a}|${v}`])]) },
      { namn: 'Lektioner', kolumner: [{ namn: 'Vecka', bredd: 8, typ: 'tal', las: true }, { namn: 'Dag', bredd: 10, las: true }, { namn: 'Datum', bredd: 12, typ: 'datum' }, { namn: 'Tid', bredd: 8 }, klassKol, { namn: 'Grupp', bredd: 13 }, { namn: 'Innehåll', bredd: 40, las: true }, { namn: 'Kort text', bredd: 28 }, { namn: 'Inställd', bredd: 16 }, { namn: 'Egen anteckning', bredd: 34 }],
        rader: d.klasser.flatMap(k => Flode.lagg(d, k).lekt.map(l => [Flode.vecka(l.datum), DAGAR[Flode.veckodag(l.datum) - 1], l.datum, l.tid, k.namn, GRUPP[l.typ], l.bort && !l.egen ? l.bort : text(l.inne), d.kort[l.nyckel], d.installda[l.nyckel] === '' ? 'Ja' : d.installda[l.nyckel], d.noter[l.nyckel]])).sort((a, b) => (a[2] + a[3]).localeCompare(b[2] + b[3])) },
      { namn: 'Lektionsinnehåll', kolumner: [ak, { namn: 'Del', bredd: 13 }, { namn: 'Innehåll', bredd: 34, las: true }, { namn: 'Lektion', bredd: 11, typ: 'tal' }, ...INNEHALL.map(([, n]) => ({ namn: n, bredd: 40 }))],
        rader: post.flatMap(([o, p]) => {
          const finns = Object.keys(d.lektplan).filter(n => n.startsWith(p.id + '|')).map(n => n.split('|')[1]), n = Math.max(p.antal, 1, ...finns.filter(x => x !== 'h').map(Number)), halv = finns.includes('h') || (p.typ === 'mal' && d.klasser.some(k => k.ak === o.ak && !k.halvRaknas && k.schema.some(s => s.typ !== 'hel')));
          return [...Array.from({ length: p.antal || finns.length ? n : 0 }, (_, i) => String(i + 1)), ...(halv ? ['h'] : [])].map(x => [o.ak, namn.get(p.id), p.text, x === 'h' ? 'Halvklass' : x, ...INNEHALL.map(([f]) => d.lektplan[`${p.id}|${x}`]?.[f])]);
        }) },
      { namn: 'Per klass', kolumner: [klassKol, { namn: 'Del', bredd: 13 }, { namn: 'Innehåll', bredd: 34, las: true }, { namn: 'Provdatum', bredd: 12, typ: 'datum' }, { namn: 'Antal lektioner', bredd: 16, typ: 'tal' }, { namn: 'Extra buffert före', bredd: 18, typ: 'tal' }],
        rader: d.klasser.flatMap(k => post.filter(([o]) => o.ak === k.ak).map(([, p]) => { const a = d.avvik[`${k.id}|${p.id}`] || {}; return [k.namn, namn.get(p.id), p.text, a.datum, a.antal, a.fore]; })) },
      { namn: 'Klasser', kolumner: [klassKol, ak, { namn: 'Dag', bredd: 12, lista: DAGAR }, { namn: 'Tid', bredd: 8 }, { namn: 'Grupp', bredd: 14, lista: Object.values(GRUPP) }, { namn: 'Veckor', bredd: 16, lista: Object.values(VECKOR) }, { namn: 'Räkna halvklasser', bredd: 18, lista: ['Ja', 'Nej'] }, { namn: 'Lärare', bredd: 14 }, { namn: 'Färg', bredd: 14, lista: Object.values(FARG) }],
        rader: d.klasser.flatMap(k => (k.schema.length ? k.schema : [null]).map(s => [k.namn, k.ak, ...(s ? [DAGAR[s.dag - 1], s.tid, GRUPP[s.typ], VECKOR[s.vecka]] : ['', '', '', '']), k.halvRaknas ? 'Ja' : 'Nej', k.larare, FARG[k.farg || '']])) },
      { namn: 'Lov', kolumner: [{ namn: 'Namn', bredd: 26 }, { namn: 'Från', bredd: 12, typ: 'datum' }, { namn: 'Till', bredd: 12, typ: 'datum' }, { namn: 'Gäller', bredd: 16 }], rader: d.brott.map(b => [b.namn, b.fran, b.till, galler(b.galler)]) },
      { namn: 'Reflektioner', kolumner: [ak, { namn: 'Område', bredd: 10 }, { namn: 'Del', bredd: 13 }, { namn: 'Innehåll', bredd: 34, las: true }, { namn: 'Läsår', bredd: 10 }, klassKol, { namn: 'Reflektion', bredd: 70 }, { namn: 'Dela', bredd: 8, lista: ['Ja', 'Nej'] }, { namn: 'Från kollega', bredd: 14, las: true }],
        rader: d.reflektioner.flatMap(x => { const o = d.omraden.find(y => y.id === x.omr), p = o?.poster.find(y => y.id === x.post); return o ? [[o.ak, o.kod, p ? namn.get(p.id) : '', p?.text, x.ar, x.klass, x.text, x.dela ? 'Ja' : 'Nej', x.andras ? x.av || 'Ja' : '']] : []; }) },
      { namn: 'Läsår', kolumner: [{ namn: 'Första dagen', bredd: 14, typ: 'datum' }, { namn: 'Sista dagen', bredd: 14, typ: 'datum' }], rader: [[d.fran, d.till]] }
    ];
  }

  /* ---------- Från Excel ---------- */
  const lika = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  const valj = (karta, t) => Object.keys(karta).find(n => lika(karta[n], t));
  const klocka = t => { const m = t.match(/^(\d\d?)[:.](\d\d)(:\d\d)?$/), min = m ? +m[1] * 60 + +m[2] : /^0?\.\d+(E-\d+)?$/i.test(t) || /^\d(\.\d+)?E-\d+$/i.test(t) ? Math.round(+t * 1440) : -1; return min >= 0 && min < 1440 && (!m || +m[2] < 60) ? `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}` : null; };
  const akAv = t => t.match(/^(?:åk|årskurs)?\s*([789])$/i)?.[1];

  function franBlad(bok, data, nyttId) {
    const ny = JSON.parse(JSON.stringify(data)), fel = [], varningar = [], gammalDel = delnamn(data); let tappade = 0, lasta = 0;

    /* Går igenom ett blad. rad.t(kolumn) ger texten, och rad.fel(text) säger vilken rad det gäller. */
    function varje(namn, kraver, gor) {
      const b = bok.blad.find(x => lika(x.namn, namn)); if (!b) return false;
      const huvud = b.rader[0] || [], plats = k => huvud.findIndex(h => lika(h, k)), saknas = kraver.filter(k => plats(k) < 0);
      if (saknas.length) { fel.push(`Bladet ${namn} saknar kolumnen ${saknas.join(' och ')} på första raden.`); return false; }
      lasta++;
      b.rader.slice(1).forEach((r, i) => {
        if (!r.some(Boolean)) return;
        const sag = text => { fel.push(`${namn}, rad ${i + 2}: ${text}`); return null; };
        gor({ finns: k => plats(k) >= 0, t: k => r[plats(k)] || '', fel: sag,
          kort(k, max) { const t = r[plats(k)] || ''; return t.length > max ? sag(`texten under ${k} är längre än ${max} tecken.`) || '' : t; },
          datum(k) { const t = r[plats(k)] || ''; if (!t) return ''; return bok.datum(t) || sag(`”${t}” under ${k} är inte ett datum. Skriv till exempel 2027-01-29.`); },
          tal(k, annars) { const t = r[plats(k)] || ''; if (!t) return annars; return /^\d+(\.0+)?$/.test(t) && +t <= 20 ? +t : sag(`${k} ska vara ett antal mellan 0 och 20.`); } });
      });
      return true;
    }

    varje('Läsår', ['Första dagen', 'Sista dagen'], r => { const a = r.datum('Första dagen'), b = r.datum('Sista dagen'); if (!a || !b) { if (a === '' || b === '') r.fel('båda datumen behövs.'); return; } if (b < a || Flode.plus(a, 400) < b) return r.fel('sista dagen måste komma efter den första, och perioden kan vara högst 400 dagar.'); ny.fran = a; ny.till = b; });

    /* Klasser: samma klass och lektion behåller sitt id, så att texter och anteckningar sitter kvar */
    const klasser = [], tider = new Map();
    if (varje('Klasser', ['Klass', 'Årskurs', 'Dag', 'Tid'], r => {
      const namn = r.kort('Klass', 12) || klasser.at(-1)?.namn; if (!namn) return r.fel('klassens namn saknas.');
      let k = klasser.find(x => lika(x.namn, namn)); const a = akAv(r.t('Årskurs')) || (!r.t('Årskurs') && k?.ak); if (!a) return r.fel('årskursen ska vara 7, 8 eller 9.');
      if (!k) { const g = data.klasser.find(x => lika(x.namn, namn)); klasser.push(k = { id: g?.id || nyttId(), namn, ak: a, larare: r.finns('Lärare') ? '' : g?.larare || '', farg: r.finns('Färg') ? '' : g?.farg || '', halvRaknas: false, schema: [] }); tider.set(k, []); if (!r.finns('Räkna halvklasser')) k.halvRaknas = !!g?.halvRaknas; }
      if (k.ak !== a) return r.fel(`${namn} har olika årskurs på olika rader.`);
      if (lika(r.t('Räkna halvklasser'), 'Ja')) k.halvRaknas = true;
      k.larare ||= r.kort('Lärare', 20); const farg = r.t('Färg') ? valj(FARG, r.t('Färg')) : ''; if (farg === undefined) return r.fel(`färgen ”${r.t('Färg')}” finns inte. Välj ${Object.values(FARG).slice(1).join(', ')}.`); k.farg ||= farg;
      if (!r.t('Dag') && !r.t('Tid')) return;                       // en klass utan schema
      const dag = DAGAR.findIndex(d => r.t('Dag').length > 2 && d.toLowerCase().startsWith(r.t('Dag').toLowerCase())) + 1, tid = klocka(r.t('Tid')), typ = r.t('Grupp') ? valj(GRUPP, r.t('Grupp')) : 'hel', vecka = r.t('Veckor') ? valj(VECKOR, r.t('Veckor')) : '';
      if (!dag) return r.fel('dagen ska vara måndag till fredag.'); if (!tid) return r.fel('tiden går inte att läsa. Skriv till exempel 08:20.');
      if (!typ) return r.fel('gruppen ska vara Helklass, Halvklass 1 eller Halvklass 2.'); if (vecka === undefined) return r.fel('veckorna ska vara Varje vecka, Udda veckor eller Jämna veckor.');
      tider.get(k).push({ dag, tid, typ, vecka });
    })) {
      klasser.forEach(k => {
        const kvar = [...(data.klasser.find(x => x.id === k.id)?.schema || [])], nya = tider.get(k), ta = (s, falt) => { const i = kvar.findIndex(g => falt.every(f => g[f] === s[f])); if (!s.id && i >= 0) s.id = kvar.splice(i, 1)[0].id; };
        nya.forEach(s => ta(s, ['dag', 'tid', 'typ', 'vecka'])); nya.forEach(s => ta(s, ['dag', 'typ'])); nya.forEach(s => ta(s, ['dag']));
        k.schema = nya.map(s => ({ id: s.id || nyttId(), dag: s.dag, tid: s.tid, typ: s.typ, vecka: s.vecka }));
      });
      ny.klasser = klasser;
    }
    const klassAv = namn => ny.klasser.find(k => lika(k.namn, namn)), gammalKlass = namn => data.klasser.some(k => lika(k.namn, namn));

    const brott = [];
    if (varje('Lov', ['Namn', 'Från'], r => {
      const namn = r.kort('Namn', 40), fran = r.datum('Från'), till = r.datum('Till'), g = r.t('Gäller'); if (fran === null || till === null) return;
      if (!namn || !fran) return r.fel('namn och första dag behövs.'); if (till && till < fran) return r.fel('sista dagen ligger före den första.');
      const a = /^(åk|årskurs)/i.test(g) && akAv(g), k = klassAv(g), galler = !g || /^alla/i.test(g) ? '' : a ? 'ak' + a : k?.id;
      if (galler === undefined) return gammalKlass(g) ? tappade++ : r.fel(`”${g}” under Gäller är ingen klass i filen. Skriv Alla klasser, Åk 8 eller klassens namn.`);
      const s = { fran, till: till || fran, namn, galler }, fore = data.brott.find(b => b.fran === s.fran && b.till === s.till && b.namn === s.namn && b.galler === s.galler && !brott.some(x => x.id === b.id)); brott.push({ id: fore?.id || nyttId(), ...s });
    })) ny.brott = brott; else ny.brott = ny.brott.filter(b => !b.galler || /^ak[789]$/.test(b.galler) || ny.klasser.some(k => k.id === b.galler));

    const omraden = [], nyaTal = new Map(); let sist = null;
    if (varje('Arbetsområden', ['Årskurs', 'Område', 'Innehåll'], r => {
      const a = r.t('Årskurs') ? akAv(r.t('Årskurs')) : sist?.ak; if (!a) return r.fel('årskursen ska vara 7, 8 eller 9.');
      const namnT = r.kort('Område', 60), kodT = r.kort('Kod', 5).toUpperCase(), samma = o => o.ak === a && (kodT ? o.kod === kodT && (!namnT || lika(o.namn, namnT)) : lika(o.namn, namnT));
      let o = !namnT && !kodT ? (sist?.ak === a ? sist : null) : omraden.find(samma);
      if (!o) {
        if (!namnT) return r.fel('områdets namn saknas.');
        const g = data.omraden.find(x => samma(x) && !omraden.some(y => y.id === x.id)) || data.omraden.find(x => x.ak === a && (lika(x.namn, namnT) || x.kod === kodT) && !omraden.some(y => y.id === x.id));
        omraden.push(o = { id: g?.id || nyttId(), ak: a, kod: kodT || g?.kod || namnT.replace(/[^a-zåäö]/gi, '').slice(0, 3).toUpperCase() || 'NY', namn: namnT, poster: [] });
      }
      sist = o; const nr = r.kort('Nummer', 6), text = r.kort('Innehåll', 200), typ = r.t('Typ') ? valj(TYP, r.t('Typ')) : /^prov/i.test(nr) ? 'prov' : 'mal', antal = r.tal('Lektioner', 1);
      if (!typ) return r.fel('typen ska vara Mål, Buffert eller Prov.'); if (antal === null) return;
      const nasta = (nyaTal.get(o) || 0) + 1; if (typ === 'mal') nyaTal.set(o, parseInt(nr) || nasta);
      o.poster.push({ id: '', typ, nr: nr || (typ === 'mal' ? String(nasta) : typ === 'prov' ? 'PROV' : ''), text, antal: typ === 'prov' ? 1 : antal });
    })) {
      ny.omraden = omraden; const tagna = new Set();
      omraden.forEach(o => o.poster.forEach((p, i) => p.id = `ny-${omraden.indexOf(o)}-${i}`));
      /* Samma del som förut är den som har samma text i området, annars den som har samma kod. Då går det att numrera om. */
      omraden.forEach(o => {
        const g = data.omraden.find(x => x.id === o.id), nr = p => p.filter(x => x.typ === 'mal').map(x => x.nr), dubbla = new Set(nr(o.poster).filter((x, i, l) => l.indexOf(x) !== i));
        if (g) o.poster.forEach(p => { const t = p.text && g.poster.filter(x => x.typ === p.typ && x.text === p.text); if (t?.length === 1 && !tagna.has(t[0].id)) { tagna.add(t[0].id); p.fore = t[0].id; } });
        dubbla.forEach(x => { if (!g || nr(g.poster).filter(y => y === x).length < 2) fel.push(`Arbetsområden: mål ${x} finns två gånger i ${o.namn}. Ändra numren på målen efter det nya.`); });
      });
      const { namn } = delnamn(ny);
      omraden.forEach(o => o.poster.forEach(p => { if (p.fore) { p.id = p.fore; delete p.fore; return; } const g = gammalDel.post.get(`${o.ak}|${namn.get(p.id)}`.toUpperCase()); if (g && g.typ === p.typ && !tagna.has(g.id)) { tagna.add(g.id); p.id = g.id; } else p.id = nyttId(); }));
    }

    /* Sådant som hörde till borttagna klasser, lektioner och mål städas bort */
    const post = new Set(ny.omraden.flatMap(o => o.poster.map(p => p.id))), harKlass = id => ny.klasser.find(k => k.id === id), behall = (f, ok) => Object.keys(ny[f]).forEach(n => { if (!ok(n.split('|'))) delete ny[f][n]; });
    ['installda', 'noter', 'kort'].forEach(f => behall(f, ([k, , s]) => s === undefined || harKlass(k)?.schema.some(x => x.id === s)));
    behall('avvik', ([k, p]) => harKlass(k) && post.has(p)); behall('lektplan', ([p]) => post.has(p)); ny.mina = ny.mina.filter(harKlass);

    const nyDel = delnamn(ny);
    /* Raden kan vara skriven innan målen numrerades om. Då avgör texten i kolumnen Innehåll vilket mål den gäller. */
    const del = (r, a) => {
      const n = `${a}|${r.t('Del')}`.toUpperCase(), t = r.t('Innehåll'), g = gammalDel.post.get(n); let p = nyDel.post.get(n);
      if (t && p?.text !== t) { const med = ny.omraden.filter(o => o.ak === a).flatMap(o => o.poster).filter(x => x.text === t); if (med.length === 1) p = med[0]; else if (g?.text === t) p = [...nyDel.post.values()].find(x => x.id === g.id); }
      if (!p) { if (g) tappade++; else r.fel(`hittar inte delen ”${r.t('Del')}” i åk ${a}. Skriv som på bladet Arbetsområden, till exempel ALG-4.`); } return p;
    };
    const satt = (f, n, v) => { if (v) ny[f][n] = v; else delete ny[f][n]; };

    varje('Per klass', ['Klass', 'Del', 'Provdatum'], r => {
      const k = klassAv(r.t('Klass')); if (!k) return gammalKlass(r.t('Klass')) ? undefined : r.fel(`klassen ”${r.t('Klass')}” finns inte på bladet Klasser.`);
      const datum = r.datum('Provdatum'), antal = r.tal('Antal lektioner', undefined), fore = r.tal('Extra buffert före', 0); if ([datum, antal, fore].includes(null)) return;
      if (!datum && antal === undefined && !fore && !nyDel.post.has(`${k.ak}|${r.t('Del')}`.toUpperCase())) return;
      const p = del(r, k.ak); if (!p) return; if (datum && p.typ !== 'prov') return r.fel('bara prov kan ha ett provdatum.'); if (datum && (datum < ny.fran || datum > ny.till)) return r.fel('provdatumet ligger utanför läsåret.');
      const g = ny.avvik[`${k.id}|${p.id}`] || {}, a = { ...(p.typ !== 'prov' && (r.finns('Antal lektioner') ? antal : g.antal) !== undefined ? { antal: r.finns('Antal lektioner') ? antal : g.antal } : {}), ...((r.finns('Extra buffert före') ? fore : g.fore) ? { fore: r.finns('Extra buffert före') ? fore : g.fore } : {}), ...(datum ? { datum } : {}) };
      satt('avvik', `${k.id}|${p.id}`, Object.keys(a).length ? a : null);
    });
    varje('Veckor', ['Måndag'], r => { const d = r.datum('Måndag'); if (d === null) return; if (!d) return r.fel('datumet för veckans måndag saknas.'); AK.forEach(a => { if (r.finns(`Åk ${a}`)) satt('kort', `ak${a}|${Flode.mandag(d)}`, r.kort(`Åk ${a}`, 60)); }); });
    const lekt = new Map(ny.klasser.map(k => [k, new Map(Flode.lektioner(ny, k).map(l => [`${l.datum}|${l.nyckel.split('|')[2]}`, l]))]));
    varje('Lektioner', ['Datum', 'Tid', 'Klass'], r => {
      const falt = [['Kort text', 60, 'kort'], ['Inställd', 60, 'installda'], ['Egen anteckning', 400, 'noter']].filter(([k]) => r.finns(k)), fullt = falt.some(([k]) => r.t(k));
      const d = r.datum('Datum'), tid = klocka(r.t('Tid')), k = klassAv(r.t('Klass')), typ = r.t('Grupp') ? valj(GRUPP, r.t('Grupp')) : ''; if (d === null) return;
      if (!d || !tid) return r.fel('datum och tid behövs.'); if (!k) { if (!gammalKlass(r.t('Klass'))) r.fel(`klassen ”${r.t('Klass')}” finns inte på bladet Klasser.`); else if (fullt) tappade++; return; }
      const sok = schema => (schema || []).filter(s => s.dag === Flode.veckodag(d) && s.tid === tid && (!typ || s.typ === typ)).map(s => lekt.get(k).get(`${d}|${s.id}`)).find(Boolean);
      const l = sok(k.schema) || sok(data.klasser.find(x => x.id === k.id)?.schema);      // tiden kan vara ändrad på bladet Klasser
      if (!l) { if (fullt) tappade++; return; }
      falt.forEach(([kol, max, f]) => { const t = r.kort(kol, max); if (f !== 'installda') return satt(f, l.nyckel, t); if (!t || lika(t, 'Nej')) delete ny.installda[l.nyckel]; else ny.installda[l.nyckel] = lika(t, 'Ja') ? '' : t; });
    });
    varje('Lektionsinnehåll', ['Årskurs', 'Del', 'Lektion'], r => {
      const a = akAv(r.t('Årskurs')); if (!a) return r.fel('årskursen ska vara 7, 8 eller 9.'); const x = /^halv/i.test(r.t('Lektion')) ? 'h' : /^([1-9]|1\d|20)(\.0+)?$/.test(r.t('Lektion')) ? String(+r.t('Lektion')) : ''; if (!x) return r.fel('lektionen ska vara ett nummer eller Halvklass.');
      if (!INNEHALL.some(([, n]) => r.t(n)) && !nyDel.post.has(`${a}|${r.t('Del')}`.toUpperCase())) return;
      const p = del(r, a); if (!p) return; const n = `${p.id}|${x}`, v = Object.fromEntries(INNEHALL.map(([f, k]) => [f, r.finns(k) ? r.kort(k, 2000) : ny.lektplan[n]?.[f]]).filter(([, t]) => t)); satt('lektplan', n, Object.keys(v).length ? v : null);
    });

    const refl = [], kvar = ny.reflektioner.filter(x => data.omraden.some(o => o.id === x.omr)), dolda = ny.reflektioner.filter(x => !kvar.includes(x));      // dolda står inte i filen
    if (varje('Reflektioner', ['Årskurs', 'Område', 'Reflektion'], r => {
      const a = akAv(r.t('Årskurs')); if (!a) return r.fel('årskursen ska vara 7, 8 eller 9.'); const text = r.kort('Reflektion', 1000); if (!text) return r.t('Reflektion') ? undefined : r.fel('texten under Reflektion saknas.');
      const p = r.t('Del') ? del(r, a) : null; if (r.t('Del') && !p) return; const harKod = o => o.ak === a && (lika(o.kod, r.t('Område')) || lika(o.namn, r.t('Område'))), o = ny.omraden.find(o => p ? o.poster.includes(p) : harKod(o));
      if (!o) return data.omraden.some(harKod) ? tappade++ : r.fel(`området ”${r.t('Område')}” finns inte i åk ${a}.`);
      const x = { omr: o.id, post: p?.id || '', ar: r.kort('Läsår', 7), klass: r.kort('Klass', 12), text, dela: lika(r.t('Dela'), 'Ja') };
      const i = [y => y.text === text, () => true].map(ok => kvar.findIndex(y => y.omr === x.omr && y.post === x.post && y.ar === x.ar && y.klass === x.klass && ok(y))).find(n => n >= 0), g = i === undefined ? null : kvar.splice(i, 1)[0];
      refl.push(g?.andras ? g : { id: g?.id || nyttId(), ...x, av: g?.av || '', andras: false });
    })) ny.reflektioner = [...refl, ...dolda];
    const finnsDel = x => ny.omraden.some(o => o.id === x.omr && o.poster.some(p => p.id === x.post)); ny.reflektioner.forEach(x => { if (x.post && !dolda.includes(x) && !finnsDel(x)) x.post = ''; });
    ny.utfall = ny.utfall.filter(x => post.has(x.post));

    if (!lasta && !fel.length) fel.push('Hittar inget av bladen, till exempel Arbetsområden eller Klasser. Exportera en fil härifrån och skriv i den.');
    if (tappade) varningar.push(`${tappade === 1 ? 'En rad' : `${tappade} rader`} hör till en klass, en lektion eller ett mål som inte längre finns och läses inte in.`);
    return { ny, fel, varningar, andringar: fel.length ? [] : andringar(data, ny) };
  }

  /* Skillnaden i klartext, för förhandsvisningen */
  function andringar(a, b) {
    const ut = [], sorterad = (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v, samma = (x, y) => JSON.stringify(x, sorterad) === JSON.stringify(y, sorterad), n = (antal, en, flera) => `${antal} ${antal === 1 ? en : flera}`;
    const lista = (f, vad, namn) => {
      const nya = b[f].filter(x => !a[f].some(y => y.id === x.id)), bort = a[f].filter(x => !b[f].some(y => y.id === x.id)), andrade = b[f].filter(x => { const y = a[f].find(z => z.id === x.id); return y && !samma(x, y); });
      [['nya', nya], ['borttagna', bort], ['ändrade', andrade]].forEach(([t, l]) => { if (l.length) ut.push(`${vad}, ${t}: ${l.map(namn).join(', ')}`); });
    };
    const karta = (f, en, flera) => { const c = [...new Set([...Object.keys(a[f]), ...Object.keys(b[f])])].filter(k => { const s = o => o === undefined ? '' : typeof o === 'object' ? JSON.stringify(Object.entries(o).sort()) : 'x' + o; return s(a[f][k]) !== s(b[f][k]); }).length; if (c) ut.push(n(c, en, flera)); };
    if (a.fran !== b.fran || a.till !== b.till) ut.push(`Läsåret: ${b.fran} till ${b.till}`);
    lista('omraden', 'Arbetsområden', o => `${o.namn} (åk ${o.ak})`); lista('klasser', 'Klasser', k => k.namn); lista('brott', 'Lov och annat', x => x.namn);
    if (!ut.length && ['omraden', 'klasser', 'brott'].some(f => !samma(a[f], b[f]))) ut.push('Ordningen är ändrad');
    karta('avvik', 'ändrat provdatum eller lektionsantal för en klass', 'ändrade provdatum eller lektionsantal för en klass'); karta('installda', 'ändrad inställd lektion', 'ändrade inställda lektioner');
    karta('kort', 'ändrad kort text', 'ändrade korta texter'); karta('lektplan', 'ändrat lektionsinnehåll', 'ändrade lektionsinnehåll'); karta('noter', 'ändrad egen anteckning', 'ändrade egna anteckningar');
    const medId = o => Object.fromEntries(o.reflektioner.map(x => [x.id, x])), ra = medId(a), rb = medId(b), c = [...new Set([...Object.keys(ra), ...Object.keys(rb)])].filter(k => !samma(ra[k] || 0, rb[k] || 0)).length; if (c) ut.push(n(c, 'ändrad reflektion', 'ändrade reflektioner'));
    return ut;
  }
  return { tillBlad, franBlad };
})();
if (typeof module !== 'undefined') module.exports = Planfil;
