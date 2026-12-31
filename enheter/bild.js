/* Bilderna i Enheter. dubbel: en tallinje med den större enheten ovanför och den mindre under. ruta: en kvadrat, för area. */
const Bild = (() => {
  const svg = (v, h, inne, namn) => `<svg class="knepbild omradesbild" viewBox="0 0 ${v} ${h}" style="--b:${v};--h:${h}" role="img" aria-label="${namn}">${inne}</svg>`;
  const text = (x, y, t, k = '') => `<text x="${x}" y="${y}"${k && ` class="${k}"`}>${t}</text>`;
  const enhet = x => x.replace('<sup>2</sup>', '²').replace('<sup>3</sup>', '³');      // svg har inget sup
  const RITA = {
    /* Skalan stämmer upp till fyra gånger en hel. För större tal är avståndet förminskat. */
    dubbel({ stor, liten, per, n, nt, mt }) {
      const B = 236, X = 26, Y = 70, x1 = n > 1 ? X + B * Math.max(.26, 1 / n) : X + B, xn = n > 1 ? X + B : X + B * Math.max(.24, n), S = enhet(stor), L = enhet(liten);
      const punkt = (x, o, u, k) => `<path class="streck" d="M${x} ${Y - 9}v18"/><circle class="${k}" cx="${x}" cy="${Y}" r="7"/>${text(x, Y - 22, o)}${text(x, Y + 38, u)}`;
      return svg(B + 2 * X + 64, 128, `<path class="axel" d="M${X} ${Y}H${X + B + 14}"/>${punkt(X, '0', '0', 'ar-tom')}${punkt(x1, '1', per, 'ar-a')}${punkt(xn, nt, mt, 'ar-b')}${text(X + B + 34, Y - 22, S, 'ar-v')}${text(X + B + 34, Y + 38, L, 'ar-v')}`, `Dubbel tallinje. 1 ${S} motsvarar ${per} ${L}. ${nt} ${S} motsvarar ${mt} ${L}.`);
    },
    ruta({ stor, liten, nat }) {
      const S = 15, B = 150, X = 96, Y = 30; let u = '';
      if (nat) { u = '<g class="ar-nat">'; for (let i = 0; i < 100; i++) u += `<rect class="${i ? 'ar-a' : 'ar-b'}" x="${X + i % 10 * S}" y="${Y + Math.floor(i / 10) * S}" width="${S}" height="${S}"/>`; u += '</g>'; }
      else u = `<rect class="ar-a" x="${X}" y="${Y}" width="${B}" height="${B}"/>`;
      return svg(B + 2 * X, B + Y + 6, `${u}<path class="ram" d="M${X} ${Y}h${B}v${B}h${-B}z"/>${text(X + B / 2, 20, liten ? `${stor} = ${liten}` : stor)}${text(X - 10, Y + B / 2 + (liten ? -4 : 6), stor, 'ar-h')}${liten ? text(X - 10, Y + B / 2 + 20, `= ${liten}`, 'ar-h') : ''}`, `En kvadrat med sidan ${stor}${liten ? `, som är ${liten}` : ''}.`);
    }
  };
  return { rita: b => RITA[b.typ](b) };
})();
