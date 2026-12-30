/* Greedy Pig: klasslistan. Läser klasserna från lärarverktygen (samma webbläsare) men ändrar aldrig något där.
   Inklistrade namn ligger i sessionStorage och försvinner när fliken stängs. Inget skickas någonstans. */
const Klass = (() => {
  const las = (n, annars) => { try { return JSON.parse(localStorage.getItem(n)) ?? annars; } catch { return annars; } }, idag = () => new Date().toLocaleDateString('sv-SE'), EGNA = 'pm-gris-namn';
  /* Klasser och halvklasser, i samma ordning som i lärarverktygen (se lararverktyg/gemensamt/klasser.js) */
  function alla() {
    const l = las('lv-klasser', []); if (!Array.isArray(l)) return [];
    return l.filter(k => !k.av && Array.isArray(k.elever)).flatMap(k => [k, ...l.filter(g => g.av === k.id && Array.isArray(g.idn)).map(g => ({ id: g.id, namn: g.namn, elever: k.elever.filter(e => g.idn.includes(e.id)) }))]).filter(k => k.elever.length);
  }
  const aktiv = () => las('lv-aktiv-klass', null);
  const borta = () => { const b = las('lv-borta', {}); return new Set(b.datum === idag() ? b.elever || [] : []); };
  /* Förnamnet räcker på tavlan. Heter två lika får de så många bokstäver ur efternamnet som behövs. */
  function korta(namn) {
    const d = namn.map(n => { const o = n.replace(/^([^,]+), *([^,]+)$/, '$2 $1').trim().split(/\s+/); return { f: o[0], e: o.length > 1 ? o[o.length - 1] : '' }; });
    return d.map((a, i) => { const lika = d.filter((b, j) => j !== i && b.f.toLowerCase() === a.f.toLowerCase()); if (!lika.length || !a.e) return a.f; let n = 1; while (n < a.e.length && lika.some(b => b.e.slice(0, n).toLowerCase() === a.e.slice(0, n).toLowerCase())) n++; return `${a.f} ${a.e.slice(0, n)}`; });
  }
  const tolka = t => t.split(/\r?\n/).map(r => r.replace(/^\s*\d+[.)]?\s+/, '').replace(/\t/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 40);
  const egna = () => { try { return sessionStorage.getItem(EGNA) || ''; } catch { return ''; } }, spara = t => { try { sessionStorage.setItem(EGNA, t); } catch { /* privat fönster */ } };
  return { alla, aktiv, borta, korta, tolka, egna, spara };
})();
if (typeof module !== 'undefined') module.exports = Klass;
