/* Bilderna i Delbarhet och primtal. rader: talen med det som regeln tittar på. listor: delare eller tabeller i två rader.
   delar: en stapel i två bitar. trad: början på ett faktorträd. */
const Bild = (() => {
  const svg = (v, h, inne, namn) => `<svg class="knepbild omradesbild" viewBox="0 0 ${v} ${h}" style="--b:${v};--h:${h}" role="img" aria-label="${namn}">${inne}</svg>`;
  const text = (x, y, t, k = '') => `<text x="${x}" y="${y}"${k && ` class="${k}"`}>${t}</text>`;
  const RITA = {
    rader({ rader }) {
      return svg(300, rader.length * 38 + 4, rader.map(([n, t], i) => `<rect class="ar-a" x="3" y="${3 + i * 38}" width="72" height="31" rx="6"/>${text(39, 25 + i * 38, n, 'ar-i')}${text(90, 25 + i * 38, t, 'ar-v')}`).join(''), rader.map(r => r.join(': ')).join('. '));
    },
    listor({ rader, tabell }) {
      const S = 34, B = 70 + Math.max(...rader.map(r => r[1].length)) * S;
      return svg(B, 96, rader.map(([n, l], i) => `<rect class="${i ? 'ar-b' : 'ar-a'}" x="3" y="${3 + i * 48}" width="52" height="36" rx="6"/>${text(29, 28 + i * 48, n, 'ar-i')}${l.map((x, j) => text(78 + j * S, 28 + i * 48, x)).join('')}`).join(''), rader.map(([n, l]) => `${tabell ? 'Tabellen för' : 'Delarna till'} ${n}: ${l.join(', ')}`).join('. '));
    },
    delar({ hel, delar: [a, b] }) {
      const B = 300, m = Math.max(.3, Math.min(.7, a / hel)) * B;
      return svg(B + 6, 92, `<path class="axel" d="M4 34v-8h${B - 2}v8"/>${text(3 + B / 2, 18, hel)}<rect class="ar-a" x="3" y="40" width="${m}" height="48"/><rect class="ar-b" x="${3 + m}" y="40" width="${B - m}" height="48"/>${text(3 + m / 2, 71, a, 'ar-i')}${text(3 + m + (B - m) / 2, 71, b, 'ar-i')}`, `${hel} delat i ${a} och ${b}.`);
    },
    trad({ a, p, q }) {
      const ring = (x, y, t, k) => `<circle class="${k}" cx="${x}" cy="${y}" r="22"/>${text(x, y + 7, t, 'ar-i')}`;
      return svg(240, 196, `<path class="gren" d="M110 26L64 92M110 26L156 92M156 92L112 166M156 92L200 166"/>${ring(110, 26, a, 'ar-tom')}${ring(64, 92, p, 'ar-a')}${ring(156, 92, q, 'ar-tom')}${ring(112, 166, '?', 'ar-b')}${ring(200, 166, '?', 'ar-b')}`, `Faktorträd: ${a} delas i ${p} och ${q}, och ${q} ska delas vidare.`);
    }
  };
  return { rita: b => RITA[b.typ](b) };
})();
