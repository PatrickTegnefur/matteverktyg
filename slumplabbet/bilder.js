/* Ritar tärningen, myntet, hjulet, påsen och kurvan som SVG. Vet inget om knapparna. */
const Bilder = (() => {
  const svg = (b, h, inne, namn) => `<svg class="pt-figur" viewBox="0 0 ${b} ${h}" role="img" aria-label="${namn}">${inne}</svg>`;

  const PRICKAR = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  const tarning = n => svg(200, 200, `<rect class="linje vit" x="30" y="30" width="140" height="140" rx="26"/>` +
    PRICKAR[n].map(([x, y]) => `<circle class="prick" cx="${100 + x * 40}" cy="${100 + y * 40}" r="13"/>`).join(''), `Tärningen visar ${n}`);

  const mynt = n => svg(200, 200, `<circle class="linje f-gul" cx="100" cy="100" r="74"/><circle class="tunn" cx="100" cy="100" r="62"/>` +
    (n === 1 ? '<path class="linje vit" d="M62 122V78l19 20 19-32 19 32 19-20v44z"/>' : '<text class="stor" x="100" y="121">1</text>'), n === 1 ? 'Krona' : 'Klave');

  /* Hjulet. delar = antal lika stora delar per färg. Gruppen med id "snurra" vrids av sidan. */
  function hjul(delar, farger, vinkel) {
    const N = Slump.summa(delar), R = 105, p = v => { const r = v * Math.PI / 180; return `${(120 + R * Math.sin(r)).toFixed(2)} ${(130 - R * Math.cos(r)).toFixed(2)}`; };
    let i = 0, inne = '';
    delar.forEach((d, f) => { for (let k = 0; k < d; k++, i++) {
      const fran = i * 360 / N, till = (i + 1) * 360 / N;
      inne += N === 1 ? `<circle class="linje f-${farger[f].farg}" cx="120" cy="130" r="${R}"/>`
        : `<path class="tunn f-${farger[f].farg}" d="M120 130L${p(fran)}A${R} ${R} 0 ${till - fran > 180 ? 1 : 0} 1 ${p(till)}z"/>`;
    } });
    const namn = 'Lyckohjul med ' + delar.map((d, f) => d ? `${d} ${d === 1 ? 'del' : 'delar'} ${farger[f].namn.toLowerCase()}` : '').filter(Boolean).join(', ');
    return svg(240, 245, `<g id="snurra" style="transform:rotate(${vinkel}deg)">${inne}<circle class="linje" cx="120" cy="130" r="${R}"/></g>` +
      '<circle class="linje vit" cx="120" cy="130" r="11"/><path class="pil" d="M106 6h28l-14 34z"/>', namn);
  }

  /* Påsen. dragna = färgerna som har dragits, borta = hur många av dem som ligger utanför påsen. */
  function pase(kulor, farger, dragna, borta) {
    const alla = kulor.flatMap((k, f) => Array(k).fill(f)), n = alla.length;
    const kol = Math.max(3, Math.ceil(Math.sqrt(n * 1.3))), rader = Math.ceil(n / kol), steg = Math.min(40, 170 / kol, 128 / rader), r = steg * .43;
    const tomma = new Set();
    dragna.slice(0, borta).forEach(f => { let i = alla.length - 1; while (i >= 0 && (alla[i] !== f || tomma.has(i))) i--; tomma.add(i); });
    const inne = alla.map((f, i) => {
      const rad = Math.floor(i / kol), iRad = rad === rader - 1 ? n - rad * kol : kol;
      const x = 130 + (i % kol - (iRad - 1) / 2) * steg, y = 222 - rad * steg - r;
      return tomma.has(i) ? `<circle class="tom" cx="${x}" cy="${y}" r="${r - 1}"/>` : `<circle class="tunn f-${farger[f].farg}" cx="${x}" cy="${y}" r="${r}"/>`;
    }).join('');
    const ute = dragna.map((f, i) => `<g class="ute"><circle class="linje f-${farger[f].farg}" cx="${dragna.length === 1 ? 130 : 102 + i * 56}" cy="26" r="20"/></g>`).join('');
    const namn = 'Påse med ' + kulor.map((k, f) => k ? `${k} ${k === 1 ? farger[f].namn.toLowerCase() : farger[f].flera}` : '').filter(Boolean).join(', ');
    return svg(260, 245, `<path class="linje pase" d="M82 66C30 110 14 170 34 214c8 18 24 22 44 22h104c20 0 36-4 44-22 20-44 4-104-48-148z"/><path class="linje" d="M74 66h112"/>${inne}${ute}`, namn);
  }

  /* Kurvan ritas i samma bredd som rutan den ligger i, så att texten alltid blir lika stor. teori och gissning får vara null. */
  function kurva(bredd, punkter, antal, teori, gissning) {
    const H = 230, v = 58, h = bredd - 14, o = 12, u = H - 32;
    const max = Math.max(10, antal), x = n => v + (h - v) * (max === 1 ? 0 : (n - 1) / (max - 1)), y = a => u - (u - o) * a;
    const tal = n => n.toLocaleString('sv-SE');
    let s = [0, .25, .5, .75, 1].map(a => `<line class="rutnat" x1="${v}" x2="${h}" y1="${y(a)}" y2="${y(a)}"/><text x="${v - 8}" y="${y(a) + 5}" text-anchor="end">${a * 100} %</text>`).join('');
    s += `<text x="${v}" y="${H - 8}">1</text><text x="${h}" y="${H - 8}" text-anchor="end">${tal(max)} försök</text>`;
    if (gissning !== null) s += `<line class="gissad" x1="${v}" x2="${h}" y1="${y(gissning)}" y2="${y(gissning)}"/>`;
    if (punkter.length) s += `<polyline class="kurva" points="${punkter.map(([n, a]) => `${x(n).toFixed(1)},${y(a).toFixed(1)}`).join(' ')}"/>`;
    if (punkter.length) { const [n, a] = punkter[punkter.length - 1]; s += `<circle class="kurvslut" cx="${x(n)}" cy="${y(a)}" r="5"/>`; }
    if (teori !== null) s += `<line class="teori" x1="${v}" x2="${h}" y1="${y(teori)}" y2="${y(teori)}"/>`;
    return `<svg class="pt-figur" viewBox="0 0 ${bredd} ${H}" width="${bredd}" height="${H}" role="img" aria-label="Kurva över relativ frekvens efter ${tal(antal)} försök">${s}</svg>`;
  }
  return { tarning, mynt, hjul, pase, kurva };
})();
