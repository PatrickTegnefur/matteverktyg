/* Läser, ritar och räknar ut uttryck, rad för rad. Vet inget om spelet eller sidan.
   Så skrivs ett uttryck:  3x + 2   2(x + 1)   {4x + 6|2} (bråk)   x^2 - y   -2x + 5
   Uträkningen följer skolans ordning P, EMD, AS. Allt som kan räknas samtidigt räknas på samma rad. */
const Uttryck = (() => {
  const tal = (v, insatt) => ({ typ: 'tal', v, insatt });

  function las(text) {
    const s = text.replace(/\s+/g, ''); let i = 0;
    function summa(slut) {
      const termer = [];
      while (i < s.length && !slut.includes(s[i])) {
        let t = 1; if (s[i] === '+' || s[i] === '-') t = s[i++] === '-' ? -1 : 1;
        const n = term();
        // Ett minustecken längst fram hör till talet: −2x är −2 gånger x
        if (t < 0 && !termer.length) { const f = n.typ === 'gånger' ? n.delar[0] : n; if (f.typ !== 'tal') throw Error('Skriv ett tal efter minustecknet: ' + text); f.v = -f.v; t = 1; }
        termer.push({ t, n });
      }
      return termer.length === 1 ? termer[0].n : { typ: 'summa', termer };
    }
    function term() {
      const delar = [];
      while (i < s.length && !'+-)|}'.includes(s[i])) {
        let n;
        if (/\d/.test(s[i])) { let d = ''; while (/\d/.test(s[i] || '')) d += s[i++]; n = tal(+d); }
        else if (s[i] === '(') { i++; n = { typ: 'parentes', n: summa(')') }; i++; }
        else if (s[i] === '{') { i++; const a = summa('|'); i++; const b = summa('}'); i++; n = { typ: 'bråk', a, b }; }
        else if (/[a-z]/.test(s[i])) n = { typ: 'var', namn: s[i++] };
        else throw Error('Förstår inte: ' + text);
        if (s[i] === '^') { i++; n = { typ: 'potens', n, e: +s[i++] }; }
        delar.push(n);
      }
      return delar.length === 1 ? delar[0] : { typ: 'gånger', delar };
    }
    return summa('');
  }

  /* Bygger om uttrycket: f anropas för varje del, inifrån och ut */
  const barn = (n, f) => n.typ === 'summa' ? { ...n, termer: n.termer.map(x => ({ t: x.t, n: f(x.n) })) } : n.typ === 'gånger' ? { ...n, delar: n.delar.map(f) }
    : n.typ === 'parentes' || n.typ === 'potens' ? { ...n, n: f(n.n) } : n.typ === 'bråk' ? { ...n, a: f(n.a), b: f(n.b) } : n;
  const satt = (n, v) => n.typ === 'var' ? tal(v[n.namn], true) : barn(n, x => satt(x, v));
  const ar = n => n.typ === 'tal';

  function varde(n, v) {
    const f = x => varde(x, v);
    return ar(n) ? n.v : n.typ === 'var' ? v[n.namn] : n.typ === 'summa' ? n.termer.reduce((s, x) => s + x.t * f(x.n), 0) : n.typ === 'gånger' ? n.delar.reduce((p, x) => p * f(x), 1)
      : n.typ === 'parentes' ? f(n.n) : n.typ === 'potens' ? f(n.n) ** n.e : f(n.a) / f(n.b);
  }

  /* En rad i uträkningen. Bara det som är färdigt inuti räknas ut. */
  function rad(n) {
    if (ar(n)) return n;
    if (n.typ === 'summa' && n.termer.every(x => ar(x.n))) {
      if (n.termer.some((x, i) => i && x.n.v < 0)) return { ...n, termer: n.termer.map((x, i) => i && x.n.v < 0 ? { t: -x.t, n: tal(-x.n.v) } : x) };   // 5 − (−6) blir 5 + 6
      return tal(varde(n));
    }
    if (n.typ === 'gånger' && n.delar.every(ar) || n.typ === 'potens' && ar(n.n) || n.typ === 'bråk' && ar(n.a) && ar(n.b)) return tal(varde(n));
    if (n.typ === 'parentes') { const m = rad(n.n); return ar(m) ? m : { ...n, n: m }; }
    return barn(n, rad);
  }
  /* Alla rader från insatta värden till svaret */
  function losning(n, v) {
    const ut = [satt(n, v)];
    while (!ar(ut[ut.length - 1])) ut.push(rad(ut[ut.length - 1]));
    return ut;
  }

  /* Förenklar ett uttryck med bara x, till exempel 3x + 2 + x − 1 till 4x + 1 */
  function forenkla(n) {
    const m = varde(n, { x: 0 }), k = varde(n, { x: 1 }) - m;
    const x = k === 0 ? '' : k === 1 ? 'x' : k === -1 ? '-1x' : k + 'x';
    if (k < 0 && m > 0) return las(`${m} - ${k === -1 ? '' : -k}x`);
    return las(!x ? String(m) : !m ? x : `${x} ${m < 0 ? '-' : '+'} ${Math.abs(m)}`);
  }

  const siffra = v => (v < 0 ? '−' : '') + Math.abs(v);
  /* Negativa tal får parentes, utom när de står först och inte är insatta */
  function html(n, forst = true) {
    switch (n.typ) {
      case 'tal': return n.v < 0 && (n.insatt || !forst) ? `(${siffra(n.v)})` : siffra(n.v);
      case 'var': return `<i>${n.namn}</i>`;
      case 'summa': return n.termer.map((x, i) => (i ? (x.t < 0 ? ' − ' : ' + ') : '') + html(x.n, forst && !i)).join('');
      case 'gånger': { const bokstav = JSON.stringify(n).includes('"var"'); return n.delar.map((x, i) => html(x, forst && !i)).join(bokstav ? '' : ' · '); }
      case 'parentes': return `(${html(n.n)})`;
      case 'potens': return `${html(n.n, false)}<sup>${n.e}</sup>`;
      case 'bråk': return `<span class="pt-brak"><span>${html(n.a)}</span><span>${html(n.b)}</span></span>`;
    }
  }
  return { las, varde, losning, forenkla, html, siffra };
})();
if (typeof module !== 'undefined') module.exports = Uttryck;
