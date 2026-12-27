/* Räkneregler: läser uttryck, vet vad som får räknas och varför något annat måste räknas först.
   Filen vet inget om sidan.

   Så skrivs ett uttryck:  12 + 3*4 - 2*5    (5 + 3)*2    2^3 + 4    {3 + 5|4 - 2} + 6   (bråk: {täljare|nämnare})

   Med bokstav:  3x + 2    3(x + 2)   Ett dolt gångertecken syns inte förrän x har bytts ut.

   Ett uttryck är en lista: tal, räknetecken, tal, räknetecken, tal ... Delarna är
     n = tal, p = parentes, f = bråk, w = potens, o = räknetecken (+ − ·), x = bokstaven x med värdet v
   Allt som går att räkna ut (räknetecken, bråkstreck, potens) har ett eget nummer, id. */
const Regler = (() => {

  /* ---------- Läsa ---------- */
  function las(text, x) {
    let i = 0, nr = 0;
    const s = text.replace(/\s+/g, '');
    const tal = () => { let t = ''; while (/\d/.test(s[i])) t += s[i++]; if (!t) throw new Error('Väntade ett tal i ' + text); return +t; };
    function del() {
      let d;
      if (s[i] === '(') { i++; d = { t: 'p', e: lista(')') }; }
      else if (s[i] === '{') { i++; const a = lista('|'), b = lista('}'); d = { t: 'f', id: nr++, a, b }; }
      else if (s[i] === 'x') { i++; d = { t: 'x', id: nr++, v: x }; }
      else d = { t: 'n', v: tal() };
      if (s[i] === '^') { i++; d = { t: 'w', id: nr++, b: d, x: tal() }; }
      return d;
    }
    function lista(slut) {
      const l = [del()];
      while (i < s.length && s[i] !== slut) {
        if (/[x(]/.test(s[i])) { l.push({ t: 'o', id: nr++, v: '·', dold: true }); l.push(del()); continue; }
        l.push({ t: 'o', id: nr++, v: { '+': '+', '-': '−', '*': '·' }[s[i++]] }); l.push(del()); }
      i++;
      return l;
    }
    return lista(undefined);
  }

  const arTal = d => d && d.t === 'n';
  const ensamt = l => l.length === 1 && arTal(l[0]);
  const kopia = l => JSON.parse(JSON.stringify(l));

  /* Går igenom allt som kan räknas ut: gor(del, listan den står i, platsen, djup, var) */
  function varje(l, gor, djup = 0, plats = '') {
    l.forEach((d, i) => {
      if (d.t === 'o' && !d.dold || d.t === 'x') gor(d, l, i, djup, plats);
      if (d.t === 'p') varje(d.e, gor, djup + 1, 'parentes');
      if (d.t === 'f') { varje(d.a, gor, djup + 1, 'brak'); varje(d.b, gor, djup + 1, 'brak'); gor(d, l, i, djup, plats); }
      if (d.t === 'w') { if (d.b.t === 'p') varje(d.b.e, gor, djup + 1, 'parentes'); if (d.b.t === 'x') gor(d.b, l, i, djup, plats); gor(d, l, i, djup, plats); }
    });
  }

  /* ---------- Får den här räknas nu? ----------
     Svaret är { ok: true, varde } eller { ok: false, skal: 'texten till eleven' }.
     Allt som är matematiskt riktigt godkänns, inte bara en enda ordning. */
  const nej = skal => ({ ok: false, skal });
  const vantar = d => ({
    p: 'Räkna ut parentesen först.',
    w: 'Räkna ut potensen först.',
    f: 'Räkna ut bråket först.'
  })[d.t];

  const harX = l => { let x; varje(l, d => { if (d.t === 'x') x = d; }); return x; };

  function prova(d, l, i, allt) {
    if (d.t === 'x') return { ok: true, varde: d.v, byt: true };
    const x = harX(allt); if (x) return nej(`Byt ut x mot ${x.v} först.`);
    if (d.t === 'w') return arTal(d.b) ? { ok: true, varde: d.b.v ** d.x } : nej('Räkna ut parentesen innan du tar potensen.');
    if (d.t === 'f') {
      const a = ensamt(d.a), b = ensamt(d.b);
      if (a && b) return { ok: true, varde: d.a[0].v / d.b[0].v };
      return nej(!a && !b ? 'Räkna ut täljaren och nämnaren först, var för sig.' : a ? 'Räkna ut nämnaren först.' : 'Räkna ut täljaren först.');
    }
    const v = l[i - 1], h = l[i + 1], fore = l[i - 2]?.v, efter = l[i + 2]?.v;
    if (d.v !== '·' && (fore === '·' || efter === '·')) return nej('Det finns en multiplikation bredvid. Den räknas före plus och minus.');
    if (!arTal(v)) return nej(vantar(v));
    if (!arTal(h)) return nej(vantar(h));
    if (d.v === '·') return { ok: true, varde: v.v * h.v };
    if (fore === '−') return nej(`Minustecknet framför ${v.v} gäller bara ${v.v}. Gå från vänster till höger.`);
    if (d.v === '+') return { ok: true, varde: v.v + h.v };
    if (v.v < h.v) return nej(`${v.v} − ${h.v} blir negativt. Gå från vänster till höger i stället.`);
    return { ok: true, varde: v.v - h.v };
  }

  function hitta(l, id) { let svar; varje(l, (d, i, n, djup, plats) => { if (d.id === id) svar = { d, l: i, i: n, djup, plats }; }); return svar; }
  function far(l, id) { const h = hitta(l, id); return prova(h.d, h.l, h.i, l); }

  /* ---------- Räkna ut en eller flera saker och få nästa rad ----------
     ids är ett nummer eller en lista. Nya tal märks med ny: true och av: numret på uträkningen. En parentes med bara ett tal kvar försvinner. */
  function rakna(l, ids) {
    return [].concat(ids).reduce((s, id, i) => raknaEn(s.rad, id, i > 0), { rad: l });
  }
  function raknaEn(l, id, behall) {
    const n = kopia(l), h = hitta(n, id), { varde } = prova(h.d, h.l, h.i, n), nytt = { t: 'n', v: varde, ny: true, av: id };
    if (!behall) (function stada(x) { x.forEach(d => { delete d.ny; if (d.e) stada(d.e); if (d.a) { stada(d.a); stada(d.b); } if (d.t === 'w') stada([d.b]); }); })(n);
    if (h.d.t === 'x') return { rad: byt(n), varde };
    if (h.d.t === 'o') h.l.splice(h.i - 1, 3, nytt); else h.l[h.i] = nytt;
    const platta = x => x.map(d => {
      if (d.t === 'p') { d.e = platta(d.e); return ensamt(d.e) ? d.e[0] : d; }
      if (d.t === 'f') { d.a = platta(d.a); d.b = platta(d.b); }
      if (d.t === 'w') [d.b] = platta([d.b]);
      return d;
    });
    return { rad: platta(n), varde };
  }

  /* Byter alla x mot talet och visar de dolda gångertecknen */
  const byt = l => l.map(d => {
    if (d.t === 'x') return { t: 'n', v: d.v, ny: true };
    if (d.t === 'o') delete d.dold;
    if (d.e) d.e = byt(d.e);
    if (d.a) { d.a = byt(d.a); d.b = byt(d.b); }
    if (d.t === 'w') [d.b] = byt([d.b]);
    return d;
  });

  const mojliga = l => { const ut = []; varje(l, (d, x, i, djup, plats) => { if (prova(d, x, i, l).ok) ut.push({ d, l: x, i, djup, plats }); }); return ut; };

  /* ---------- Vad mer kan räknas på samma rad? ----------
     Plus och minus är väggar: i 4 · 5 + 3 · 8 kan båda multiplikationerna räknas samtidigt.
     Plus och minus utanför parenteser räknas däremot en i taget, från vänster till höger. */
  const krockar = (a, b) => a.l === b.l && a.d.t === 'o' && b.d.t === 'o' && Math.abs(a.i - b.i) === 2;
  function fler(l, valda) {
    const m = mojliga(l), v = m.filter(a => valda.includes(a.d.id));
    return m.filter(a => !v.includes(a) && !v.some(b => krockar(a, b)) && (a.djup > 0 || a.d.t !== 'o' || a.d.v === '·')).map(a => a.d.id);
  }
  const krock = (l, id, valda) => { const m = mojliga(l), a = m.find(x => x.d.id === id); return m.some(b => valda.includes(b.d.id) && krockar(a, b)); };

  /* ---------- Nästa steg enligt räkneordningen, till ledtråden ---------- */
  function ledtrad(l) {
    const rang = m => m.djup * 10 + (m.d.t === 'w' ? 3 : m.d.t === 'f' || m.d.v === '·' ? 2 : 1);
    const m = mojliga(l).sort((a, b) => rang(b) - rang(a))[0];
    const text = m.d.t === 'x' ? `Byt ut x mot ${m.d.v}. Ett tal direkt framför x eller en parentes betyder gånger.`
      : m.plats === 'parentes' ? 'P kommer först: räkna inuti parentesen.'
      : m.plats === 'brak' ? 'P kommer först, och bråkstrecket fungerar som en parentes. Räkna ut täljaren och nämnaren var för sig.'
      : m.d.t === 'w' ? 'EMD före AS, och börja med exponenten. Den gäller bara talet den sitter på.'
      : m.d.t === 'f' || m.d.v === '·' ? 'EMD före AS: multiplikation och division räknas före plus och minus.'
      : 'Nu är bara AS kvar, plus och minus. Gå från vänster till höger.';
    return { id: m.d.id, text };
  }

  /* ---------- Vad gick fel när talet blev fel? ---------- */
  function felsvar(l, id, svar) {
    const { d, l: x, i } = hitta(l, id);
    if (d.t === 'w' && svar === d.b.v * d.x) return `${d.b.v} upphöjt till ${d.x} betyder ${Array(d.x).fill(d.b.v).join(' · ')}, inte ${d.b.v} · ${d.x}.`;
    if (d.t === 'o') {
      const a = x[i - 1].v, b = x[i + 1].v;
      const annat = { '+': a + b, '−': a - b, '·': a * b };
      for (const o in annat) if (o !== d.v && annat[o] === svar && annat[d.v] !== svar) return `Titta på räknetecknet en gång till. Det står ${{ '+': 'plus', '−': 'minus', '·': 'gånger' }[d.v]}.`;
    }
    return 'Inte riktigt, prova igen!';
  }

  /* ---------- Duger uttrycket? Alla tillåtna vägar ska ge hela tal mellan 1 och max, och inget delas med 1. ---------- */
  function duger(l, max = 100) {
    const ms = mojliga(l);
    if (!ms.length) return ensamt(l);
    return ms.every(m => { const { rad, varde } = rakna(l, m.d.id); return !(m.d.t === 'f' && m.d.b[0].v === 1) && Number.isInteger(varde) && varde >= 1 && varde <= max && duger(rad, max); });
  }

  return { las, rakna, far, mojliga, fler, krock, ledtrad, felsvar, duger, hitta, ensamt };
})();
if (typeof module !== 'undefined') module.exports = Regler;
