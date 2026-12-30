/* Algebraloppet som brädspel på papper: spelplan, 24 kort, facit, regler och pjäser. Fyra liggande A4. */
const Utskrift = (() => {
  const U = Uttryck, ANTAL = 24;
  const LOGGA = '<img class="logga" src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" alt="">';

  /* 24 olika kort, jämnt fördelade över nivåns mönster och i blandad ordning */
  function dra(niva) {
    const blanda = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const hogar = blanda(Spel.allaKort(niva).map(m => blanda(m.kort)).filter(h => h.length)), ut = [];
    while (ut.length < ANTAL) for (const h of hogar) if (h.length && ut.length < ANTAL) ut.push(h.pop());
    return blanda(ut);
  }

  function plansidan(varld, plan) {
    if (varld.pixel) return `<canvas width="1824" height="1200"></canvas>${plan('t', '0 -60 912 600', '')}`;
    return plan('t', '0 -80 900 591', '<text class="plantitel" x="450" y="-30">Algebraloppet</text>');
  }
  /* Kartan förstoras sex gånger med skarpa kanter, så att pixlarna inte blir suddiga på papperet */
  function ritaKarta(c) {
    const liten = document.createElement('canvas'); liten.width = Pixel.KOL * Pixel.T; liten.height = Pixel.RAD * Pixel.T;
    Pixel.karta(liten.getContext('2d'), Spel.HOPP);
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(liten, 3 * 16, 2 * 16 - 20, 304, 200, 0, 0, 1824, 1200);
  }

  function facit(niva, kort) {
    const kast = Spel.allaKast(niva), tva = kast[0].y !== undefined, namn = tva ? ['x', 'y'] : ['x'];
    const huvud = namn.map((v, i) => `<tr>${i ? '' : `<th rowspan="${namn.length}">Kort</th><th rowspan="${namn.length}">Uttryck</th>`}${kast.map(k => `<th><i>${v}</i> = ${U.siffra(k[v])}</th>`).join('')}</tr>`).join('');
    const tabell = (fran, till) => `<table class="facit${tva ? ' facit--tat' : ''}">${huvud}${kort.slice(fran, till).map((k, i) => `<tr><th>${fran + i + 1}</th><td>${U.html(k.n)}</td>${k.v.map(v => `<td>${U.siffra(v)}</td>`).join('')}</tr>`).join('')}</table>`;
    return tva ? `<div class="facitdelar facitdelar--en">${tabell(0, 24)}</div>` : `<div class="facitdelar">${tabell(0, 12)}${tabell(12, 24)}</div>`;
  }

  function regler(niva) {
    const { SYNA_RATT: R, SYNA_FEL: F } = Spel, tarning = niva.variabler ? 'Kasta tärningen två gånger. Första kastet är <i>x</i> och andra är <i>y</i>. Kasta om vid 5 och 6.'
      : niva.sidor[0] < 0 ? 'Kasta tärningen. 1, 2 och 3 är som vanligt, men 4 betyder <i>x</i> = −1, 5 betyder <i>x</i> = −2 och 6 betyder <i>x</i> = −3.' : 'Kasta tärningen. Den visar vad <i>x</i> är värt.';
    return `<div><h2>Så spelar ni</h2>
      <p>Ni behöver en vanlig tärning, papper och penna. Klipp ut korten och pjäserna. Blanda korten och lägg upp fyra med framsidan upp.</p>
      <ol><li>${tarning}</li><li>Välj ett av de fyra korten. Räkna ut vad uttrycket är värt och säg svaret.</li>
      <li>Den andra räknar också, och godkänner eller synar svaret.</li>
      <li>Titta i facit. Rätt svar: gå lika många steg som värdet.${niva.min < 0 ? ' Är värdet negativt går du bakåt, men aldrig längre än till start.' : ''} Fel svar: stå kvar.</li>
      <li>Den som synade ett fel går ${R} steg. Den som synade ett rätt svar backar ${F}. Ingen kan gå i mål genom att syna.</li>
      <li>Landar du på en gul eller grå ruta efter ditt drag följer du pilen.</li>
      <li>Lägg det använda kortet underst i högen och vänd upp ett nytt. Nu är det den andras tur.</li></ol>
      <h3>Vem vinner?</h3><p>Den som först når målet vinner. Du behöver inte komma exakt dit. Gick den som började i mål får den andra ett sista drag. Når båda målet blir det oavgjort.</p></div>`;
  }

  function pjaser(varld) {
    const vy = varld.pixel ? '-27 -53 54 54.5' : '-40 -72 80 75', en = (f, i) => `<div>${[0, 1].map(k => k ? `<svg viewBox="${vy}" class="p${i}">${f.rita(i)}</svg>` : `<i></i><svg viewBox="${vy}" class="p${i}">${f.rita(i)}</svg>`).join('')}<i></i></div>`;
    return `<div><h2>Pjäser att klippa ut</h2><p>Klipp längs de streckade linjerna. Vik på mitten och vik ut flikarna, så står pjäsen.</p><div class="pjaser">${[0, 1].map(i => varld.figurer.map(f => en(f, i)).join('')).join('')}</div></div>`;
  }

  function bygg(rot, { niva, varld, plan }) {
    const kort = dra(niva);
    rot.innerHTML = `<section class="blad blad--plan">${plansidan(varld, plan)}${LOGGA}</section>
      <section class="blad"><div class="tryckkort">${kort.map((k, i) => `<div><small>${i + 1}</small><span>${U.html(k.n)}</span></div>`).join('')}</div><p class="kortfot">Algebraloppet, ${niva.namn.toLowerCase()} (åk ${niva.ak}). Klipp längs de streckade linjerna.</p>${LOGGA}</section>
      <section class="blad"><h2>Facit: ${niva.namn.toLowerCase()}</h2>${facit(niva, kort)}${LOGGA}</section>
      <section class="blad"><div class="blad--regler">${regler(niva)}${pjaser(varld)}</div>${LOGGA}</section>`;
    const c = rot.querySelector('canvas'); if (c) ritaKarta(c);
    return kort;
  }
  return { bygg };
})();
