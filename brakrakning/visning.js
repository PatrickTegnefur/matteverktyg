/* Ritar en lösning från rakna.js: raderna på papperet och staplarna. Används av övningen och av startsidan. Vet inget om sidan.
   gjort = antal steg som är klara. Allt som kommer senare tar redan plats men syns inte, så att papperet inte hoppar. */
const Visning = (() => {
  /* nu: texten i rutan som ska fyllas i (null = ingen ruta). ser: talen som markeras i gult. senast: steget som nyss skrevs. */
  function rader(L, gjort, { nu = null, ser = [], senast = -1 } = {}) {
    const dold = fran => gjort < fran ? ' ar-dold' : '';
    const tal = q => {
      if (typeof q === 'string') return `<i class="gg">${q}</i>`;
      if (q.i === gjort && nu !== null) return `<span class="tal ar-tom ar-nu">${nu || '&nbsp;'}</span>`;
      return `<span class="tal${q.i >= gjort ? ' ar-dold' : ''}${q.i >= 0 ? ' ar-skriven' : ''}${q.i >= 0 && q.i === senast ? ' ar-senast' : ''}${ser.includes(q.id) ? ' ar-ser' : ''}">${q.v}</span>`;
    };
    const bit = b => b.typ === 'tecken' ? `<span class="tk${dold(b.fran)}">${b.t}</span>` : b.typ === 'not' ? `<span class="not${dold(b.fran)}">${b.text} ${b.t.map(tal).join('')}</span>` : b.typ === 'tal' ? `<span class="hel${dold(b.fran)}">${b.t.map(tal).join('')}</span>`
      : `${b.h ? `<span class="hel${dold(b.fran)}">${b.h.map(tal).join('')}</span>` : ''}<span class="bb${dold(b.fran)}"><span>${b.t.map(tal).join('')}</span><span>${b.n.map(tal).join('')}</span></span>`;
    return L.rader.map(r => `<div class="brad"><span class="tk lik${dold(r.lik ?? 0)}">${r.lik === undefined ? '' : '='}</span>${r.bitar.map(bit).join('')}</div>`).join('');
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
  return { rader, staplar };
})();
