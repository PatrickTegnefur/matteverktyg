/* Pricka talet: sidan. Talen och poängen finns i spel.js. */
(() => {
  const $ = id => document.getElementById(id), S = Spel, MINNE = 'pm-pricka', LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  /* Bara vald nivå och bästa poäng per nivå sparas */
  let val = { niva: 'decimaltal', rekord: {} };
  try { val = { ...val, ...JSON.parse(localStorage.getItem(MINNE) || '{}') }; } catch (e) { /* första gången */ }
  const franAdress = location.hash.slice(1); if (S.NIVAER.some(n => n.id === franAdress)) val.niva = franAdress;
  const spara = () => { try { localStorage.setItem(MINNE, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };

  /* o = omgången: { fragor, svar: [gissningar], ovning }. plats = båtens plats från 0 till 1. lage = 'sikta', 'dyker' eller 'svar'. */
  let o = null, plats = .5, lage = 'sikta', dyk = 0;
  const summa = () => o.svar.reduce((s, g, i) => s + S.poang(S.fel(o.fragor[i], g)), 0);

  function visaDel(id) { ['start', 'spel', 'slut'].forEach(x => { $(x).hidden = x !== id; }); }
  function ritaStart() {
    visaDel('start');
    $('nivaer').innerHTML = S.NIVAER.map(n => `<button type="button" data-niva="${n.id}" aria-pressed="${n.id === val.niva}"><span><b>${n.namn}</b>${n.kort}</span><i>${n.ex}</i><small>Åk ${n.ak}${val.rekord[n.id] ? `, ditt rekord: ${val.rekord[n.id]} poäng` : ''}</small></button>`).join('');
  }
  $('nivaer').onclick = e => { const k = e.target.closest('button'); if (!k) return; val.niva = k.dataset.niva; spara(); ritaStart(); document.querySelector(`[data-niva="${val.niva}"]`).focus(); };
  $('starta').onclick = () => borja(S.omgang(val.niva), false);
  $('avsluta').onclick = () => { dyk++; o = null; ritaStart(); $('starta').focus(); };
  function borja(fragor, ovning) { o = { fragor, svar: [], ovning }; visaDel('spel'); nasta(); }
  function nasta() { if (o.svar.length === o.fragor.length) return slut(); lage = 'sikta'; plats = .5; rita(); $('dyk').focus({ preventScroll: true }); }

  /* ---------- Scenen ritas i bildpunkter, så att den fyller ytan utan att bilden töjs ---------- */
  const matt = () => { const r = $('scen').getBoundingClientRect(), b = Math.max(300, r.width), h = Math.max(300, r.height), smal = b < 700; return { b, h, m: smal ? 36 : 90, yta: Math.round(h * (smal ? .4 : .39)), botten: h - (smal ? 124 : 104) }; };
  const X = (d, p) => d.m + p * (d.b - 2 * d.m), f1 = n => n.toFixed(1);
  const BAT = '<path fill="#7A4E24" stroke="#100E28" stroke-width="3" stroke-linejoin="round" d="M-46-20H46L32 4H-32z"/><path fill="#fff" stroke="#100E28" stroke-width="3" stroke-linejoin="round" d="M-24-20v-22H16v22z"/><path fill="#6DB3FF" stroke="#100E28" stroke-width="2.500" d="M-16-36h10v9h-10zM0-36h10v9H0z"/><path fill="none" stroke="#100E28" stroke-width="3" d="M26-20v-42"/><path fill="#EC6095" stroke="#100E28" stroke-width="2.500" stroke-linejoin="round" d="M26-62l22 8-22 8z"/><path fill="#EC6095" stroke="#100E28" stroke-width="3" stroke-linejoin="round" d="M0 30l-9-15H9z"/>';
  const DYKARE = '<g stroke="#100E28" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"><path fill="#FDD04E" d="M-19-40h9v26h-9z"/><path fill="#F4A261" d="M-11-22h22v26h-22z"/><path fill="none" stroke-width="6" stroke="#F4A261" d="M-10-14l-10 14M10-14l10 14"/><path fill="#3D3A4B" d="M-10 4h8v14l-9 5zM2 4h8l1 19-9-5z"/><circle fill="#FDD04E" cy="-36" r="16"/><circle fill="#CDEFF0" cy="-36" r="9.500"/></g>';
  const KISTA = oppen => `<g stroke="#100E28" stroke-width="3" stroke-linejoin="round">${oppen ? '<g class="gnistor"><path fill="#FDD04E" stroke-width="2" d="M-22-26a7 7 0 0 1 12-6 8 8 0 0 1 14-2 8 8 0 0 1 14 5l4 5h-46z"/><path fill="none" stroke="#FDD04E" stroke-width="4" stroke-linecap="round" d="M0-46v-12M-20-42l-8-10M20-42l8-10"/></g><path fill="#96673A" d="M-28-24l-6-14 6-4 8 18z"/>' : '<path fill="#A9713A" d="M-28-22c0-14 8-20 28-20s28 6 28 20z"/>'}<path fill="#C98F4E" d="M-28-22h56V4h-56z"/><path fill="#FDD04E" d="M-6-26H6v12H-6z"/></g>`;
  const FISK = (x, y, s, farg) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" opacity=".85"><path fill="${farg}" d="M-22 0c8-13 26-13 36 0-10 13-28 13-36 0zM-18 0l-14-10v20z"/><circle fill="#100E28" cx="5" cy="-3" r="2.200"/></g>`;

  function scen() {
    const d = matt(), f = o.fragor[Math.min(o.svar.length - (lage === 'sikta' ? 0 : 1), o.fragor.length - 1)], { b, h, yta, botten } = d, klar = lage === 'svar', mitt = (yta + botten) / 2;
    const vag = (y, a) => { let s = `M0 ${y}`; for (let x = 0; x < b; x += 60) s += `q15 ${-a} 30 0t30 0`; return s + `V${h}H0z`; };
    let s = `<rect width="${b}" height="${h}" fill="var(--himmel)"/><circle cx="${f1(b * .84)}" cy="${f1(yta * .62)}" r="30" fill="var(--sol)"/><g fill="var(--moln)"><path d="M${f1(b * .1)} ${f1(yta * .66)}h92a17 17 0 0 0-14-27 27 27 0 0 0-50-5 20 20 0 0 0-28 32z"/><path d="M${f1(b * .7)} ${f1(yta * .56)}h68a13 13 0 0 0-11-20 20 20 0 0 0-37-4 15 15 0 0 0-20 24z"/></g>`;
    s += `<path d="${vag(yta, 5)}" fill="var(--hav)"/><path d="${vag(yta + (botten - yta) * .45, 6)}" fill="var(--hav2)"/><path d="${vag(yta + (botten - yta) * .78, 6)}" fill="var(--hav3)"/>`;
    s += FISK(b * .16, mitt + 20, 1, '#F4A261') + FISK(b * .8, mitt - 6, .8, '#FDD785') + FISK(b * .87, mitt + 34, 1.1, '#EC6095');
    s += `<path fill="var(--sand)" d="M0 ${botten - 4}q${b * .12}-16 ${b * .25} 0t${b * .25} 0 ${b * .25} 0 ${b * .25} 0V${h}H0z"/>`;
    for (const x of [.045, .955]) s += `<path fill="none" stroke="#377A3A" stroke-width="7" stroke-linecap="round" d="M${f1(b * x)} ${botten + 6}c-14-20 12-30 0-56M${f1(b * x + 14)} ${botten + 6}c10-14-8-24 2-40"/>`;
    // Tallinjen är vattenytan. Före dyket syns bara ändarna, och noll när den ligger i mitten.
    const lin = yta + 2, delar = klar ? 10 : f.min < 0 ? 2 : 1, tal = (p) => S.skriv(f.min + p * (f.max - f.min));
    s += `<path d="M${d.m} ${lin}H${b - d.m}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
    for (let i = 0; i <= delar; i++) { const p = i / delar, stor = p === 0 || p === 1 || f.min < 0 && p === .5; if (!stor && b < 700 && i % 2) { s += `<path class="streck" d="M${f1(X(d, p))} ${lin - 7}v14"/>`; continue; } s += `<path class="streck" d="M${f1(X(d, p))} ${lin - (stor ? 16 : 8)}v${stor ? 32 : 16}"/><text x="${f1(X(d, p))}" y="${lin + (stor ? 42 : 32)}"${stor ? '' : ' class="smatal"'}>${tal(p)}</text>`; }
    if (klar) {
      const g = X(d, o.svar[o.svar.length - 1]), m = X(d, f.plats), traff = S.fel(f, o.svar[o.svar.length - 1]) <= .03;
      s += `<path d="M${f1(m)} ${lin + 52}V${botten - 40}" stroke="#FDD04E" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round"/><g transform="translate(${f1(m)} ${botten})">${KISTA(traff)}</g>`;
      if (Math.abs(g - m) > 46) s += `<path d="M${f1(g + (m > g ? 26 : -26))} ${botten - 14}H${f1(m + (m > g ? -36 : 36))}" stroke="#fff" stroke-width="4" stroke-dasharray="8 8"/>`;
      s += `<g transform="translate(${f1(g)} ${botten - (Math.abs(g - m) < 40 ? 48 : 22)})">${DYKARE}</g>`;
    }
    s += `<rect class="ytan" id="ytan" width="${b}" height="${h}" fill="transparent"/><g class="bat" id="bat" style="transform:translateX(${f1(X(d, plats))}px)" pointer-events="none"><g transform="translate(0 ${lin - 8})">${BAT}</g></g><g id="dykaren"></g>`;
    $('scen').innerHTML = `<svg viewBox="0 0 ${b} ${h}" role="slider" tabindex="-1" aria-label="Båtens plats på tallinjen från ${S.skriv(f.min)} till ${S.skriv(f.max)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(plats * 100)}">${s}</svg>`;
    return { d, f, lin };
  }
  function rita() {
    const { f } = scen(), nr = lage === 'sikta' ? o.svar.length + 1 : o.svar.length, bast = val.rekord[val.niva];
    $('runda').innerHTML = `${o.ovning ? 'Övning' : 'Dyk'}<br><b>${nr} av ${o.fragor.length}</b>`;
    const s = lage === 'dyker' ? summa() - S.poang(S.fel(f, o.svar[o.svar.length - 1])) : summa();
    $('poangen').innerHTML = o.ovning ? 'Räknas inte<br><b>Träna i lugn och ro</b>' : `Poäng${bast ? `, rekord ${bast}` : ''}<br><b>${s}</b>`;
    $('skylt').innerHTML = `<span>${f.html}</span>`; $('spel').dataset.lage = lage;
    $('dyk').textContent = lage === 'svar' ? (o.svar.length === o.fragor.length ? 'Visa resultat' : 'Nästa tal') : 'Dyk!'; $('dyk').disabled = lage === 'dyker';
    document.querySelectorAll('[data-flytta]').forEach(k => { k.disabled = lage !== 'sikta'; });
    if (lage !== 'svar') { $('svar').innerHTML = ''; return; }
    const x = S.fel(f, o.svar[o.svar.length - 1]), spann = f.max - f.min, din = f.min + o.svar[o.svar.length - 1] * spann, dec = Math.max(0, 2 - Math.round(Math.log10(spann)));
    $('svar').innerHTML = `<b>${S.omdome(x)} ${o.ovning ? '' : `+${S.poang(x)}`}</b>${f.lika ? `<span class="rad">${f.html} ${f.lika}</span>` : ''}<span class="rad">${x <= .01 ? 'Du hittade skatten!' : `Du dök vid ungefär ${S.skriv(din, dec)}.`}</span>`;
    // Rutan läggs där den inte skymmer skatten eller dykaren
    const g = o.svar[o.svar.length - 1], langst = [.5, .2, .8].map(q => [Math.min(Math.abs(q - g), Math.abs(q - f.plats)) + (q === .5 ? .02 : 0), q]).sort((a, c) => c[0] - a[0])[0][1];
    $('svar').style.left = matchMedia('(max-width: 860px)').matches ? '' : `${langst * 100}%`;
  }

  /* ---------- Styra båten ---------- */
  function flytta(p, drar) { if (lage !== 'sikta') return; plats = Math.min(1, Math.max(0, p)); const b = $('bat'); b.classList.toggle('drar', !!drar); b.style.transform = `translateX(${f1(X(matt(), plats))}px)`; $('scen').firstChild.setAttribute('aria-valuenow', Math.round(plats * 100)); }
  const franPekare = e => { const d = matt(); return (e.clientX - $('scen').getBoundingClientRect().left - d.m) / (d.b - 2 * d.m); };
  let drar = false;
  $('scen').onpointerdown = e => { if (lage !== 'sikta') return; drar = true; $('scen').setPointerCapture(e.pointerId); flytta(franPekare(e)); };
  $('scen').onpointermove = e => { if (drar) flytta(franPekare(e), true); };
  $('scen').onpointerup = $('scen').onpointercancel = () => { drar = false; };
  /* Knapparna flyttar ett litet steg, och fortsätter så länge de hålls nere */
  let halls = 0; const slapp = () => { clearInterval(halls); };
  document.querySelectorAll('[data-flytta]').forEach(k => { const r = Number(k.dataset.flytta);
    k.onpointerdown = () => { flytta(plats + r * .005); slapp(); const fran = Date.now(); halls = setInterval(() => { if (Date.now() - fran > 300) flytta(plats + r * .006, true); }, 30); };
    k.onpointerup = k.onpointerleave = k.onpointercancel = slapp; k.onclick = e => { if (!e.detail) flytta(plats + r * .005); }; });
  addEventListener('keydown', e => { if (!o || $('spel').hidden || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; e.preventDefault(); flytta(plats + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? .05 : e.repeat ? .01 : .005), e.repeat); });

  $('dyk').onclick = async () => {
    if (lage === 'svar') return nasta(); if (lage !== 'sikta') return;
    o.svar.push(plats); lage = 'dyker'; const nr = ++dyk; rita();
    if (!LUGN.matches) {
      const d = matt(), x = X(d, plats), e = $('dykaren'), ned = d.botten - d.yta - 22;
      e.innerHTML = `<g transform="translate(${f1(x)} ${d.yta})"><g class="faller"><g>${DYKARE}</g></g>${[0, 1, 2, 3, 4].map(i => `<circle class="bubbla" cx="${(i % 2 ? 1 : -1) * (6 + i * 3)}" r="${4 + i % 3 * 2}" fill="#fff" opacity="0"/>`).join('')}</g>`;
      e.querySelectorAll('.bubbla').forEach((c, i) => c.animate([{ transform: `translateY(${ned * (.25 + i * .15)}px)`, opacity: .8 }, { transform: `translateY(${ned * (.25 + i * .15) - 70}px)`, opacity: 0 }], { duration: 800, delay: 250 + i * 170, fill: 'backwards' }));
      await e.querySelector('.faller').animate([{ transform: 'translateY(-34px)' }, { transform: 'translateY(-62px)', offset: .16, easing: 'ease-in' }, { transform: 'translateY(20px)', offset: .34, easing: 'linear' }, { transform: `translateY(${ned}px)` }], { duration: 1500, fill: 'forwards', easing: 'ease-out' }).finished.catch(() => {});
      if (nr !== dyk || !o) return;
    }
    lage = 'svar'; rita(); $('dyk').focus({ preventScroll: true });
  };
  new ResizeObserver(() => { if (o && !$('spel').hidden && lage !== 'dyker') scen(); }).observe($('scen'));

  /* ---------- Resultatet ---------- */
  function slut() {
    const s = summa(), fore = val.rekord[val.niva] || 0, nytt = !o.ovning && s > fore, missar = o.fragor.filter((f, i) => S.fel(f, o.svar[i]) > S.MISS);
    if (nytt) { val.rekord[val.niva] = s; spara(); }
    visaDel('slut');
    $('slut').innerHTML = `<div class="titel"><h2>${o.ovning ? (missar.length ? 'Bra tränat!' : 'Alla satt!') : `${S.skriv(s)} av ${S.skriv(o.fragor.length * 100)} poäng`}</h2><p>${o.ovning ? 'De här talen missade du förut.' : nytt && fore ? `Nytt rekord! Ditt förra var ${fore}.` : nytt ? 'Det är ditt första rekord. Kan du slå det?' : `Ditt rekord är ${fore}.`}</p></div>
      <div class="kort">${o.fragor.map((f, i) => { const g = o.svar[i], x = S.fel(f, g); return `<div class="dyket"><b>${f.html}</b><span class="minilinje"><u style="left:${f1(Math.min(g, f.plats) * 100)}%;width:${f1(x * 100)}%"></u><i class="ratt" style="left:${f1(f.plats * 100)}%"></i><i class="din" style="left:${f1(g * 100)}%"></i></span><span>${S.poang(x)}</span></div>`; }).join('')}<p class="forklaring"><span><i class="g"></i>Skatten</span><span><i class="r"></i>Ditt dyk</span></p></div>
      <div class="slutknappar">${missar.length ? `<button class="knapp stor" type="button" data-gor="missar">${missar.length === 1 ? 'Öva på det du missade' : `Öva på de ${missar.length} du missade`}</button>` : ''}<button class="knapp stor${missar.length ? ' ljus' : ''}" type="button" data-gor="igen">Dyk igen</button><button class="knapp stor ljus" type="button" data-gor="byt">Byt tal</button></div>`;
    $('slut').querySelector('.knapp').focus({ preventScroll: true });
    $('slut').onclick = e => { const g = (e.target.closest('[data-gor]') || { dataset: {} }).dataset.gor; if (g === 'missar') borja([...missar], true); else if (g === 'igen') borja(S.omgang(val.niva), false); else if (g === 'byt') { o = null; ritaStart(); $('starta').focus(); } };
  }
  ritaStart();
})();
