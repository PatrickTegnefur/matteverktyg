/* Bilderna: rektangeln som visar ett knep, och kartan över vad eleven kan. */
const Bild = (() => {
  const brak = (t, n) => `<span class="pt-brak"><span>${t}</span><span>${n}</span></span>`;
  /* a rader med b rutor i varje. Delen som är lättast att räkna är turkos, resten gul. Streckade rutor ska inte vara med. */
  function rektangel(a, b) {
    const k = Tal.knep(a, b), S = 22, bort = k.typ === 'minus' || k.typ === 'halva', n = bort ? 10 : k.n;
    const rader = k.forst ? n : a, kol = k.forst ? b : n, ut = [];
    for (let r = 0; r < rader; r++) for (let c = 0; c < kol; c++) {
      const i = k.forst ? r : c, klass = bort ? (i < k.n ? 'ar-a' : 'ar-bort') : k.typ === 'plus' && i >= k.x ? 'ar-b' : 'ar-a';
      ut.push(`<rect x="${c * S}" y="${r * S}" width="${S}" height="${S}" class="${klass}"/>`);
    }
    // Texten vid varje del, till exempel 5 · 8. Under bilden när delarna står bredvid varandra, annars till höger.
    const etikett = (fran, antal, t) => k.forst ? `<text x="${kol * S + 10}" y="${(fran + antal / 2) * S + 6}">${t}</text>` : `<text x="${antal > 2 ? (fran + antal / 2) * S : fran * S + 2}" y="${rader * S + 21}"${antal > 2 ? ' text-anchor="middle"' : ''}>${t}</text>`;
    const g = x => k.forst ? `${x} · ${b}` : `${a} · ${x}`, delar = k.typ === 'plus' ? [[0, k.x], [k.x, k.y]] : bort ? [[0, k.n], [k.n, 10 - k.n]] : [[0, n]];
    ut.push(...delar.map(([f, x], i) => etikett(f, x, bort && i ? `<tspan class="ar-minus">− ${g(x)}</tspan>` : g(x))));
    const grans = k.typ === 'inget' ? 0 : delar[1][0] * S;
    if (grans) ut.push(`<path class="grans" d="${k.forst ? `M0 ${grans}H${kol * S}` : `M${grans} 0V${rader * S}`}"/>`);
    const v = kol * S + (k.forst ? 78 : delar.length > 1 && delar[1][1] === 1 ? 34 : 4), h = rader * S + (k.forst ? 4 : 30);
    return `<svg class="rektangel" viewBox="-2 -2 ${v} ${h}" style="--b:${v};--h:${h}" role="img" aria-label="${a} rader med ${b} rutor. ${k.namn}.">${ut.join('')}</svg>`;
  }

  /* Kartan: talen 2 till 10. Ett par som sitter visar sitt svar. */
  const NIVA = ['ny', 'ova', 'vag', 'sitter'], NAMN = { sitter: 'Sitter', vag: 'På väg', ova: 'Öva', ny: 'Inte provad' };
  const niva = post => NIVA[Math.min(3, post?.n || 0)];
  function karta(fakta) {
    let ut = '<span class="kh">·</span>';
    for (let c = 2; c <= 10; c++) ut += `<span class="kh">${c}</span>`;
    for (let r = 2; r <= 10; r++) { ut += `<span class="kh">${r}</span>`; for (let c = 2; c <= 10; c++) { const n = niva(fakta[Tal.par(r, c)]); ut += `<span class="kc ar-${n}">${n === 'sitter' ? r * c : ''}</span>`; } }
    const s = summa(fakta);
    return `<div class="kartan" role="img" aria-label="${s.sitter} av 45 sitter, ${s.vag} är på väg, ${s.ova} att öva och ${s.ny} inte provade">${ut}</div>`;
  }
  function summa(fakta) { const s = { sitter: 0, vag: 0, ova: 0, ny: 0 }; Tal.ALLA.forEach(p => s[niva(fakta[p])]++); return s; }
  const forklaring = fakta => { const s = summa(fakta); return Object.keys(NAMN).map(k => `<li><span class="kc ar-${k}" aria-hidden="true"></span>${NAMN[k]} <b>${s[k]}</b></li>`).join(''); };
  return { brak, rektangel, karta, summa, forklaring, NAMN, niva };
})();
