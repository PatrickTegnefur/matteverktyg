/* Bilderna: tiorutan, stapeln som dubblas eller halveras, tallinjen med hopp och kartan över vad eleven kan. */
const Bild = (() => {
  const svg = (v, h, inne, namn) => `<svg class="knepbild huvudbild" viewBox="0 0 ${v} ${h}" style="--b:${v};--h:${h}" role="img" aria-label="${namn}">${inne}</svg>`;
  /* Två rader med fem. a är turkosa, b är gula och fyller på där a tar slut, så att den första rutan blir full. */
  function ram({ a, b = 0, bort = 0 }) {
    const S = 34, X = 3, antal = a + b > 10 ? 2 : 1; let ut = '';
    for (let i = 0; i < antal * 10; i++) {
      const k = Math.floor(i / 10), x = X + k * (5 * S + 24) + i % 5 * S, y = 3 + Math.floor(i % 10 / 5) * S, m = `${x + S / 2}`, n = `${y + S / 2}`;
      ut += `<rect class="ar-tom" x="${x}" y="${y}" width="${S}" height="${S}"/>`;
      if (i < a + b) ut += `<circle class="${i >= a ? 'ar-b' : i >= a - bort ? 'ar-bort' : 'ar-a'}" cx="${m}" cy="${n}" r="12"/>`;
      if (i < a && i >= a - bort) ut += `<path class="kryss" d="M${m - 8} ${n - 8}l16 16"/>`;
    }
    return svg(antal * 5 * S + (antal - 1) * 24 + 6, 2 * S + 6, ut, bort ? `Tio prickar, ${bort} är strukna.` : `${a} prickar${b ? ` och ${b} till` : ''} i rutor med plats för tio.`);
  }
  /* 35 + 35 är två rader med 30 och 5. Hälften av 70 är en rad med 60 och 10, delad på mitten. */
  function stapel({ d1, d2, halv }) {
    const H = 44, B = 300, b1 = Math.max(.5, Math.min(.76, d1 / (d1 + d2))) * B;
    const rad = y => `<rect class="ar-a" x="3" y="${y}" width="${b1}" height="${H}"/><rect class="ar-b" x="${3 + b1}" y="${y}" width="${B - b1}" height="${H}"/>`;
    const t = (x, y, s) => `<text class="ar-i" x="${x}" y="${y}">${s}</text>`, m1 = 3 + b1 / 2, m2 = 3 + b1 + (B - b1) / 2;
    if (halv) return svg(B + 6, H * 1.6 + 6, `<g transform="scale(1 1.6)">${rad(2)}</g>${t(m1, 28, d1)}${t(m2, 28, d2)}<path class="mitt" d="M3 ${3 + H * .8}H${B + 3}"/>`, `En stapel delad i ${d1} och ${d2}, med ett streck på mitten.`);
    return svg(B + 6, 2 * H + 6, `${rad(3)}${rad(3 + H)}${[0, H].map(y => t(m1, 32 + y, d1) + t(m2, 32 + y, d2)).join('')}`, `Två rader med ${d1} och ${d2} i varje.`);
  }
  /* Hoppen är inte skalenliga, för då skulle de små inte synas. Ett hopp tillbaka ritas under linjen. */
  function linje({ hopp, punkter, okant }) {
    const B = 400, X = 34, h = hopp.map(Math.abs), framat = hopp[0] > 0, vand = hopp[1] && hopp[0] > 0 !== hopp[1] > 0, Y = 76;
    const l = !hopp[1] ? [1] : vand ? [1, .3] : [0, 1].map(i => Math.max(.3, Math.min(.7, h[i] / (h[0] + h[1]))));
    const x = [0, l[0], vand ? 1 - l[1] : 1].slice(0, hopp.length + 1).map(p => X + (framat ? p : 1 - p) * B);
    let ut = `<path class="axel" d="M4 ${Y}H${B + 2 * X - 4}"/>`;
    hopp.forEach((n, i) => {
      const under = vand && i, d = under ? -1 : 1, b = Math.abs(x[i + 1] - x[i]), H = under ? 24 : Math.min(38, b * .35), m = (x[i] + x[i + 1]) / 2, s = Math.sign(x[i + 1] - x[i]), e = x[i + 1], y = Y - 5 * d;
      ut += `<path class="hopp${i ? ' ar-andra' : ''}" d="M${x[i]} ${y}Q${m} ${y - 2 * H * d} ${e} ${y}"/><path class="hopp${i ? ' ar-andra' : ''}" d="M${e - s * 11} ${y - 3 * d}L${e} ${y}l${-s * 2} ${-11 * d}"/>`;
      ut += `<text x="${m}" y="${under ? Y + 50 : Y - H - 14}">${okant === i ? '?' : `${n > 0 ? '+' : '−'} ${h[i]}`}</text>`;
    });
    ut += punkter.map((t, i) => `<circle class="punkt" cx="${x[i]}" cy="${Y}" r="5"/><text class="tal" x="${x[i]}" y="${vand && i ? Y + (i === 1 ? -12 : 26) : Y + 28}"${vand && i ? ` text-anchor="${framat === (i === 1) ? 'start' : 'end'}" dx="${framat === (i === 1) ? 6 : -6}"` : ''}>${t}</text>`).join('');
    return svg(B + 2 * X, vand ? Y + 58 : Y + 36, ut, `Tallinje: börja på ${punkter[0]}. Hopp: ${hopp.map((n, i) => okant === i ? 'okänt' : n).join(', ')}.`);
  }
  const SORT = { ram, stapel, linje }, knep = u => { const { bild } = Huvud.knep(u); return SORT[bild.typ](bild); };

  /* Kartan: ett kort för varje tal, i familjer. När det sitter syns svaret. Ett tryck öppnar talet (sida.js). */
  function karta(fakta, form) {
    const f = form === 'b' ? 'p' : form;
    const kort = id => {
      const n = Traning.niva(fakta[id]), u = Huvud.exempel(id, Huvud.finns(id, f) ? f : 'm');
      const t = u.sort === 'halv' ? `<span class="pt-brak"><span>${u.a}</span><span>2</span></span>` : u.sort === 'saknad' ? `${u.a} + ?` : Huvud.text(u, '').replace(' = ', '');
      return `<button type="button" class="kc ar-${n}" data-visa="${id}" aria-label="${Huvud.text(u, 'vad')}, ${Traning.NAMN[n].toLowerCase()}"><span>${t}</span><span>${n === 'sitter' ? u.v : ''}</span></button>`;
    };
    return `<div class="huvudkarta">${Huvud.FAMILJER.map(([, namn, tal]) => `<div role="group" aria-label="${namn}"><p>${namn}</p><div>${tal.filter(id => Huvud.finns(id, form)).map(kort).join('')}</div></div>`).join('')}</div>`;
  }
  return { knep, karta };
})();
