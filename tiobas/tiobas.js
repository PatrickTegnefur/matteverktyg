/* Tiobasmaterial: en kolumn per talsort. Tio block i en kolumn lägger sig som nästa större block.
   Alla mått räknas i u, sidan på den lilla kuben, så att blocken alltid är rätt storlek mot varandra. */
(() => {
  const $ = id => document.getElementById(id);
  const MINNE = 'pm-tiobas', TID = 420, DJUP = 3;                    // DJUP: hur djup den stora kuben ritas
  const NAMN = ['stor kub', 'platta', 'stav', 'liten kub'], FLERA = ['stora kuber', 'plattor', 'stavar', 'små kuber'];
  const HELTEXT = ['Tre decimaler', 'Två decimaler', 'En decimal', 'Hela tal'];
  const BREDD = [10 + DJUP, 21, 10.9, 2.3], HOJD = 21;               // plats som varje kolumn behöver
  /* I demoläget (se gemensamt/demo.js) sparas läget bara i fliken */
  const lager = () => sessionStorage.getItem('pm-demo') === '1' ? sessionStorage : localStorage;

  let lage = hamta() || { k: Brada.las('234', 3).k, hel: 3, dolt: false };
  let vald = null, historik = [], matt = null, beskedTimer;

  function hamta() {
    try {
      const l = JSON.parse(lager().getItem(MINNE));
      if (!l || !Array.isArray(l.k) || l.k.length !== 4 || ![0, 1, 2, 3].includes(l.hel)) return null;
      if (!l.k.every((b, i) => Array.isArray(b) && b.length <= Brada.MAX[i] && b.every(Number.isInteger))) return null;
      Brada.borjaEfter(l.k); return { k: l.k, hel: l.hel, dolt: !!l.dolt };
    } catch (e) { return null; }
  }
  const spara = () => { try { lager().setItem(MINNE, JSON.stringify(lage)); } catch (e) { /* privat läge */ } };
  function sag(text) { $('besked').textContent = text; clearTimeout(beskedTimer); if (text) beskedTimer = setTimeout(() => sag(''), 6000); }

  /* Allt som ändrar brädan går hit, så att Ångra alltid fungerar */
  function andra(nytt, byte) {
    historik.push(JSON.stringify({ k: lage.k, hel: lage.hel })); if (historik.length > 100) historik.shift();
    Object.assign(lage, nytt); vald = null; sag(''); spara(); rita(byte);
  }

  /* ---------- Det man kan göra ---------- */
  function plus(i) { const k = Brada.laggTill(lage.k, i); k ? andra({ k }) : sag(`Det får plats högst ${Brada.MAX[i]} ${FLERA[i]}.`); }
  function minus(i, id) { const k = Brada.taBort(lage.k, i, id); if (k) andra({ k }); }
  function dela(i, id) {
    if (i === 3) return sag('Den lilla kuben är det minsta blocket på brädan.');
    const r = Brada.dela(lage.k, i, id), el = element.get(id);
    r ? andra({ k: r.k }, { typ: 'dela', ...r, fran: [parseFloat(el.style.left), parseFloat(el.style.top)] }) : sag(`Tio ${FLERA[i + 1]} till får inte plats. Växla tio ${FLERA[i + 1]} först.`);
  }
  function vaxla(i) {
    if (i === 0) return;
    const n = lage.k[i].length;
    if (n < 10) return sag(`Det behövs tio ${FLERA[i]} till en ${NAMN[i - 1]}. Här finns ${n}.`);
    const r = Brada.vaxla(lage.k, i);
    r ? andra({ k: r.k }, { typ: 'vaxla', ...r }) : sag(`Det får plats högst ${Brada.MAX[i - 1]} ${FLERA[i - 1]}.`);
  }

  /* ---------- Blockens utseende ---------- */
  const rutnat = (b, h) => { let d = ''; for (let x = 1; x < b; x++) d += `M${x} 0V${h}`; for (let y = 1; y < h; y++) d += `M0 ${y}H${b}`; return d; };
  function bild(i) {
    if (i) { const b = i === 1 ? 10 : 1, h = i === 3 ? 1 : 10; return `<svg viewBox="0 0 ${b} ${h}" aria-hidden="true"><path class="yta" d="M0 0H${b}V${h}H0z"/><path class="nat" d="${rutnat(b, h)}"/><path class="kant" d="M0 0H${b}V${h}H0z"/></svg>`; }
    const s = 10 + DJUP; let topp = '';
    for (let n = 1; n < 10; n++) { const p = n * DJUP / 10; topp += `M${n} ${DJUP}l${DJUP} ${-DJUP}M${p} ${DJUP - p}h10M10 ${DJUP + n}l${DJUP} ${-DJUP}M${10 + p} ${DJUP - p}v10`; }
    return `<svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><path class="yta ljus" d="M0 ${DJUP}L${DJUP} 0H${s}L10 ${DJUP}z"/><path class="yta mork" d="M10 ${DJUP}L${s} 0V10L10 ${s}z"/><path class="yta" d="M0 ${DJUP}H10V${s}H0z"/>
      <path class="nat" d="${topp}"/><path class="nat" transform="translate(0 ${DJUP})" d="${rutnat(10, 10)}"/><path class="kant" d="M0 ${DJUP}L${DJUP} 0H${s}V10L10 ${s}H0zM0 ${DJUP}H10V${s}M10 ${DJUP}L${s} 0"/></svg>`;
  }
  const STORLEK = [[10 + DJUP, 10 + DJUP], [10, 10], [1, 10], [1, 1]];
  /* Var den tiondel som motsvarar block nummer n ligger inne i ett större block. Så ser man att det är samma mängd. */
  const skiva = (i, n) => i === 0 ? [(9 - n) * DJUP / 10, DJUP - (9 - n) * DJUP / 10] : i === 1 ? [n, 0] : [0, n];

  /* ---------- Mått och platser ---------- */
  function mat() {
    const ram = $('brada').getBoundingClientRect(), smal = ram.width < 640, luft = smal ? 8 : 28, minst = smal ? 78 : 124, bred = $('kolumner').clientWidth;
    const falt = $('kolumner').children[0].querySelector('.plats').getBoundingClientRect(), H = falt.height - 16;
    const bredder = u => BREDD.map(b => Math.max(minst, b * u + luft));
    let u = Math.min(H / HOJD, 40); while (u > 3 && bredder(u).reduce((a, b) => a + b) > bred) u -= .1;
    const b = bredder(u), over = Math.max(0, bred - b.reduce((a, c) => a + c)) / 4;
    let x = 0; const kol = b.map(w => { const r = { x, w: w + over }; x += w + over; return r; });
    matt = { u, kol, y: falt.top - ram.top + 8, H };
    $('kolumner').style.gridTemplateColumns = kol.map(k => k.w + 'px').join(' ');
  }
  function plats(i, n, antal) {
    const { u, kol, y, H } = matt, tio = Math.floor(n / 10), i10 = n % 10, grupper = Math.ceil(antal / 10);
    const bred = [10 + DJUP, grupper > 1 ? 21 : 10, 10.9, grupper > 1 ? 2.3 : 1][i] * u, vx = kol[i].x + (kol[i].w - bred) / 2;
    if (i === 3) return [vx + tio * 1.3 * u, y + i10 * 1.1 * u];
    if (i === 2) return [vx + i10 * 1.1 * u, y + tio * 10.8 * u];
    /* Plattor och stora kuber läggs som en trave när de blir många */
    const hog = STORLEK[i][1] * u, iTraven = Math.min(antal - tio * 10, 10);
    return [vx + tio * 11 * u, y + i10 * Math.min(hog + .6 * u, iTraven > 1 ? (H - hog) / (iTraven - 1) : 0)];
  }

  /* ---------- Rita ---------- */
  const element = new Map();                                         // id -> element, så att blocken glider
  const lugnt = matchMedia('(prefers-reduced-motion: reduce)');
  const satt = (el, x, y) => { el.style.left = x + 'px'; el.style.top = y + 'px'; };
  function skapa(id, i) {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'block'; el.dataset.id = id; el.dataset.sort = i; el.innerHTML = bild(i);
    $('block').append(el); element.set(id, el); return el;
  }
  function rita(byte) {
    mat();
    const { u } = matt, { k, hel, dolt } = lage, finns = new Set(k.flat());
    if (lugnt.matches) byte = null;

    /* Block som försvinner. Vid en växling glider de tio först ihop till det nya blocket. */
    element.forEach((el, id) => {
      if (finns.has(id)) return;
      element.delete(id);
      const n = byte?.typ === 'vaxla' ? byte.tio.indexOf(id) : -1;
      if (n < 0) return el.remove();
      const i = +el.dataset.sort - 1, [x, y] = plats(i, k[i].length - 1, k[i].length), [dx, dy] = skiva(i, n);
      el.classList.add('pavag'); el.disabled = true; satt(el, x + dx * u, y + dy * u); setTimeout(() => el.remove(), TID);
    });
    k.forEach((b, i) => b.forEach((id, n) => {
      const [x, y] = plats(i, n, b.length); let el = element.get(id);
      if (!el) {
        const gammal = byte?.typ === 'dela' ? byte.tio.indexOf(id) : -1;
        el = skapa(id, i);
        el.style.width = STORLEK[i][0] * u + 'px'; el.style.height = STORLEK[i][1] * u + 'px';
        if (gammal >= 0) { const [dx, dy] = skiva(i - 1, gammal); satt(el, byte.fran[0] + dx * u, byte.fran[1] + dy * u); void el.offsetWidth; }
        else if (byte?.typ === 'vaxla' && id === byte.ett) { satt(el, x, y); el.classList.add('vantar'); setTimeout(() => el.classList.remove('vantar'), TID); }
        else { satt(el, x, y); el.classList.add('ny'); setTimeout(() => el.classList.remove('ny'), 300); }
      }
      el.style.width = STORLEK[i][0] * u + 'px'; el.style.height = STORLEK[i][1] * u + 'px'; el.style.zIndex = n + 1;
      satt(el, x, y);
      el.classList.toggle('vald', id === vald);
      el.tabIndex = n === b.length - 1 ? 0 : -1;                     // ett tabbstopp per kolumn räcker
      el.setAttribute('aria-label', `${NAMN[i]}, ${n + 1} av ${b.length}`);
    }));

    /* Siffrorna och namnen över kolumnerna */
    const forsta = Math.min(hel, k.findIndex(b => b.length) < 0 ? 3 : k.findIndex(b => b.length));
    const sista = Math.max(hel, k.findLastIndex(b => b.length));
    [...$('kolumner').children].forEach((el, i) => {
      const n = k[i].length, p = Brada.potens(i, hel), namn = Brada.sort(i, hel, 2);
      const s = el.querySelector('.siffra'); s.textContent = dolt ? '?' : n;
      s.classList.toggle('svag', !dolt && (i < forsta || i > sista)); s.classList.toggle('many', !dolt && n > 9);
      el.classList.toggle('komma', i === hel && hel < 3);
      el.querySelector('.namn').innerHTML = `<span>${namn[0].toUpperCase() + namn.slice(1)}</span>` + (p < 0 ? Brak.html(1, p === -3 ? '1\u00a0000' : 10 ** -p) : '');
      el.querySelector('.vaxla').hidden = !(i && n >= 10);
      const [m, pl] = el.querySelectorAll('.fot-knappar button'); m.disabled = !n; pl.disabled = n >= Brada.MAX[i];
      m.setAttribute('aria-label', `Ta bort en ${NAMN[i]}`); pl.setAttribute('aria-label', `Lägg till en ${NAMN[i]}`);
    });

    /* En ring runt de tio som kan växlas */
    $('ringar').innerHTML = k.map((b, i) => {
      if (!i || b.length < 10) return '';
      const a = plats(i, 0, b.length), z = plats(i, 9, b.length), [w, h] = STORLEK[i];
      return `<i style="left:${a[0] - 5}px;top:${a[1] - 5}px;width:${z[0] - a[0] + w * u + 10}px;height:${z[1] - a[1] + h * u + 10}px"></i>`;
    }).join('');

    rakning(); visaDela();
    $('dolj').setAttribute('aria-pressed', dolt); $('angra').disabled = !historik.length; $('rensa').disabled = !finns.size;
    $('helbild').innerHTML = `<span class="block mini" data-sort="${hel}">${bild(hel)}</span>`;
    $('helval').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.hel === hel));
  }
  function rakning() {
    const { k, hel, dolt } = lage, el = $('rakning'), delar = k.map((b, i) => b.length ? `${b.length} ${Brada.sort(i, hel, b.length)}` : '').filter(Boolean);
    el.textContent = !delar.length ? 'Tryck på plus för att lägga block på brädan.' : dolt ? 'Vilket tal visar blocken?' : `${delar.join(' + ')} = ${Brada.skriv(Brada.summa(k), hel)}`;
    el.style.fontSize = ''; if (getComputedStyle(el).whiteSpace === 'nowrap' && el.scrollWidth > el.clientWidth) el.style.fontSize = Math.max(.5, el.clientWidth / el.scrollWidth * .97) + 'em';
  }
  function visaDela() {
    const i = lage.k.findIndex(b => b.includes(vald)), kn = $('dela'); kn.hidden = i < 0 || i > 2; if (kn.hidden) return;
    const [x, y] = plats(i, lage.k[i].indexOf(vald), lage.k[i].length), w = STORLEK[i][0] * matt.u, h = STORLEK[i][1] * matt.u;
    kn.textContent = `Dela i tio ${FLERA[i + 1]}`;
    const b = kn.offsetWidth; satt(kn, Math.max(4, Math.min($('brada').clientWidth - b - 4, x + w / 2 - b / 2)), y + h / 2 - kn.offsetHeight / 2);
  }

  /* ---------- Dra block ---------- */
  let drag = null, nyssDragit = false;
  const sokBlock = e => { const el = e.target.closest('.block'); return el && !el.classList.contains('pavag') ? { id: +el.dataset.id, i: +el.dataset.sort, el } : null; };
  $('block').onpointerdown = e => { const b = sokBlock(e); if (!b || e.button || drag) return; nyssDragit = false; drag = { ...b, pek: e.pointerId, x: e.clientX, y: e.clientY }; };
  const kolumnVid = e => {
    const r = $('brada').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return x < 0 || y < 0 || x > r.width || y > r.height ? -1 : matt.kol.findLastIndex(k => x >= k.x);
  };
  const markera = i => [...$('kolumner').children].forEach((el, j) => el.classList.toggle('mal', j === i));
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pek) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.led) {
      if (Math.hypot(dx, dy) < 7) return;
      vald = null; visaDela(); sag('');
      /* Finns det tio följer alla tio med åt vänster, annars bara blocket man tog i */
      const b = lage.k[drag.i]; drag.tio = drag.i > 0 && b.length >= 10 && b.indexOf(drag.id) < 10;
      drag.led = (drag.tio ? b.slice(0, 10) : [drag.id]).map(id => element.get(id));
      drag.led.forEach(el => el.classList.add('dras')); document.body.classList.add('drar');
    }
    /* Åt höger eller ut från brädan gäller det bara blocket man håller i */
    const over = kolumnVid(e), ensam = drag.tio && (over > drag.i || over < 0);
    drag.led.forEach(el => { const med = !ensam || el === drag.el; el.classList.toggle('dras', med); el.style.transform = med ? `translate(${dx}px, ${dy}px)` : ''; });
    markera(over);
  });
  function slapp(e, avbruten) {
    if (!drag || e.pointerId !== drag.pek) return;
    const d = drag; drag = null; if (!d.led) return;
    nyssDragit = true; setTimeout(() => { nyssDragit = false; }, 0);
    /* Blocken fortsätter därifrån man släppte dem */
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.led.forEach(el => { if (el.style.transform && !avbruten) satt(el, parseFloat(el.style.left) + dx, parseFloat(el.style.top) + dy); el.style.transform = ''; void el.offsetWidth; el.classList.remove('dras'); });
    document.body.classList.remove('drar'); markera(-1);
    const mal = kolumnVid(e);
    if (avbruten || mal === d.i) return rita();
    if (mal < 0) return minus(d.i, d.id);
    if (Math.abs(mal - d.i) > 1) { rita(); return sag('Växla ett steg i taget, till kolumnen bredvid.'); }
    const fore = lage.k; mal > d.i ? dela(d.i, d.id) : vaxla(d.i);
    if (lage.k === fore) { const t = $('besked').textContent; rita(); sag(t); }
  }
  addEventListener('pointerup', e => slapp(e, false)); addEventListener('pointercancel', e => slapp(e, true));
  $('block').onclick = e => { const b = sokBlock(e); if (!b || nyssDragit) return; vald = vald === b.id || b.i === 3 ? null : b.id; sag(b.i === 3 ? 'Den lilla kuben är det minsta blocket på brädan.' : ''); rita(); };
  $('block').onkeydown = e => {
    const b = sokBlock(e); if (!b) return;
    const gor = { ArrowRight: () => dela(b.i, b.id), ArrowLeft: () => vaxla(b.i), Delete: () => minus(b.i, b.id), Backspace: () => minus(b.i, b.id) }[e.key]; if (!gor) return;
    e.preventDefault(); gor(); (element.get(lage.k[b.i].at(-1)) || $('kolumner').children[b.i].querySelector('.fler')).focus();
  };

  /* ---------- Knapparna ---------- */
  $('kolumner').innerHTML = NAMN.map((_, i) => `<section class="kol" data-i="${i}">
    <div class="huvud"><b class="siffra"></b><span class="namn"></span></div>
    <div class="plats"></div>
    <div class="vaxlarad"><button type="button" class="vaxla" hidden>Växla tio</button></div>
    <div class="fot-knappar"><button type="button" class="farre">−</button><span class="block mini" data-sort="${i}" aria-hidden="true">${bild(i)}</span><button type="button" class="fler">+</button></div></section>`).join('');
  $('kolumner').onclick = e => {
    const kn = e.target.closest('button'); if (!kn) { if (!nyssDragit && vald) { vald = null; rita(); } return; }
    const i = +kn.closest('.kol').dataset.i; kn.matches('.vaxla') ? vaxla(i) : kn.matches('.fler') ? plus(i) : minus(i);
  };
  $('dela').onclick = () => { const i = lage.k.findIndex(b => b.includes(vald)); if (i >= 0) dela(i, vald); };

  function visaPanel(pa) { $('panel').hidden = !pa; $('hel').setAttribute('aria-expanded', pa); }
  $('helval').innerHTML = [3, 2, 1, 0].map(h => `<button type="button" data-hel="${h}"><span class="block mini" data-sort="${h}" aria-hidden="true">${bild(h)}</span><span><b>${NAMN[h][0].toUpperCase() + NAMN[h].slice(1)}</b><br>${HELTEXT[h]}</span></button>`).join('');
  $('hel').onclick = () => visaPanel($('panel').hidden);
  $('helval').onclick = e => { const h = e.target.closest('button')?.dataset.hel; if (h === undefined) return; visaPanel(false); if (+h !== lage.hel) andra({ hel: +h }); $('hel').focus(); };
  addEventListener('pointerdown', e => { if (!e.target.closest('#panel, #hel')) visaPanel(false); });

  $('dolj').onclick = () => { lage.dolt = !lage.dolt; spara(); rita(); };
  $('angra').onclick = () => { if (!historik.length) return; Object.assign(lage, JSON.parse(historik.pop())); vald = null; sag(''); spara(); rita(); };
  $('rensa').onclick = () => andra({ k: Brada.tom() });
  $('skriv').onclick = () => { $('tal').value = ''; $('fel').textContent = ''; $('ruta').showModal(); $('tal').focus(); };
  $('ruta').onclick = e => { if (e.target === $('ruta')) $('ruta').close(); };
  $('form').onsubmit = e => {
    e.preventDefault(); const r = Brada.las($('tal').value, lage.hel);
    if (r.fel) { $('fel').textContent = r.fel; return $('tal').select(); }
    $('ruta').close(); andra(r);
  };
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('panel').hidden) { visaPanel(false); $('hel').focus(); } else if (vald) { vald = null; rita(); } }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !$('ruta').open) { e.preventDefault(); $('angra').click(); }
  });
  if (!document.documentElement.requestFullscreen) $('helskarm').hidden = true;
  $('helskarm').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});

  /* När fönstret ändras ska blocken bara följa med, inte glida */
  new ResizeObserver(() => { $('block').classList.add('stilla'); rita(); void $('block').offsetWidth; $('block').classList.remove('stilla'); }).observe($('brada'));
  document.fonts?.ready.then(() => rita());
})();
