/* Tågledaren: uppdragen med sträcka, tid och fart. Går att köra i node. Alla tider räknas i minuter. */
const Tag = (() => {
  const slump = n => Math.floor(Math.random() * n), av = l => l[slump(l.length)], mellan = (a, b) => a + slump(b - a + 1), rund = t => Math.round(t * 1e6) / 1e6, tal = t => String(rund(t)).replace('.', ','), helt = t => Number.isInteger(rund(t));
  const NAMN = ['ALBY', 'EKEBO', 'TALLVIK', 'STRAND', 'MOBERG', 'NORRBY', 'SUNDET', 'LIDEN', 'ASPVIK', 'HAGBY'];
  const klocka = m => { m = Math.round(m); return `${Math.floor(m / 60) % 24}.${String((m % 60 + 60) % 60).padStart(2, '0')}`; };
  const br = (a, b) => `<span class="pt-brak"><span>${a}</span><span>${b}</span></span>`;
  const langd = m => m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
  /* 45 min är 0,75 h, men 20 min skrivs 20/60 h */
  const iTimmar = m => String(rund(m / 60)).length <= 4 ? tal(m / 60) : br(m, 60);
  const DATA = { 1: { tid: [30, 60, 90, 120], fart: [40, 60, 80, 100, 120] }, 2: { tid: [15, 20, 40, 45, 75, 100], fart: [60, 90, 120, 150, 160, 180] } };

  const SORTER = {
    fart(d) {
      const t = av(DATA[d].tid), v = av(DATA[d].fart), s = v * t / 60; if (!helt(s) || s < 15 || s > 240) return null; const start = mellan(7, 19) * 60 + 5 * slump(12);
      return { svar: [v], enhet: 'km/h', s, t, start, ankomst: start + t, fraga: `Tåget går kl. ${klocka(start)} och ska vara på mötesplatsen kl. ${klocka(start + t)}. Det är ${s} km dit. Vilken fart ska tåget hålla?`, tips: 'Farten är sträckan delat med tiden. Hur många timmar tar resan?', los: t % 15 ? `Resan tar ${langd(t)}. På 20 min hinner tåget ${t === 20 ? '' : `${br(s, t / 20)} km = `}${s * 20 / t} km. En timme är 3 gånger så lång: 3 · ${s * 20 / t} = ${v} km/h.` : `Resan tar ${langd(t)}${t % 60 ? ` = ${iTimmar(t)} h` : ''}. Farten är ${br(s + ' km', iTimmar(t) + ' h')} = ${v} km/h.` };
    },
    tid(d) {
      const t = av(DATA[d].tid), v = av(DATA[d].fart), s = v * t / 60; if (!helt(s) || s < 15 || s > 240) return null; const ank = mellan(9, 20) * 60 + (d === 1 ? 15 * slump(4) : 5 * slump(12)), start = ank - t; if (d === 2 && Math.floor(start / 60) === Math.floor(ank / 60)) return null;
      return { svar: [Math.floor(start / 60), start % 60], enhet: 'kl', s, t, v, start, ankomst: ank, fraga: `Tåget ska vara på mötesplatsen kl. ${klocka(ank)}. Det är ${s} km dit och tåget kör ${v} km/h. När ska det starta?`, tips: `Räkna först ut hur lång tid ${s} km tar när man kör ${v} km på en timme.`, los: `Resan tar ${br(s, v)} h = ${langd(t)}. ${langd(t)} före ${klocka(ank)} är ${klocka(start)}.` };
    },
    mote(d) {
      const t = av(d === 1 ? [30, 60, 120] : [45, 75, 90, 40]), a = av(DATA[d].fart), b = av(DATA[d].fart), D = (a + b) * t / 60, s = a * t / 60; if (a === b || !helt(s) || !helt(D) || D > 400 || D < 60 || s / D < .2 || s / D > .8) return null; const start = mellan(7, 19) * 60 + 15 * slump(4);
      return { svar: [s], enhet: 'km', s, D, t, v: a, v2: b, start, ankomst: start + t, fraga: `Två tåg startar samtidigt mot varandra. Det är ${D} km mellan stationerna. Det blå kör ${a} km/h och det gula ${b} km/h. Hur långt från {A} ska mötesplatsen ligga?`, tips: `På en timme kommer tågen ${a} + ${b} km närmare varandra. Hur lång tid tar det innan de möts?`, los: `Tillsammans: ${a} + ${b} = ${a + b} km/h. De möts efter ${br(D, a + b)} h${t % 60 ? ` = ${langd(t)}` : t > 60 ? ` = ${t / 60} h` : ' = 1 h'}. Det blå tåget hinner ${iTimmar(t)} · ${a} = ${s} km.` };
    }
  };
  /* d = 1 för lokaltåget och 2 för snabbtåget */
  function uppdrag(niva, d) { for (;;) { const sort = niva === 'blandat' ? av(Object.keys(SORTER)) : niva, u = SORTER[sort](d); if (!u) continue; const A = av(NAMN), B = av(NAMN.filter(n => n !== A)); return { ...u, sort, d, A, B, plats: u.D ? u.s / u.D : mellan(42, 66) / 100, fraga: u.fraga.replace('{A}', A[0] + A.slice(1).toLowerCase()) }; } }
  const passagerare = d => d === 1 ? mellan(6, 11) * 10 : mellan(14, 24) * 10;
  /* Hur många minuter för sent tåget kommer (minus är för tidigt). För mote: hur många km fel platsen ligger. */
  function avvikelse(u, svar) { return u.sort === 'fart' ? svar[0] > 0 ? u.s / svar[0] * 60 - u.t : Infinity : u.sort === 'tid' ? svar[0] * 60 + svar[1] - u.start : svar[0] - u.s; }
  const ratt = (u, svar) => u.svar.every((x, i) => Math.abs(x - svar[i]) < 1e-9);
  return { uppdrag, passagerare, avvikelse, ratt, klocka, langd, tal };
})();
if (typeof module !== 'undefined') module.exports = Tag;
