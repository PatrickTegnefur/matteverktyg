/* Ritar en lösning från rakna.js: raderna på papperet och staplarna. Används av övningen, arbetsbladen och startsidan. Vet inget om sidan.
   gjort = antal steg som är klara. Allt som kommer senare tar redan plats men syns inte, så att papperet inte hoppar. */
const Visning = (() => {
  /* nu: texten i rutan som ska fyllas i (null = ingen ruta). ser: talen som markeras i gult. senast: steget som nyss skrevs. */
  /* tomma: allt eleven räknar ut blir tomma rutor (arbetsbladen). bara: de bitar som ska ritas, utan rader. */
  function ritare(gjort, { nu = null, ser = [], senast = -1, tomma = false } = {}) {
    const dold = fran => gjort < fran ? ' ar-dold' : '', TOM = '<span class="tal ar-tom"></span>';
    const tal = q => {
      if (typeof q === 'string') return `<i class="gg">${q}</i>`;
      if (tomma) return q.i >= 0 || q.blank ? TOM : `<span class="tal">${q.v}</span>`;
      const ruta = q.i === gjort && nu !== null ? `<span class="tal ar-tom ar-nu">${nu || '&nbsp;'}</span>`
        : `<span class="tal${q.i >= gjort ? ' ar-dold' : ''}${q.i >= 0 ? ' ar-skriven' : ''}${q.i >= 0 && q.i === senast ? ' ar-senast' : ''}${ser.includes(q.id) ? ' ar-ser' : ''}${q.hop ? ' ar-hop' : ''}${q.stryk < gjort ? ` ar-struket ar-par${q.par}` : ''}">${q.v}</span>`;
      return q.ny ? `<span class="medny ar-par${q.par}">${tal(q.ny)}${ruta}</span>` : ruta;
    };
    const lista = t => t.map(tal).join('');
    const bit = b => {
      const d = dold(b.fran);
      switch (b.typ) {
        case 'tecken': return `<span class="tk${d}">${b.t}</span>`;
        case 'not': return tomma && b.par ? '' : `<span class="not${b.text === 'och' ? ' ar-och' : ''}${d}"><span>${b.text}</span> ${lista(b.t)}</span>`;
        case 'ord': return `<span class="ord${d}">${lista(b.t)} ${b.text}</span>`;
        case 'tal': return `<span class="hel${d}">${lista(b.t)}</span>`;
        case 'stor': return `<span class="stor${d}"><span>${b.t.map(bit).join('')}</span><span>${b.n.map(bit).join('')}</span></span>`;
        default: return `${b.h ? `<span class="hel${d}">${lista(b.h)}</span>` : ''}<span class="bb${d}"><span>${lista(b.t)}</span><span>${lista(b.n)}</span></span>`;
      }
    };
    return { bit, rad: r => `<div class="brad${dold(r.lik ?? r.bitar[0].fran)}"><span class="tk lik">${r.lik === undefined ? '' : '='}</span>${r.bitar.map(bit).join('')}</div>` };
  }
  const rader = (L, gjort, val) => L.rader.map(ritare(gjort, val).rad).join('');
  /* Bara uppgiften, utan noter */
  const uppgiften = u => Rakna.losning(u).rader[0].bitar.filter(b => b.typ !== 'not').map(b => b.typ === 'brak' ? { ...b, t: b.t.map(({ v }) => ({ v, i: -1 })), n: b.n.map(({ v }) => ({ v, i: -1 })) } : b).slice(0, u.sort === 'div' ? 1 : 3).map(ritare(0).bit).join('');

  const SVG = (hojd, text, inne) => `<svg class="staplar" viewBox="0 0 324 ${hojd}" role="img" aria-label="${text}">${inne}</svg>`;
  /* Bilden till uppgiften, eller null när det inte finns någon som hjälper */
  function bild(u, L, gjort, alt) {
    if (u.sort === 'as') return staplar(u, L, gjort);
    if (alt) return null;      // den generella vägen räknar man, den ritar man inte
    const efter = id => { const i = L.steg.findIndex(s => s.id === id); return i >= 0 && gjort > i; };
    const [t1, n1] = u.A, [t2, n2] = u.C, H = 30;
    /* En rad med hela som är delade i lika delar. farg(q) är färgen på del q. */
    const hela = (y, antal, delar, farg, { bredd = 320, syns = true, grupp = 0 } = {}) => {
      const l = bredd / antal, d = l / delar, x = v => +(2 + v).toFixed(1); let ut = '', p = '', g = '';
      for (let q = 0; q < antal * delar; q++) { const f = farg(q); ut += `<rect class="${f || 'papp'}" x="${x(q * d)}" y="${y}" width="${d.toFixed(2)}" height="${H}"/>`; if (q % delar) p += `M${x(q * d)} ${y}v${H}`; if (grupp && q % grupp === 0) g += `M${x(q * d + 3)} ${y + H + 3}v5H${x((q + grupp) * d - 3)}v-5`; }
      return `<g${syns ? '' : ' class="ar-dold"'}>${ut}<path class="tunn" d="${p}"/>${Array.from({ length: antal }, (_, i) => `<rect class="ram" x="${x(i * l)}" y="${y}" width="${l}" height="${H}"/>`).join('')}<path class="klam" d="${g}"/></g>`;
    };
    const vaxla = k => q => Math.floor(q / k) % 2 ? 'ar-b' : 'ar-a';
    switch (u.metod) {
      case 'antal': return SVG(74, 'Bråket en gång, och lika många gånger som uppgiften säger', hela(2, 1, n2, q => q < t2 && 'ar-a') + hela(40, 1, n2, q => q < t1 * t2 && vaxla(t2)(q), { syns: efter('z') }));
      case 'helhet': { const d = 320 / n1; return SVG(66, 'Helheten delad i lika stora delar', hela(24, 1, n1, q => efter('z') ? q < t1 && 'ar-a' : q < 1 && efter('e') && 'ar-a') + `<path class="klam" d="M4 20v-5H320v5"/><text x="162" y="11">${u.b[0]}</text>` + (efter('e') ? Array.from({ length: n1 }, (_, q) => `<text x="${(2 + (q + .5) * d).toFixed(1)}" y="45">${L.q}</text>`).join('') : '')); }
      case 'rakt': {
        if (t1 >= n1 || t2 >= n2) return null;
        const W = 200, h = 96, k = W / n2, r = h / n1, delad = efter('z'), p = Array.from({ length: n2 - 1 }, (_, i) => `M${(2 + (i + 1) * k).toFixed(1)} 2v${h}`).join(''), q = Array.from({ length: n1 - 1 }, (_, i) => `M2 ${(2 + (i + 1) * r).toFixed(1)}h${W}`).join('');
        return SVG(h + 4, 'En hel som först delas åt ena hållet och sedan åt det andra', `<rect class="papp" x="2" y="2" width="${W}" height="${h}"/><rect class="ar-a" x="2" y="2" width="${(t2 * k).toFixed(1)}" height="${h}"/>${delad ? `<rect class="ar-b" x="2" y="2" width="${(t2 * k).toFixed(1)}" height="${(t1 * r).toFixed(1)}"/><path class="tunn" d="${q}"/>` : ''}<path class="tunn" d="${p}"/><rect class="ram" x="2" y="2" width="${W}" height="${h}"/>`);
      }
      case 'delning': case 'innehall': {
        /* Överst alla saker, underst grupperna. I delning finns alla grupper från början, i innehåll vet man bara hur en grupp ser ut. */
        const del = u.metod === 'delning', antal = del ? t2 : t1 / t2, var1 = t1 / antal, w = (320 - 6 * (antal - 1)) / antal, d = Math.min(14, (w - 6) / var1), klart = efter('z'), valt = !u.valj || efter('s');      // bilden avslöjar inte vilken sort det är
        const prick = (x, y, k) => `<circle class="${k}" cx="${x.toFixed(1)}" cy="${y}" r="${(d * .4).toFixed(1)}"/>`;
        return SVG(58, del ? `${t1} ${u.sak.s} och ${t2} ${u.sak.gg}` : `${t1} ${u.sak.s}, ${t2} åt gången`, `<g${klart ? ' class="ar-dold"' : ''}>${Array.from({ length: t1 }, (_, q) => prick(2 + d * (q + .5), 10, !del && valt && q < t2 ? 'ar-b' : 'ar-a')).join('')}</g>`
          + Array.from({ length: antal }, (_, g) => { const x0 = 2 + g * (w + 6); return `<g${del && valt || klart ? '' : ' class="ar-dold"'}><rect class="papp" x="${x0.toFixed(1)}" y="24" width="${w.toFixed(1)}" height="${H}" rx="6"/><rect class="ram" x="${x0.toFixed(1)}" y="24" width="${w.toFixed(1)}" height="${H}" rx="6"/>${klart ? Array.from({ length: var1 }, (_, q) => prick(x0 + w / 2 + d * (q - (var1 - 1) / 2), 24 + H / 2, 'ar-' + (del ? 'a' : 'b'))).join('') : ''}</g>`; }).join(''));
      }
      case 'ryms': return SVG(34, `${t1} hela delade i ${Rakna.delar(n2)}`, hela(2, t1, efter('e') ? n2 : 1, q => efter('z') ? vaxla(1)(q) : efter('e') && q < n2 && vaxla(1)(q)));
      case 'grupper': return SVG(42, `${t1} hela delade i ${Rakna.delar(n2)}`, hela(2, t1, efter('e') ? n2 : 1, q => efter('z') && vaxla(t2)(q), { grupp: efter('z') ? t2 : 0 }));
      case 'enhet': return SVG(42, 'Bråket delat i lika stora högar', hela(2, 1, n1, q => q < t1 && (efter('z') ? vaxla(t1 / t2)(q) : 'ar-a')));
      case 'forlang': { const k = efter('x') ? L.y / n1 : 1; return L.y > 60 ? null : SVG(42, 'Bråket förlängt och delat i lika stora högar', hela(2, 1, n1 * k, q => q < t1 * k && (efter('z') ? vaxla(L.z)(q) : 'ar-a'))); }
      default: return null;
    }
  }

  /* Staplarna i skala: en hel är lika lång på alla rader. I subtraktion visar den streckade delen det som tas bort.
     Blir null när bilden inte skulle gå att läsa. */
  function staplar(u, L, gjort) {
    const { N, x, y, z } = L, hela = Math.ceil(Math.max(x, y, z) / N);
    if (N > 40 || hela > 2) return null;
    const H = 24, W = 320, l = W / hela, p = v => +(2 + v / N * l).toFixed(1), efter = id => { const i = L.steg.findIndex(s => s.id === id); return i < 0 || gjort > i; };
    const stapel = (rad, till, delar, fyll, fin, syns = true) => {
      const y0 = 2 + rad * (H + 7), h = Math.ceil(till / N) || 1; let d = '', f = '';
      for (let q = 1; q < h * delar; q++) if (q % delar) d += `M${p(q * N / delar)} ${y0}v${H}`;
      if (fin) for (let q = 1; q < h * N; q++) f += `M${p(q)} ${y0}v${H}`;
      return `<g${syns ? '' : ' class="ar-dold"'}>${`<rect class="papp" x="2" y="${y0}" width="${h * l}" height="${H}"/>`}${fyll.map(([a, b, k]) => `<rect class="${k}" x="${p(a)}" y="${y0}" width="${((b - a) / N * l).toFixed(1)}" height="${H}"/>`).join('')}<path class="fin" d="${f}"/><path class="grov" d="${d}"/>${Array.from({ length: h }, (_, i) => `<rect class="ram" x="${p(i * N)}" y="${y0}" width="${l}" height="${H}"/>`).join('')}</g>`;
    };
    const fin = efter('N'), s = u.s > 0;
    return `<svg class="staplar" viewBox="0 0 ${W + 4} ${3 * H + 18}" role="img" aria-label="Staplar som visar de två bråken${efter('z') ? ` och ${s ? 'summan' : 'skillnaden'}` : ''}">`
      + stapel(0, x, u.A[1], [[0, x, 'ar-a']], fin) + stapel(1, y, u.C[1], [[0, y, 'ar-b']], fin)
      + stapel(2, s ? z : x, N, s ? [[0, x, 'ar-a'], [x, z, 'ar-b']] : [[0, z, 'ar-a'], [z, x, 'ar-bort']], false, efter('z')) + '</svg>';
  }
  return { rader, uppgiften, bild, ritare };
})();
