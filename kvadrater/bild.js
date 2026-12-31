/* Bilderna i Kvadrater och rötter. rutor: n rader med n rutor. del: kvadraten i bitar (10 + 3). sida: en kvadrat där arean är känd.
   hundra: hundrarutan, där sidan är tiondelar. linje: kvadrattalen på en tallinje. */
const Bild = (() => {
  const svg = (v, h, inne, namn) => `<svg class="knepbild omradesbild" viewBox="0 0 ${v} ${h}" style="--b:${v};--h:${h}" role="img" aria-label="${namn}">${inne}</svg>`;
  const text = (x, y, t, k = '') => `<text x="${x}" y="${y}"${k && ` class="${k}"`}>${t}</text>`;
  const nat = (X, Y, k, r, S, klass) => { let u = '<g class="ar-nat">'; for (let i = 0; i < r; i++) for (let j = 0; j < k; j++) u += `<rect class="${klass(i, j)}" x="${X + j * S}" y="${Y + i * S}" width="${S}" height="${S}"/>`; return u + '</g>'; };
  const RITA = {
    rutor({ n, delad = 0, fraga }) {
      const S = n < 4 ? 44 : 22, B = n * S, X = 34;
      return svg(B + X + 34, B + 34, nat(X, 28, n, n, S, i => delad && i >= delad ? 'ar-b' : 'ar-a') + `<path class="ram" d="M${X} 28h${B}v${B}h${-B}z"/>${text(X + B / 2, 20, fraga ? '?' : n)}${delad ? text(X - 8, 34 + delad * S / 2, delad, 'ar-h') + text(X - 8, 34 + (delad + (n - delad) / 2) * S, n - delad, 'ar-h') : text(X - 8, 34 + B / 2, fraga ? '?' : n, 'ar-h')}`, `En kvadrat med ${n} rader och ${n} rutor i varje.`);
    },
    del({ a, b, tio }) {
      if (tio) { const S = Math.min(44, 176 / a), B = a * S; return svg(B + 90, B + 34, nat(44, 28, a, a, S, () => 'ar-a') + `<path class="ram" d="M44 28h${B}v${B}h${-B}z"/>${text(44 + S / 2, 20, '10')}${text(36, 34 + S / 2, '10', 'ar-h')}${S > 30 ? text(44 + S / 2, 34 + S / 2, '100', 'ar-i') : ''}`, `En kvadrat med ${a} gånger ${a} stora rutor. Varje stor ruta är 10 gånger 10.`); }
      const A = 130, b1 = 34 + b * 7, X = 40, Y = 28, B = A + b1;
      return svg(B + X + 40, B + Y + 6, `<rect class="ar-a" x="${X}" y="${Y}" width="${A}" height="${A}"/><rect class="ar-b" x="${X + A}" y="${Y}" width="${b1}" height="${A}"/><rect class="ar-b" x="${X}" y="${Y + A}" width="${A}" height="${b1}"/><rect class="ar-c" x="${X + A}" y="${Y + A}" width="${b1}" height="${b1}"/>
        ${text(X + A / 2, 20, a)}${text(X + A + b1 / 2, 20, b)}${text(X - 8, Y + A / 2 + 6, a, 'ar-h')}${text(X - 8, Y + A + b1 / 2 + 6, b, 'ar-h')}${text(X + A / 2, Y + A / 2 + 6, a * a, 'ar-i')}${text(X + A + b1 / 2, Y + A / 2 + 6, a * b, 'ar-i')}${text(X + A / 2, Y + A + b1 / 2 + 6, a * b, 'ar-i')}${text(X + A + b1 / 2, Y + A + b1 / 2 + 6, b * b, 'ar-i')}`, `En kvadrat med sidan ${a} plus ${b}, delad i fyra bitar.`);
    },
    sida: ({ q }) => svg(220, 184, `<rect class="ar-a" x="40" y="30" width="146" height="146"/>${text(113, 109, q, 'ar-i')}${text(113, 21, '?')}${text(30, 109, '?', 'ar-h')}`, `En kvadrat med arean ${q}. Hur lång är sidan?`),
    hundra({ t }) {
      const N = Math.max(10, t), S = N > 10 ? 17 : 20, X = 30, Y = 28;
      return svg(N * S + 60, N * S + Y + 6, nat(X, Y, N, N, S, (i, j) => i < t && j < t ? 'ar-a' : 'ar-tom') + `<path class="ram" d="M${X} ${Y}h${10 * S}v${10 * S}h${-10 * S}z"/><path class="pil" d="M${X} ${Y - 5}h${t * S}"/>${text(X + t * S / 2, 17, t)}`, `Hundrarutan med sidan 1. En kvadrat med ${t} rutor längs sidan är färgad.`);
    },
    linje({ l, q }) {
      const B = 300, X = 28, Y = 78, x = v => X + (v - l[0] ** 2) / (l[3] ** 2 - l[0] ** 2) * B;
      return svg(B + 2 * X, 128, `<path class="axel" d="M4 ${Y}H${B + 2 * X - 4}"/>${l.map((n, i) => `<path class="streck" d="M${x(n * n)} ${Y - 8}v16"/>${text(x(n * n), Y + 32, n * n)}`).join('')}<path class="pil" d="M${x(q)} 34V${Y - 6}M${x(q) - 7} ${Y - 14}l7 9 7-9"/>${text(x(q), 24, q)}`, `Tallinje med kvadrattalen ${l.map(n => n * n).join(', ')} och talet ${q} utmärkt.`);
    }
  };
  return { rita: b => RITA[b.typ](b) };
})();
