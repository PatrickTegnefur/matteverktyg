/* Spelshowsmusik i 90-talsstil. Allt spelas av webbläsarens egna synt (Web Audio), så det finns inga ljudfiler.
   Temat i Monty Hall och banan i Myntduellen är skrivna för de här sidorna. I Hästkapplöpningen spelas finalen ur Rossinis uvertyr till Wilhelm Tell (1829, fri att använda) i eget arrangemang. Musiken är avstängd tills någon trycker på knappen, och valet sparas (pm-musik).

     Ljud.knapp(element)    lägger en musikknapp i elementet
     Ljud.spela('tema')     slinga medan man väljer     Ljud.spela('spanning')  tickande slinga
     Ljud.spela(null)       tyst                        Ljud.virvel(sekunder)   trumvirvel
     Ljud.spela('galopp')   Wilhelm Tell            Ljud.fart(1.2)         slingan går fortare
     Ljud.spela('bana')     tv-spelsbana med marimba    Ljud.klarat()   banan är klarad
     Ljud.mynt([.8, 1])     kast och klirr vid tiderna, ovanpå slingan
     Ljud.malgang()         slutackorden i galoppen
     Ljud.vinst()           fanfar                      Ljud.forlust()          ledsen trombon              */
const Ljud = (() => {
  const NYCKEL = 'pm-musik', VOLYM = .5;
  let pa = false, ctx = null, ut = null, brus = null, slinga = null, onskad = null, fart = 1, knappar = [];
  try { pa = localStorage.getItem(NYCKEL) === 'pa'; } catch { /* går inte att läsa, då är musiken av */ }

  /* ---------- Instrumenten. t = tid, m = tonens nummer (60 är c1), l = längd i sekunder, v = styrka ---------- */
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function ton(mal, t, m, l, v, { typ = 'sawtooth', filter = 2400, attack = .012, till = null, vibrato = 0 } = {}) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = typ; o.frequency.setValueAtTime(hz(m), t);
    if (till !== null) o.frequency.linearRampToValueAtTime(hz(till), t + l);
    if (vibrato) { const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = 6; d.gain.value = vibrato; lfo.connect(d).connect(o.detune); lfo.start(t); lfo.stop(t + l + .1); }
    f.type = 'lowpass'; f.frequency.setValueAtTime(filter * 1.6, t); f.frequency.exponentialRampToValueAtTime(filter * .6, t + l);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.setValueAtTime(v, t + Math.max(attack, l * .6)); g.gain.linearRampToValueAtTime(0, t + l);
    o.connect(f).connect(g).connect(mal); o.start(t); o.stop(t + l + .02);
  }
  const blas = (mal, t, toner, l, v) => toner.forEach(m => { ton(mal, t, m, l, v); ton(mal, t, m + .09, l, v * .7); });
  function slag(mal, t, l, v, typ, frekvens) {                     // brus genom ett filter: virvel, hi-hat, cymbal
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = brus; s.loop = true; f.type = typ; f.frequency.value = frekvens;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l);
    s.connect(f).connect(g).connect(mal); s.start(t, Math.random() * .5); s.stop(t + l);
  }
  const bas = (mal, t, v) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(mal); o.start(t); o.stop(t + .24); };
  const virveltrumma = (mal, t, v) => { slag(mal, t, .16, v, 'highpass', 1400); ton(mal, t, 55, .08, v * .5, { typ: 'triangle' }); };
  const hatt = (mal, t, v, l = .04) => slag(mal, t, l, v, 'highpass', 7500);
  const cymbal = (mal, t, v) => slag(mal, t, 1.6, v, 'highpass', 5000);

  /* ---------- Temat: åtta takter. Varje ton är [sextondel, ton, längd i sextondelar]. ---------- */
  const C = [60, 64, 67], F = [60, 65, 69], A7 = [61, 64, 67], D7 = [60, 62, 66], G7 = [59, 62, 65];
  const ACKORD = [[C, 36], [C, 36], [C, 36], [C, 36], [F, 41], [F, 41], [F, 41], [F, 41], [C, 36], [C, 36], [A7, 33], [A7, 33], [D7, 38], [G7, 43], [C, 36], [G7, 43]];   // ett per halv takt
  const MELODI = [
    [[0, 67, 2], [3, 72, 1], [4, 76, 2], [6, 74, 2], [8, 72, 2], [11, 76, 1], [12, 79, 4]], [[2, 79, 1], [3, 81, 1], [4, 79, 2], [6, 76, 2], [8, 72, 4]],
    [[0, 69, 2], [3, 72, 1], [4, 77, 2], [6, 76, 2], [8, 74, 2], [11, 77, 1], [12, 81, 4]], [[2, 81, 1], [3, 79, 1], [4, 77, 2], [6, 74, 2], [8, 72, 4]],
    [[0, 67, 2], [3, 72, 1], [4, 76, 2], [6, 74, 2], [8, 72, 2], [11, 76, 1], [12, 79, 4]], [[0, 79, 2], [2, 76, 2], [4, 73, 2], [6, 76, 2], [8, 81, 6]],
    [[0, 78, 2], [3, 78, 1], [4, 81, 2], [6, 78, 2], [8, 79, 2], [10, 77, 2], [12, 74, 2], [14, 71, 2]], [[0, 72, 3], [4, 76, 2], [6, 79, 2], [8, 84, 4], [14, 67, 2]]];
  /* ---------- Wilhelm Tell, finalen: 36 takter i 2/4, E-dur. Varje takt är [ton, längd i sextondelar]; de två sista sextondelarna är ofta upptakt till nästa takt. ---------- */
  const E = [64, 68, 71], B7 = [63, 66, 69], Cm = [61, 64, 68], F7 = [61, 64, 70];
  const upp = m => [[m, 2], [m, 1], [m, 1], [m, 2], [m, 1], [m, 1]];                      // galoppen: ta-da-dam
  const FANFAR = [[[71, 6], [71, 1], [71, 1]], [[71, 6], [71, 1], [71, 1]], [[71, 2], [68, 2], [64, 2], [68, 2]], [[71, 6], [71, 1], [71, 1]]];
  const GALOPP = [upp(71), [[76, 2], [78, 2], [80, 2], [71, 1], [71, 1]], [[71, 2], [71, 1], [71, 1], [76, 2], [80, 1], [80, 1]], [[78, 2], [75, 2], [71, 2], [71, 1], [71, 1]],
    upp(71), [[76, 2], [78, 2], [80, 2], [76, 1], [80, 1]], [[83, 5], [81, 1], [80, 1], [78, 1]], [[76, 2], [80, 2], [76, 2], [71, 1], [71, 1]]];
  const MOLL = [upp(80), [[80, 2], [80, 2], [85, 4]], upp(80), [[76, 2], [75, 2], [73, 2], [80, 1], [80, 1]], upp(80), [[80, 2], [80, 2], [85, 4]], [[82, 2], [80, 2], [78, 2], [76, 2]], [[75, 2], [78, 2], [71, 2], [71, 1], [71, 1]]];
  const TILLMOLL = [...GALOPP.slice(0, 7), [[76, 2], [80, 2], [76, 2], [80, 1], [80, 1]]];
  const GA = [E, E, E, B7, E, E, B7, E], GM = [Cm, Cm, Cm, Cm, Cm, Cm, F7, B7];
  const TELL = [...FANFAR, ...GALOPP, ...TILLMOLL, ...MOLL, ...GALOPP], TELLACKORD = [E, E, E, E, ...GA, ...GA, ...GM, ...GA];
  const GRUND = new Map([[E, 40], [B7, 35], [Cm, 37], [F7, 42]]);
  const TELLTONER = TELL.map(takt => { let p = 0; return takt.map(([m, l]) => { const n = [p, m, l]; p += l; return n; }); });
  const hov = (mal, t, v, f) => { slag(mal, t, .035, v, 'bandpass', f); ton(mal, t, f > 1000 ? 84 : 79, .035, v * .4, { typ: 'triangle', attack: .002 }); };
  /* ---------- Banan i Myntduellen: 16 takter i G, som ett glatt bonusrum i ett 90-talsspel. Egen melodi. Samma skrivsätt som temat. ---------- */
  const klang = (mal, t, m, l, v, over = 24) => [[m, v, l], [m + over, v * .28, l * .35]].forEach(([n, styrka, langd]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(styrka, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + langd); o.connect(g).connect(mal); o.start(t); o.stop(t + langd + .02); });
  const marimba = (mal, t, m, v) => klang(mal, t, m, .38, v), plat = (mal, t, m, l, v) => klang(mal, t, m, Math.max(.35, l), v, 12);       // plat = steelpan, längre och ljusare
  const bongo = (mal, t, f, v) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .04); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g).connect(mal); o.start(t); o.stop(t + .16); };
  const bG = [[59, 62, 67], 43], bF = [[60, 65, 69], 41], bC = [[60, 64, 67], 36], bD = [[62, 66, 69], 38], bEm = [[59, 64, 67], 40], bA = [[61, 64, 67], 45];
  const BANACKORD = [bG, bF, bC, bG, bG, bF, bC, bD, bEm, bC, bG, bD, bEm, bC, bA, bD];
  const BANA = [
    [[0, 79], [3, 76], [4, 74], [6, 71], [10, 74], [11, 76], [12, 79]], [[2, 77], [4, 81], [6, 77], [8, 72], [11, 69], [12, 72]],
    [[0, 76], [3, 72], [4, 76], [6, 79], [8, 84], [12, 79], [14, 76]], [[0, 74], [2, 71], [4, 67], [10, 62], [12, 67], [14, 71]],
    [[0, 79], [3, 76], [4, 74], [6, 71], [10, 74], [11, 76], [12, 79]], [[2, 77], [3, 77], [4, 81], [6, 84], [8, 81], [11, 77], [12, 72]],
    [[0, 76], [2, 79], [4, 76], [6, 72], [8, 74], [10, 76], [12, 72]], [[0, 74], [3, 78], [4, 81], [8, 86], [11, 81], [12, 78], [14, 74]],
    [[0, 83, 6], [6, 79, 2], [8, 76, 6]], [[0, 84, 4], [4, 83, 2], [6, 79, 6], [14, 76, 2]], [[0, 83, 6], [6, 86, 2], [8, 83, 4], [12, 79, 4]], [[0, 81, 8], [10, 78, 2], [12, 74, 4]],
    [[0, 83, 6], [6, 79, 2], [8, 76, 6], [14, 79, 2]], [[0, 84, 4], [4, 88, 4], [8, 84, 4], [12, 79, 4]], [[0, 85, 4], [4, 81, 2], [6, 76, 2], [8, 79, 6]], [[0, 78, 2], [2, 81, 2], [4, 84, 2], [6, 86, 2], [8, 90, 4], [12, 86, 2], [14, 81, 2]]];
  const SLINGOR = {
    bana: { takt: 60 / 116 / 4, langd: 256, steg(mal, t0, i, s) {
      const takt = i >> 4, x = i % 16, [ackord, grund] = BANACKORD[takt], t = t0 + (x % 2 ? s * .28 : 0), pa = takt >= 8;    // varannan sextondel kommer sent, det ger svänget
      if (x === 0 || x === 8 || x === 11) bas(mal, t, .5);
      if (x === 4 || x === 12) virveltrumma(mal, t, .12);
      slag(mal, t, .03, x % 4 === 2 ? .07 : .03, 'highpass', 6500);
      const trumma = { 3: 330, 6: 330, 7: 220, 10: 220, 11: 330, 14: 330, 15: 247 }[x]; if (trumma) bongo(mal, t, trumma, .15);
      const steg = { 0: 0, 3: 12, 6: 7, 8: 0, 11: 12, 14: 7 }[x]; if (steg !== undefined) ton(mal, t, grund + steg, s * 1.5, .26, { typ: 'triangle', filter: 900, attack: .005 });
      if ([2, 5, 7, 10, 13].includes(x)) marimba(mal, t, ackord[(x + takt) % 3], .1);
      BANA[takt].forEach(([p, m, l = 2]) => { if (p !== x) return; if (pa) { plat(mal, t, m, s * l * 1.2, .2); marimba(mal, t, m - 12, .1); } else { marimba(mal, t, m, .26); marimba(mal, t, m - 12, .1); } });
    } },
    galopp: { takt: 60 / 144 / 4, langd: TELL.length * 8, steg(mal, t, i, s) {
      const takt = i >> 3, x = i % 8, fanfar = takt < 4, stor = takt >= 12 && takt < 20 || takt >= 28, ackord = TELLACKORD[takt], grund = GRUND.get(ackord);
      TELLTONER[takt].forEach(([p, m, l]) => {
        if (p !== x) return;
        const kort = l > 2 ? s * l * .9 : s * l * .72;
        if (fanfar) return blas(mal, t, [m, m - 12], kort, .075);
        ton(mal, t, m, kort, .12, { filter: 4200, attack: .006 }); ton(mal, t, m - 12, kort, .06, { typ: 'square', filter: 2000, attack: .006 });
        if (stor) ton(mal, t, m + 12, kort, .035, { filter: 6000, attack: .006 });
      });
      if (fanfar && takt < 2) return;                                 // trumpeterna börjar ensamma
      if (x === 0 || x === 4) { ton(mal, t, x ? grund + (grund > 39 ? -5 : 7) : grund, s * 1.8, .24, { typ: 'square', filter: 600 }); bas(mal, t, stor ? .5 : .32); }
      if (x === 2 || x === 6) { blas(mal, t, ackord, s * 1.1, stor ? .034 : .024); if (stor) virveltrumma(mal, t, .13); }
      if (x % 4 !== 1) hov(mal, t, x % 4 === 0 ? .2 : .12, x % 4 === 0 ? 900 : 1250);
      if (x === 0 && (takt === 4 || takt === 12 || takt === 28)) cymbal(mal, t, .12);
    } },
    tema: { takt: 60 / 132 / 4, langd: 128, steg(mal, t, i, s) {
      const takt = i >> 4, x = i % 16, [ackord, grund] = ACKORD[i >> 3];
      if ([0, 6, 8].includes(x)) bas(mal, t, .55);
      if (x === 4 || x === 12) virveltrumma(mal, t, .22);
      if (x % 2 === 0) hatt(mal, t, x % 4 === 2 ? .1 : .05, x === 14 ? .14 : .04);
      if (x % 2 === 0) ton(mal, t, grund + (x % 4 === 2 ? 12 : 0), s * 1.6, .2, { typ: 'square', filter: 700 });
      if ([3, 6, 11, 14].includes(x)) blas(mal, t, ackord, s * 1.3, .035);
      MELODI[takt].forEach(([p, m, l]) => { if (p === x) { ton(mal, t, m, s * l * .92, .1, { filter: 3600 }); ton(mal, t, m - 12, s * l * .92, .05, { typ: 'square', filter: 1800 }); } });
      if (i === 0) cymbal(mal, t, .08);
    } },
    spanning: { takt: 60 / 112 / 4, langd: 128, steg(mal, t, i, s) {
      const x = i % 16, upp = i >> 5;                                 // allt flyttas upp ett halvt tonsteg varannan takt
      if (x % 4 === 0) ton(mal, t, x % 8 ? 84 : 91, .05, .16, { typ: 'triangle', filter: 5000, attack: .002 });
      if (x % 2 === 0) ton(mal, t, 33 + upp + [0, 0, 3, 0, 5, 0, 3, -1][x / 2], s * 1.7, .24, { typ: 'square', filter: 420 });
      [57, 60, 64].forEach(m => ton(mal, t, m + upp, s * .95, i % 2 ? .012 : .022, { filter: 1500 }));
      if (x === 0 || x === 3) bas(mal, t, .4);
    } }
  };

  /* ---------- Uppspelningen: tonerna läggs i kö en liten bit i förväg ---------- */
  function starta() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); koppla(ctx);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function koppla(c) {
    ctx = c; const tak = ctx.createDynamicsCompressor(); ut = ctx.createGain(); ut.gain.value = VOLYM;
    ut.connect(tak).connect(ctx.destination);
    brus = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = brus.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tysta(tid = .15) {
    if (!slinga) return;
    clearInterval(slinga.ur); const g = slinga.g.gain, t = ctx.currentTime;
    g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + tid); slinga = null;
  }
  function spela(namn) {
    onskad = namn;
    if (!pa || slinga?.namn === namn) return;
    if (!namn) return tysta(.3);
    starta(); tysta();
    const S = SLINGOR[namn], g = ctx.createGain(); g.connect(ut);
    const denna = { namn, g, i: 0, t: ctx.currentTime + .08 };
    const fyll = () => {
      if (denna.t < ctx.currentTime) denna.t = ctx.currentTime + .05;       // fliken har sovit: hoppa fram i stället för att spela i kapp
      while (denna.t < ctx.currentTime + .4) { S.steg(g, denna.t, denna.i % S.langd, S.takt / fart); denna.i++; denna.t += S.takt / fart; }
    };
    denna.ur = setInterval(fyll, 100); slinga = denna; fyll();
  }
  /* Korta ljud. De bryter slingan. */
  const effekt = gor => (...a) => { onskad = null; if (!pa) return; starta(); tysta(.08); gor(ctx.currentTime + .03, ...a); };
  const virvel = (t, sek = 1.6) => {
    const n = Math.round(sek / .045);
    for (let i = 0; i < n; i++) slag(ut, t + i * .045, .07, .05 + .2 * (i / n) ** 1.5, 'bandpass', 1900);
    for (let i = 0; i < sek / .09; i++) ton(ut, t + i * .09, 38, .09, .06 + .1 * i * .09 / sek, { typ: 'triangle', filter: 300 });
  };
  const vinst = t => {
    cymbal(ut, t, .25); bas(ut, t, .7);
    [[0, [67], .12], [.13, [72], .12], [.26, [76], .12], [.4, [67, 72, 76, 79], .34], [.76, [65, 69, 72, 77], .16], [.94, [67, 72, 76, 79, 84], 1.5]].forEach(([d, toner, l]) => blas(ut, t + d, toner, l, .07));
    [.4, .76, .94].forEach(d => { bas(ut, t + d, .6); virveltrumma(ut, t + d, .2); }); cymbal(ut, t + .94, .3);
    for (let i = 0; i < 14; i++) ton(ut, t + .95 + i * .07, 84 + [0, 4, 7, 12][i % 4], .09, .05, { typ: 'triangle', filter: 6000 });
    ton(ut, t + .94, 36, 1.3, .25, { typ: 'square', filter: 500 });
  };
  const klarat = t => {                                                // snabb löpning uppåt, två ackord och glitter
    [67, 71, 74, 79, 83, 86].forEach((m, i) => marimba(ut, t + i * .07, m, .3));
    [[.48, [77, 81, 84], 41], [.7, [79, 83, 86, 91], 43]].forEach(([d, a, g]) => { a.forEach(m => plat(ut, t + d, m, d > .5 ? 1.5 : .3, .15)); ton(ut, t + d, g, d > .5 ? .8 : .18, .28, { typ: 'triangle', filter: 900 }); bas(ut, t + d, .6); virveltrumma(ut, t + d, .14); });
    for (let i = 0; i < 10; i++) klang(ut, t + .8 + i * .06, 91 + [0, 4, 7, 12][i % 4], .25, .05); cymbal(ut, t + .7, .14);
  };
  const malgang = t => {                                               // som uvertyrens slut: dominant och tonika om vartannat
    [[0, B7, 35], [.2, E, 40], [.4, B7, 35], [.6, E, 40], [.8, E, 40], [1, E, 40], [1.2, E, 40]].forEach(([d, a, g], i) => {
      const l = i === 6 ? 1.6 : .14; blas(ut, t + d, [...a, a[0] + 12, a[1] + 12], l, .06); ton(ut, t + d, g, l, .22, { typ: 'square', filter: 600 }); bas(ut, t + d, .6); virveltrumma(ut, t + d, .18);
    });
    cymbal(ut, t, .2); cymbal(ut, t + 1.2, .3);
  };
  const forlust = t => { [[0, 62, .34], [.4, 61, .34], [.8, 60, .34]].forEach(([d, m, l]) => ton(ut, t + d, m, l, .2, { filter: 1100, attack: .05, vibrato: 18 })); ton(ut, t + 1.2, 59, 1.3, .22, { filter: 900, attack: .05, till: 57.5, vibrato: 55 }); };

  /* Myntet: tummen knäpper till, sedan klirrar det svagare för varje studs. Bryter inte slingan. */
  function mynt(tider) {
    if (!pa) return; starta(); const t = ctx.currentTime + .02;
    const klirr = (nar, v, l) => [[98, 1], [105.2, .6], [110.7, .35]].forEach(([m, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = hz(m); g.gain.setValueAtTime(v * d, nar); g.gain.exponentialRampToValueAtTime(.001, nar + l); o.connect(g).connect(ut); o.start(nar); o.stop(nar + l); });
    klirr(t, .12, .5); tider.forEach((s, i) => klirr(t + s, .2 / (i + 1), .35 / (i + 1)));
  }

  function satt(ny) {
    pa = ny; try { localStorage.setItem(NYCKEL, pa ? 'pa' : 'av'); } catch { /* valet gäller ändå tills sidan stängs */ }
    if (pa) { starta(); spela(onskad); } else { tysta(.1); if (ctx) ctx.suspend(); }
    knappar.forEach(rita);
  }
  const rita = k => { k.setAttribute('aria-pressed', pa); k.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>${pa ? '' : '<path d="M3 3l18 18"/>'}</svg>Musik`; k.title = pa ? 'Stäng av musiken' : 'Sätt på musiken'; };
  function knapp(el) { const k = document.createElement('button'); k.type = 'button'; k.className = 'pt-pill musikknapp'; k.onclick = () => satt(!pa); rita(k); knappar.push(k); el.append(k); }
  /* Är fliken dold ska det vara tyst */
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ctx && pa) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });

  return { spela, mynt, fart: f => { fart = f; }, malgang: effekt(malgang), klarat: effekt(klarat), virvel: effekt(virvel), vinst: effekt(vinst), forlust: effekt(forlust), knapp,
    /* Bara för provet: spelar in ett ljud utan högtalare */
    async prov(namn, sek) { const o = new OfflineAudioContext(1, 44100 * sek, 44100), S = SLINGOR[namn]; koppla(o); if (S) for (let i = 0; i * S.takt < sek; i++) S.steg(ut, i * S.takt, i % S.langd, S.takt); else ({ virvel, vinst, forlust, malgang, klarat })[namn](.02); const b = await o.startRendering(); ctx = null; return b.getChannelData(0); } };
})();
