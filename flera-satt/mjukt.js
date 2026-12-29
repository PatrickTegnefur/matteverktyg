/* Mjuka rörelser för metodkorten: de växer och krymper, glider till sin nya plats och tonar in.
   Bara utseendet: korten har redan sitt nya innehåll när rörelsen börjar. Med minskad rörelse i datorns inställningar sker allt direkt. */
const Mjukt = (() => {
  const TID = 420, KURVA = 'cubic-bezier(.3,.7,.2,1)', stilla = matchMedia('(prefers-reduced-motion: reduce)'), pagar = new WeakMap();
  const kor = (e, bilder, mer) => stilla.matches || !e ? null : e.animate(bilder, { duration: TID, easing: KURVA, ...mer });
  const knapp = k => k.querySelector('[data-hopp="1"]').getBoundingClientRect().top;
  let ankrat = null;      // kortet som sidan följer just nu. Bara ett i taget, annars drar de sidan åt olika håll.
  const klar = k => { pagar.get(k)?.(); pagar.get(ankrat)?.(); };

  /* Bilden och texten växer fram, eller fälls ihop. y är var knappen var: sidan följer med, så att den är kvar under fingret. */
  function vik(k, oppna, y) {
    // Räknar bara hur långt knappen har flyttats på sidan, så att det går att rulla själv under tiden
    const start = y + scrollY; let rullat = 0;
    const folj = () => { if (y === undefined) return; const s = scrollY; scrollBy({ top: knapp(k) + s - start - rullat, behavior: 'instant' }); rullat += scrollY - s; };
    if (stilla.matches) return folj();
    if (!oppna) k.classList.remove('ar-start');
    k.classList.add('ar-vikning');
    const l = [...k.querySelectorAll(':scope > .metod__bild, :scope > .metod__sager')].map(e => {
      const s = getComputedStyle(e), full = { height: `${e.getBoundingClientRect().height}px`, minHeight: '0px', paddingTop: s.paddingTop, paddingBottom: s.paddingBottom, opacity: 1 };
      const tom = { height: '0px', minHeight: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
      return kor(e, oppna ? [tom, full] : [full, tom], { fill: 'both' });
    });
    let slut = false;
    const avsluta = () => { if (slut) return; slut = true; pagar.delete(k); l.forEach(a => a.cancel()); k.classList.remove('ar-vikning'); if (!oppna) k.classList.add('ar-start'); if (k.isConnected) folj(); };
    pagar.set(k, avsluta); if (y !== undefined) ankrat = k;
    const ruta = () => { if (slut) return; if (!k.isConnected) return avsluta(); folj(); requestAnimationFrame(ruta); };
    ruta(); Promise.all(l.map(a => a.finished)).then(avsluta, () => {});
  }

  /* När alla kort ritas om: kom ihåg vilka som var öppna och var de låg */
  const fore = (lista, yta) => new Map(lista.map((m, i) => [m.id, yta.children[i]]).filter(([, k]) => k).map(([id, k], i) => [id, { oppet: !k.classList.contains('ar-start'), plats: i, y: k.getBoundingClientRect().top }]));
  function efter(forut, lista, yta) {
    if (stilla.matches) return;
    lista.forEach((m, i) => {
      const f = forut.get(m.id), k = yta.children[i]; if (!f) return;
      const oppet = !k.classList.contains('ar-start'), dy = f.y - k.getBoundingClientRect().top;
      if (f.plats !== i) kor(k, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }]);
      if (f.oppet !== oppet) vik(k, oppet);
    });
  }

  /* Helskärm: fönstret växer ut från kortets plats */
  const oppnaStort = (k, r) => kor(k, [{ clipPath: `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 16px)` }, { clipPath: 'inset(0 round 0)' }]);
  const tona = k => kor(k, [{ opacity: 0 }, { opacity: 1 }]);
  const kommer = l => l.forEach((k, i) => kor(k, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { delay: Math.min(i, 6) * 35, fill: 'backwards' }));
  return { vik, klar, knapp, fore, efter, oppnaStort, tona, in: kommer };
})();
