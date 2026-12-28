/* All text i figurerna ritas här, så att den går att flytta, byta, dölja och ersätta med en bokstav likadant överallt.
     Text.borja({ flytt, egna, lista, namn, red })   börjar på en ny bild
     Text.rita(nyckel, x, y, text, stil)             lämnar tillbaka svg-kod
     Text.klart()                                    alla texter som har ritats, och raderna till listan vid sidan
   nyckel är 'lh', 'e0' och så vidare. Saknas den blir nyckeln textens innehåll, så att den är densamma när annat ändras.
   red betyder att bilden visas i verktyget: dolda texter syns då svagt, så att de går att ta fram igen.
   Bråk som 3/4 ritas alltid stående. */
const Text = (() => {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const BRAK = /(^|[^\wåäö/])(\d+[a-zåäö]?\/\d+[a-zåäö]?|[a-zåäö]\/\d+|\d+\/[a-zåäö])(?![\wåäö/])/gi;
  let c = null, sett = {}, texter = [], rader = [], duk = null, sok = null;

  function bredd(t, fs) {
    if (typeof document === 'undefined') return String(t).length * fs * .56;
    duk ||= document.createElement('canvas').getContext('2d'); duk.font = `300 ${fs}px Lexend, sans-serif`; return duk.measureText(t).width;
  }
  /* 'x = 3/4 cm' blir ['x = ', ['3', '4'], ' cm'] */
  function delar(t) {
    const ut = []; let i = 0;
    for (const m of String(t).matchAll(BRAK)) { const s = m.index + m[1].length; if (s > i) ut.push(t.slice(i, s)); ut.push(m[2].split('/')); i = s + m[2].length; }
    if (i < t.length) ut.push(t.slice(i)); return ut;
  }
  const langd = (t, fs) => delar(String(t)).reduce((s, d) => s + (Array.isArray(d) ? Math.max(...d.map(z => bredd(z, fs * .9))) + 8 : bredd(d, fs)), 0);
  function kod(x, y, t, o) {
    t = String(t); const d = delar(t), f = `fill="${o.s}" dominant-baseline="central"`, halo = o.halo ? ' paint-order="stroke" stroke="#fff" stroke-width="5" stroke-linejoin="round"' : '';
    const text = (px, py, a, s, fs) => `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="${a}" font-size="${+fs.toFixed(2)}" ${f}${halo}>${esc(s)}</text>`;
    if (!d.some(Array.isArray)) return text(x, y, o.a || 'middle', t, o.fs);
    const tot = langd(t, o.fs); let px = x - (o.a === 'start' ? 0 : o.a === 'end' ? tot : tot / 2), r = '';
    d.forEach(z => {
      if (!Array.isArray(z)) { const s = z.trimStart(); r += text(px + bredd(z, o.fs) - bredd(s, o.fs), y, 'start', s, o.fs); px += bredd(z, o.fs); return; }   /* webbläsaren tar bort mellanslag först i en text */
      const b = Math.max(...z.map(q => bredd(q, o.fs * .9))) + 8, m = px + b / 2;
      r += text(m, y - o.fs * .58, 'middle', z[0], o.fs * .9) + text(m, y + o.fs * .58, 'middle', z[1], o.fs * .9) + `<line x1="${(px + 1).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(px + b - 1).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${o.s}" stroke-width="${Math.max(1.5, o.fs * .075)}"/>`; px += b;
    });
    return r;
  }
  return {
    esc, langd, kod,
    borja(ctx) { c = { flytt: {}, egna: {}, lista: {}, namn: {}, ...ctx }; sett = {}; texter = []; rader = []; },
    /* svg = färdig kod i stället för text, till exempel ett stående bråk eller en förklaring */
    rita(nyckel, x, y, t, o, svg) {
      t = String(t); if (sok) { if (t === sok.marke) sok.svar = sok.nr; sok.nr++; return ''; } if (t === '') return '';
      if (nyckel == null) { sett[t] = (sett[t] || 0) + 1; nyckel = 't:' + t + '~' + sett[t]; }
      const egen = c.egna[nyckel], dold = egen === '-' || t === '-'; if (dold && !c.red) return '';
      const visas = egen != null && !dold ? String(egen) : t === '-' ? '–' : t; let ut = visas;
      texter.push({ nyckel, t: visas, dold });
      if (c.lista[nyckel] && !dold && !svg) { rader.push(c.lista[nyckel] + ' = ' + visas); ut = c.lista[nyckel]; }
      const f = c.flytt[nyckel] || { dx: 0, dy: 0 };
      return `<g data-i="${esc(nyckel)}"${dold ? ' class="dold"' : ''}${svg ? ` transform="translate(${+f.dx.toFixed(1)} ${+f.dy.toFixed(1)})"` : ''}>${svg && egen == null || svg && dold ? svg : kod(x + (svg ? 0 : f.dx), y + (svg ? 0 : f.dy), ut, o)}</g>`;
    },
    /* Ritar med f utan att visa något, och svarar vilken text i ordningen som är märket. -1 om den inte ritas */
    leta(marke, f) { sok = { marke, nr: 0, svar: -1 }; try { f(); return sok.svar; } finally { sok = null; } },
    klart: () => ({ texter, rader })
  };
})();
