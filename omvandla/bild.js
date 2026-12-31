/* Bilderna: staven med skala under, hundrarutan och kartan över vad eleven kan. */
const Bild = (() => {
  const svg = (v, h, inne, namn, klass = '') => `<svg class="knepbild stav ${klass}" viewBox="0 0 ${v} ${h}" style="--b:${v};--h:${h}" role="img" aria-label="${namn}">${inne}</svg>`;
  const ord = (id, k, exakt) => k === 'b' ? id : Omv.text(id, k, exakt);      // utan uppställt bråk, för bildens text
  /* Staven är en hel. Delen som eleven ska omvandla är färgad, i två färger när knepet lägger ihop två tal.
     hela = true visar bara talets egna delar, för knepet "hur många sådana går det på en hel?".
     over = texten ovanför den färgade delen, under = [[läge 0 till 1, text]] på skalan. */
  function stav(id, over, under, hela = false) {
    const [t, n] = Omv.delar(id), K = Omv.KNEP[id], d = K.typ === 'forlang' && !hela ? n * K.med : n, B = 400, X = 34, Y = 36, H = 66, x = v => X + v * B;
    let ut = '';
    for (let i = 0; i < d; i++) {
      const fylld = (i + .5) / d < t / n, andra = K.typ === 'plus' && !hela && (i + .5) / d > Omv.varde(K.a);
      ut += `<rect x="${x(i / d)}" y="${Y}" width="${B / d}" height="${H}" class="${fylld ? (andra ? 'ar-b' : 'ar-a') : 'ar-tom'}"/>`;
    }
    if (d > n) for (let i = 1; i < n; i++) ut += `<path class="grans" d="M${x(i / n)} ${Y}v${H}"/>`;      // femtedelarna i en stav med tiondelar
    ut += `<path class="ram" d="M${X} ${Y}h${B}v${H}h${-B}z"/>`;
    if (over) ut += `<path class="klammer" d="M${X + 2} ${Y - 5}v-6H${x(t / n) - 2}v6"/><text x="${x(t / n / 2)}" y="${Y - 17}" text-anchor="middle">${over}</text>`;
    ut += under.map(([v, s]) => `<path class="streck" d="M${x(v)} ${Y + H}v9"/><text x="${x(v)}" y="${Y + H + 28}" text-anchor="middle">${s}</text>`).join('');
    return svg(B + 2 * X, Y + H + 36, ut, `En stav delad i ${d} lika delar. ${t * d / n} av dem är färgade.`);
  }
  /* Hundrarutan. Hundradelar fylls stapel för stapel, så att varje full stapel är en tiondel. Med grupp visas i stället hur många lika delar rutan består av. */
  const GRUPP = { 20: [5, 1], 25: [2, 2], 50: [2, 1], 100: [1, 1] };
  function hundra(id, over, grupper) {
    const S = 22, X = 12, Y = over ? 34 : 6, n = Omv.delar(id)[1], h = Omv.varde(id) * 100, [gb, gh] = GRUPP[n] || [1, 10]; let ut = '';
    for (let k = 0; k < 10; k++) for (let r = 0; r < 10; r++) {
      const nr = k * 10 + r, med = grupper ? (k < gb && r < gh ? 1 : 0) : Math.max(0, Math.min(1, h - nr)), full = !grupper && nr < Math.floor(h / 10 + 1e-9) * 10, x = X + k * S, y = Y + r * S;
      ut += `<rect x="${x}" y="${y}" width="${S}" height="${S}" class="${med === 1 ? (full || grupper ? 'ar-a' : 'ar-b') : 'ar-tom'}"/>`;
      if (med > 0 && med < 1) ut += `<rect x="${x}" y="${y}" width="${S * med}" height="${S}" class="ar-b"/>`;
    }
    if (grupper) for (let k = 0; k < 10; k += gb) for (let r = 0; r < 10; r += gh) ut += `<path class="grans" d="M${X + k * S} ${Y + r * S}h${gb * S}v${gh * S}h${-gb * S}z"/>`;
    ut += `<path class="ram" d="M${X} ${Y}h${10 * S}v${10 * S}h${-10 * S}z"/>`;
    if (over) ut += `<text x="${X}" y="22">${over}</text>`;
    return svg(10 * S + 2 * X, Y + 10 * S + 8, ut, `En ruta med hundra små rutor. ${Omv.text(id, 'p')} av rutan är färgad.`, 'ar-hundra');
  }
  /* Bilden till knepet i en uppgift. Svaret står aldrig i bilden, utom det tal som eleven får i frågan. */
  function knep(u) {
    const [t, n] = Omv.delar(u.p), k = u.till === 'b' ? u.fran : u.till, K = Omv.KNEP[u.p];
    if (n >= 20 || u.f === 'dp') return hundra(u.p, u.till === 'b' ? ord(u.p, k, true) : '', u.f !== 'dp');
    const under = [[0, '0'], [1, k === 'p' ? `100${Omv.NB}%` : '1']];
    if (u.till === 'b') { if (t > 1) under.push([1 / n, ord(`1/${n}`, k, true)]); return stav(u.p, ord(u.p, k, true), under, true); }
    const stod = K.av || K.a || (n === 10 && t > 1 || n === 5 ? '1/10' : u.p === '2/3' ? '1/3' : null);
    if (stod) under.push([Omv.varde(stod), ord(stod, k, true)]);
    return stav(u.p, '?', under);
  }
  /* Bilden när man tittar på ett tal i lugn och ro: alla tre skrivsätten syns */
  function visa(id) { const [t, n] = Omv.delar(id), p = Omv.text(id, 'p'); return n >= 20 ? hundra(id, p, true) : stav(id, p, [[0, '0'], [t / n, Omv.text(id, 'd')], [1, '1']]); }

  /* Kartan: ett kort för varje tal, i familjer. När omvandlingen sitter syns svaret. Ett tryck öppnar talet (sida.js). */
  function karta(fakta, form) {
    const [a, b] = Omv.FORMER[form] || Omv.FORMER.bp;
    const kort = id => { const n = Traning.niva(fakta[id]); return `<button type="button" class="kc ar-${n}" data-visa="${id}" aria-label="${id}, ${Traning.NAMN[n].toLowerCase()}"><span>${Omv.text(id, a)}</span><span>${n === 'sitter' ? Omv.text(id, b) : ''}</span></button>`; };
    return `<div class="omvkarta">${Omv.FAMILJER.map(([, namn, tal]) => [namn, tal.filter(id => Omv.finns(id, form))]).filter(f => f[1].length).map(([namn, tal]) => `<div role="group" aria-label="${namn}"><p>${namn}</p><div>${tal.map(kort).join('')}</div></div>`).join('')}</div>`;
  }
  return { stav, hundra, knep, visa, karta };
})();
