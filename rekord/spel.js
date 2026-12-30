/* Rekordjakten: uppgifterna och rekordet. Går att köra i node.
   Varje nivå har alltid samma tjugo uppgifter, så att tiderna går att jämföra från dag till dag. Bara ordningen blandas.
   Skrivsätt: "56 / 7" blir en division som stående bråk, "3/4 av 20" ett bråk och "25 % av 80" en procentuppgift. Svaret räknas ut ur texten. */
const Rekord = (() => {
  const STRAFF = 10;                                            // sekunder extra för varje fel
  const NIVAER = {
    tabeller: ['7 · 8', '6 · 9', '4 · 7', '8 · 8', '3 · 9', '6 · 7', '12 · 5', '9 · 9', '7 · 7', '8 · 6', '56 / 7', '72 / 8', '42 / 6', '63 / 9', '36 / 4', '81 / 9', '48 / 6', '11 · 8', '54 / 9', '7 · 9'],
    plus: ['47 + 38', '125 + 75', '83 − 27', '64 + 59', '200 − 46', '99 + 57', '150 − 85', '36 + 48 + 14', '1000 − 350', '72 − 39', '245 + 55', '101 − 8', '68 + 27', '500 − 125', '19 + 19 + 19', '340 + 270', '91 − 45', '76 + 88', '603 − 598', '25 + 49 + 75'],
    negativa: ['−3 + 8', '4 − 9', '−6 − 2', '5 + (−7)', '3 − (−4)', '−8 + 8', '−5 − (−3)', '2 − 10', '−4 · 3', '−6 · (−2)', '7 · (−3)', '−20 / 4', '−18 / −6', '−9 + 4', '−1 − (−10)', '−7 + (−5)', '6 − (−6)', '−15 + 20', '−5 · (−5)', '8 − 21'],
    decimal: ['0,7 + 0,5', '1 − 0,35', '3 · 0,4', '0,5 · 8', '2,5 + 1,75', '6 · 0,3', '4,2 − 1,7', '0,25 · 4', '10 − 2,6', '0,9 + 0,15', '1,5 · 6', '0,1 · 0,1', '2,4 / 2', '3,6 / 4', '0,2 · 0,4', '5 / 0,5', '0,6 + 0,75', '7 · 1,1', '1,2 / 0,1', '8 − 0,05'],
    procent: ['50 % av 64', '25 % av 80', '10 % av 350', '1/4 av 36', '20 % av 45', '1/3 av 27', '75 % av 40', '2/5 av 30', '5 % av 200', '3/4 av 20', '1 % av 700', '30 % av 90', '2/3 av 18', '15 % av 60', '100 % av 17', '1/8 av 56', '40 % av 50', '3/10 av 80', '150 % av 10', '90 % av 30'],
    tio: ['10 · 4,5', '100 · 0,37', '62 / 10', '5 / 100', '1000 · 0,08', '730 / 100', '0,1 · 60', '100 · 2,05', '4,9 / 10', '1000 · 1,2', '0,01 · 300', '36 / 1000', '10 · 0,09', '8400 / 1000', '45 / 0,1', '100 · 12,5', '3 / 10', '0,6 · 100', '950 / 1000', '7 / 0,1']
  };
  const ett = s => Number(s.replace(/[()]/g, '').replace(',', '.').replace('−', '-'));
  /* Räknar från vänster till höger. Ingen uppgift blandar räknesätt med olika prioritet. */
  function svar(t) {
    const d = t.replace(' % av ', ' %av ').split(' '), forsta = d[0].includes('/') ? d[0].split('/').reduce((a, b) => a / b) : ett(d[0]); let s = forsta;
    for (let i = 1; i < d.length; i += 2) { const b = ett(d[i + 1]); s = { '+': s + b, '−': s - b, '·': s * b, '/': s / b, av: s * b, '%av': s * b / 100 }[d[i]]; } return Math.round(s * 1e6) / 1e6;
  }
  const brak = (a, b) => `<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`;
  const html = t => { const d = t.split(' / '); return d.length > 1 ? brak(d[0], d[1]) : t.replace(/^(\d+)\/(\d+)/, (_, a, b) => brak(a, b)).replace(' %', '\u00A0%').replace(/(^| )(1000)(?= )/, '$11\u00A0000'); };
  const blanda = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const omgang = niva => blanda(NIVAER[niva]).map(t => ({ t, svar: svar(t) }));

  /* Det som sparas per nivå: { bast: { tid, steg }, dagar: [[datum, bästa tiden den dagen]] }. steg är tiden efter varje uppgift, och den styr spöket. */
  function spara(m, tid, steg, datum) {
    m = m || { bast: null, dagar: [] }; const nytt = !m.bast || tid < m.bast.tid, forra = m.bast ? m.bast.tid : null; if (nytt) m.bast = { tid, steg };
    const d = m.dagar.find(x => x[0] === datum); if (d) d[1] = Math.min(d[1], tid); else m.dagar.push([datum, tid]); m.dagar = m.dagar.slice(-30); return { m, nytt, forra };
  }
  /* Hur långt spöket har kommit efter tid sekunder, från 0 till antalet uppgifter */
  function spoke(steg, tid) { let i = 0; while (i < steg.length && steg[i] <= tid) i++; if (i === steg.length) return i; const fran = i ? steg[i - 1] : 0; return i + (tid - fran) / (steg[i] - fran || 1); }
  const klocka = s => { s = Math.round(s); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`; };
  return { STRAFF, NIVAER, svar, html, omgang, spara, spoke, klocka };
})();
if (typeof module !== 'undefined') module.exports = Rekord;
