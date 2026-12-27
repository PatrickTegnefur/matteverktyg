/* Algebra: samla termer och multiplicera in en positiv faktor i en parentes.
   Filen vet inget om sidan. Uttryck skrivs som  3x + 5 + 2x   och   3(x + 2) + 4

   Ett uttryck är en lista av termer. s är tecknet framför (1 eller −1).
     vanlig term:  { s, k, x }         k = talet, x = true om det är en x-term
     parentes:     { s, f, inre }      f = faktorn, inre = termerna i parentesen
     produkt:      { s, f, k, x }      faktorn gånger en term, inte uträknad än */
const Algebra = (() => {
  function las(text) {
    const s = text.replace(/\s+/g, ''); let i = 0;
    function termer(slut) {
      const ut = [];
      while (i < s.length && s[i] !== slut) {
        let tecken = 1; if (s[i] === '+' || s[i] === '-') tecken = s[i++] === '-' ? -1 : 1;
        let t = ''; while (/\d/.test(s[i])) t += s[i++];
        const k = t ? +t : 1;
        if (s[i] === '(') { i++; const inre = termer(')'); i++; ut.push({ s: tecken, f: k, inre }); }
        else { const x = s[i] === 'x'; if (x) i++; ut.push({ s: tecken, k, x }); }
      }
      return ut;
    }
    return termer();
  }
  const sort = t => t.inre ? 'parentes' : t.f ? 'produkt' : 'term';
  const namn = t => t.x ? (t.k === 1 ? 'x' : t.k + 'x') : String(t.k);
  const medTecken = t => (t.s < 0 ? '−' : '') + namn(t);
  const rena = l => l.map(({ ny, av, produkt, ...t }) => t);

  /* Slå ihop term i och j. Svaret hamnar där den första stod. varde har tecknet med. */
  function sla(l, i, j) {
    [i, j] = [Math.min(i, j), Math.max(i, j)];
    const a = l[i], b = l[j];
    if (a.x !== b.x) return { ok: false, skal: `${medTecken(a)} och ${medTecken(b)} är olika sorter och kan inte bli en term. Samla x-termer för sig och tal för sig.` };
    const sum = a.s * a.k + b.s * b.k, rad = rena(l);
    rad[i] = { s: Math.sign(sum), k: Math.abs(sum), x: a.x, ny: true }; rad.splice(j, 1);
    return { ok: true, varde: sum, rad };
  }
  /* Flera saker på samma rad. grupper är par av termer att slå ihop, eller ensamma produkter att räkna ut.
     Varje nytt tal märks med av: gruppens nummer. */
  function flera(l, grupper) {
    const rad = rena(l), bort = [], varden = grupper.map((g, nr) => {
      const [i, j] = [...g].sort((a, b) => a - b), svar = g.length > 1 ? sla(l, i, j) : rakna(l, i);
      rad[i] = { ...svar.rad[i], av: nr }; if (g.length > 1) bort.push(j);
      return svar.varde;
    });
    return { rad: rad.filter((_, i) => !bort.includes(i)), varden };
  }
  /* Multiplicera in: 3(x + 2) blir 3 · x + 3 · 2 */
  function in_(l, i) {
    const p = l[i], rad = rena(l);
    rad.splice(i, 1, ...p.inre.map(t => ({ s: p.s * t.s, f: p.f, k: t.k, x: t.x, ny: true })));
    return rad;
  }
  function rakna(l, i) {
    const p = l[i], rad = rena(l);
    rad[i] = { s: p.s, k: p.f * p.k, x: p.x, ny: true, produkt: true };
    return { varde: p.f * p.k, rad };
  }
  const klar = l => l.every(t => sort(t) === 'term') && l.filter(t => t.x).length < 2 && l.filter(t => !t.x).length < 2;

  function par(l) { const ut = []; l.forEach((a, i) => l.forEach((b, j) => { if (j > i && sort(a) === 'term' && sort(b) === 'term' && a.x === b.x) ut.push([i, j]); })); return ut; }

  /* plats: numren på termerna som markeras vid andra ledtråden */
  function ledtrad(l) {
    const p = l.findIndex(t => t.inre), m = l.findIndex(t => sort(t) === 'produkt');
    if (p >= 0) return { text: `${l[p].f} ska multipliceras med varje term i parentesen.`, inre: true };
    if (m >= 0) return { text: 'Räkna ut multiplikationerna, en i taget.', plats: [m] };
    return { text: 'Samla x-termer för sig och tal för sig. Tecknet framför följer med termen.', plats: par(l)[0] };
  }
  function felsvar(l, val, svar) {
    if (val.length === 1) { const t = l[val[0]]; return svar === t.f + t.k ? 'Det står gånger, inte plus.' : 'Inte riktigt, prova igen!'; }
    const [a, b] = val.map(i => l[i]), ratt = a.s * a.k + b.s * b.k;
    if (svar === -ratt) return 'Talet stämmer, men vilket tecken ska termen ha?';
    if (a.s !== b.s && Math.abs(svar) === a.k + b.k) return `Det står minus framför ${namn(a.s < 0 ? a : b)}.`;
    if (a.x && (a.k === 1 || b.k === 1) && Math.abs(svar - ratt) === 1) return 'Kom ihåg att x är samma sak som 1x.';
    return 'Inte riktigt, prova igen!';
  }

  /* Duger uttrycket? Ingen väg får ge noll eller stora tal. En term får bli negativ, som i 10x − 2,
     men uttrycket ska inte börja med ett minustecken. */
  function duger(l) {
    const okTerm = (t, i) => t.k > 0 && t.k <= 100 && !(i === 0 && t.s < 0);
    if (!l.every((t, i) => t.inre ? true : okTerm(t, i))) return false;
    const p = l.findIndex(t => t.inre); if (p >= 0) return duger(in_(l, p));
    const m = l.findIndex(t => sort(t) === 'produkt'); if (m >= 0) return duger(rakna(l, m).rad);
    return par(l).every(([i, j]) => { const sum = l[i].s * l[i].k + l[j].s * l[j].k; return sum !== 0 && duger(sla(l, i, j).rad); });
  }
  return { las, sort, namn, medTecken, sla, flera, in: in_, rakna, klar, par, ledtrad, felsvar, duger };
})();
if (typeof module !== 'undefined') module.exports = Algebra;
