/* Räkneregler: läser uttryck, vet vad som får räknas och varför något annat måste räknas först.
   Filen vet inget om sidan.

   Så skrivs ett uttryck:  12 + 3*4 - 2*5    (5 + 3)*2    2^3 + 4    {3 + 5|4 - 2} + 6   (bråk: {täljare|nämnare})

   Ett uttryck är en lista: tal, räknetecken, tal, räknetecken, tal ... Delarna är
     n = tal, p = parentes, f = bråk, w = potens, o = räknetecken (+ − ·)
   Allt som går att räkna ut (räknetecken, bråkstreck, potens) har ett eget nummer, id. */
const Regler = (() => {

  /* ---------- Läsa ---------- */
  function las(text) {
    let i = 0, nr = 0;
    const s = text.replace(/\s+/g, '');
    const tal = () => { let t = ''; while (/\d/.test(s[i])) t += s[i++]; if (!t) throw new Error('Väntade ett tal i ' + text); return +t; };
    function del() {
      let d;
      if (s[i] === '(') { i++; d = { t: 'p', e: lista(')') }; }
      else if (s[i] === '{') { i++; const a = lista('|'), b = lista('}'); d = { t: 'f', id: nr++, a, b }; }
      else d = { t: 'n', v: tal() };
      if (s[i] === '^') { i++; d = { t: 'w', id: nr++, b: d, x: tal() }; }
      return d;
    }
    function lista(slut) {
      const l = [del()];
      while (i < s.length && s[i] !== slut) { l.push({ t: 'o', id: nr++, v: { '+': '+', '-': '−', '*': '·' }[s[i++]] }); l.push(del()); }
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
      if (d.t === 'o') gor(d, l, i, djup, plats);
      if (d.t === 'p') varje(d.e, gor, djup + 1, 'parentes');
      if (d.t === 'f') { varje(d.a, gor, djup + 1, 'brak'); varje(d.b, gor, djup + 1, 'brak'); gor(d, l, i, djup, plats); }
      if (d.t === 'w') { if (d.b.t === 'p') varje(d.b.e, gor, djup + 1, 'parentes'); gor(d, l, i, djup, plats); }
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

  function prova(d, l, i) {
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
  function far(l, id) { const h = hitta(l, id); return prova(h.d, h.l, h.i); }

  /* ---------- Räkna ut en sak och få nästa rad ----------
     Det nya talet märks med ny: true. En parentes med bara ett tal kvar försvinner. */
  function rakna(l, id) {
    const n = kopia(l), h = hitta(n, id), { varde } = prova(h.d, h.l, h.i), nytt = { t: 'n', v: varde, ny: true };
    (function stada(x) { x.forEach(d => { delete d.ny; if (d.e) stada(d.e); if (d.a) { stada(d.a); stada(d.b); } if (d.t === 'w') stada([d.b]); }); })(n);
    if (h.d.t === 'o') h.l.splice(h.i - 1, 3, nytt); else h.l[h.i] = nytt;
    const platta = x => x.map(d => {
      if (d.t === 'p') { d.e = platta(d.e); return ensamt(d.e) ? d.e[0] : d; }
      if (d.t === 'f') { d.a = platta(d.a); d.b = platta(d.b); }
      if (d.t === 'w') [d.b] = platta([d.b]);
      return d;
    });
    return { rad: platta(n), varde };
  }

  const mojliga = l => { const ut = []; varje(l, (d, x, i, djup, plats) => { if (prova(d, x, i).ok) ut.push({ d, i, djup, plats }); }); return ut; };

  /* ---------- Nästa steg enligt räkneordningen, till ledtråden ---------- */
  function ledtrad(l) {
    const rang = m => m.djup * 10 + (m.d.t === 'w' ? 3 : m.d.t === 'f' || m.d.v === '·' ? 2 : 1);
    const m = mojliga(l).sort((a, b) => rang(b) - rang(a))[0];
    const text = m.plats === 'parentes' ? 'P kommer först: räkna inuti parentesen.'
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

  return { las, rakna, far, mojliga, ledtrad, felsvar, duger, hitta, ensamt };
})();
if (typeof module !== 'undefined') module.exports = Regler;
