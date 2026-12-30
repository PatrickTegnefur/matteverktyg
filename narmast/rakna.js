/* Räknar ut lärarens tal i en uppställning på griffeltavlan. Alla steg, frågor och felsvar kommer från verktyget Uppställningar. */
const Rakna = (() => {
  const NAMN = ['tusendel', 'hundradel', 'tiondel', 'ental', 'tiotal', 'hundratal', 'tusental', 'tiotusental', 'hundratusental'], HELA = NAMN.slice(3);

  /* Vilka rutor som finns, eller null när talen inte går att ställa upp (tre siffror gånger tre siffror, eller gånger noll) */
  function uppgift(r, rader) {
    const [a, b] = Spel.talen(rader), stor = Math.max(a, b), liten = Math.min(a, b);
    if (r.tecken === '+') return Uppstallning.add(...Spel.talen(rader));
    if (r.tecken === '−') return Uppstallning.sub(stor, liten, { fraga: false });
    return liten && liten < 100 ? Uppstallning.mul(stor, liten) : null;
  }
  const kan = (r, rader) => r.tal > 1 && !!uppgift(r, rader);
  const steg = (r, rader, gjort) => uppgift(r, rader).steg[gjort];
  const klar = (r, rader, gjort) => { const u = uppgift(r, rader); return !u || gjort >= u.steg.length; };

  /* Med decimaler flyttas talsorterna: det som Uppställningar kallar ental är till exempel hundradelar */
  function text(r, t) {
    if (r.dec) t = t.replace(/(\d+|många|inga|färre) ?(hundratusental|tiotusental|tusental|hundratal|tiotal|ental)(?!en)|(hundratusental|tiotusental|tusental|hundratal|tiotal|ental)/gi, (hel, fore, flera, ett) => {
      const ord = flera || ett, ny = NAMN[HELA.indexOf(ord.toLowerCase()) + 3 - r.dec], n = /del$/.test(ny) && fore && fore !== '1' ? ny + 'ar' : ny;
      return (fore ? fore + ' ' : '') + (ord[0] === ord[0].toUpperCase() ? n[0].toUpperCase() + n.slice(1) : n);
    });
    return t.replace(/ ([·−+=]) /g, '\u00a0$1\u00a0');
  }

  const plats = (r, c, bredd = 1) => `grid-area:${r + 1}/${c + 1}/span 1/span ${bredd}`;
  function html(r, rader, gjort) {
    const u = uppgift(r, rader), svar = Spel.resultat(r, rader);
    if (!u) return `<div class="plan"><div class="yta"><p class="bararesultat">${Spel.talen(rader).map(t => Spel.skriv(t, r.dec)).join(` ${r.tecken} `)} = <b>${Spel.skriv(svar, r.dec)}</b></p></div></div>`;
    const klara = u.steg.slice(0, gjort), nu = u.steg[gjort], strukna = new Set(klara.flatMap(s => (s.stryk || []).map(String))), ut = [], minne = s => s.minne || u.sort === 'sub' && s.r < 2;
    const siffra = (s, v, mer = '') => ut.push(`<span class="siffra${strukna.has(`${s.r},${s.c}`) ? ' struken' : ''}${mer}" style="${plats(s.r, s.c)}">${v}</span>`);
    u.fast.forEach(s => siffra(s, s.t));
    u.streck.forEach(s => ut.push(`<span class="linjen" style="${plats(s.r, s.c, s.antal)}"></span>`));
    klara.forEach((s, i) => { siffra(s, s.v, (minne(s) ? ' liten' : ' svarssiffra') + (i === gjort - 1 ? ' ny' : '')); if (s.ny) siffra(s.ny, s.ny.t, ' liten'); });
    if (nu) { ut.push(`<span class="siffra tom${minne(nu) ? ' liten' : ''}" style="${plats(nu.r, nu.c)}"></span>`); (nu.ser || []).forEach(g => ut.push(`<span class="ring" style="grid-area:${g.r + 1}/${g.c + 1}/${g.r2 + 2}/${g.c2 + 2}"></span>`)); }
    /* Decimaltecknet står mellan talsorterna. Nollor fylls i när ett tal börjar efter decimaltecknet. */
    if (r.dec) {
      const C = u.fast[0].c, rad = u.svar[0].r, tal = u.tal.map((t, i) => [u.fast[0].r + i, t]); if (!nu) tal.push([rad, Math.abs(svar)]);
      tal.forEach(([rr, t]) => { for (let p = String(t).length; p <= r.dec; p++) siffra({ r: rr, c: C - p }, 0, rr === rad ? ' svarssiffra' : ''); ut.push(`<span class="kommat" style="${plats(rr, C - r.dec)}">,</span>`); });
    }
    const minus = svar < 0 ? `<p class="minus">${nu ? 'Det övre talet var minst. Vi räknar det större minus det mindre och sätter ett minustecken på svaret.' : `Svaret är ${Spel.skriv(svar, r.dec)}.`}</p>` : '';
    return `<div class="plan">${minus}<div class="yta"><div class="uppst" style="--rader:${u.rader};--kol:${u.kol}">${ut.join('')}</div></div></div>`;
  }
  function panel(r, rader, { gjort, fel }) {
    const s = steg(r, rader, gjort);
    return `<p class="fraga${fel ? ' ar-fel' : ''}">${fel || text(r, s.fraga)}</p><div class="siffror">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button type="button" data-gor="siffra" data-v="${n}">${n}</button>`).join('')}</div>
      <div class="knapprad"><button type="button" class="kritknapp tom" data-gor="fyll">Fyll i siffran</button></div><button type="button" class="lank" data-gor="andra">Ändra rutorna</button>`;
  }
  return { kan, steg, klar, text, html, panel };
})();
