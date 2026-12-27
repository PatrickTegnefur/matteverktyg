/* Bråkbrickor: lägg brickor på rader som alltid börjar i 0.
   En rad är markerad. Brickor från lådan hamnar där, och uträkningen under spelplanen gäller den raden. */
(() => {
  const $ = id => document.getElementById(id);
  const LADA = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], BYT = [...LADA, 14, 15, 16, 18, 20, 24, 30, 36];
  const ANTAL = 8, MAX = 4, MINNE = 'pm-brakbrickor';               // rader på spelplanen, och hur många hela en rad rymmer
  const plan = $('plan');
  /* I demoläget (se gemensamt/demo.js) sparas läget bara i fliken */
  const lager = () => sessionStorage.getItem('pm-demo') === '1' ? sessionStorage : localStorage;

  const tom = () => ({ rader: Array.from({ length: ANTAL }, (_, i) => ({ b: i ? [] : Rad.grupp(1, 1), fore: '' })), rad: 1 });
  let lage = las() || tom();
  let vald = null;                      // id för den markerade brickan
  let visaSvar = false, historik = [];
  let matt = {};                        // spelplanens mått, räknas ut i mat()

  function las() {
    try {
      const l = JSON.parse(lager().getItem(MINNE));
      const ok = l && l.rader.length === ANTAL && l.rader.every(r => Array.isArray(r.b) && r.b.every(x => BYT.includes(x.n) && x.id && x.g) && Array.isArray(r.fore || []));
      if (!ok || !(l.rad >= 0 && l.rad < ANTAL)) return null;
      Rad.borjaEfter(l.rader); return l;
    } catch (e) { return null; }
  }
  const spara = () => { try { lager().setItem(MINNE, JSON.stringify(lage)); } catch (e) { /* privat läge */ } };

  /* Allt som ändrar brickorna går hit, så att Ångra alltid fungerar */
  function andra(gor) {
    const fore = JSON.stringify(lage); gor();
    if (JSON.stringify(lage) !== fore) { historik.push(fore); if (historik.length > 60) historik.shift(); }
    visaSvar = false; sag(''); spara(); rita();
  }
  const langd = b => { const [t, n] = Rad.summa(b); return t / n; };
  const ryms = b => langd(b) <= MAX || (sag(`En rad rymmer högst ${MAX} hela.`), false);
  function sag(text) { const iRutan = !$('bytruta').hidden; $('besked').textContent = iRutan ? '' : text; $('bytfel').textContent = iRutan ? text : ''; }
  const hitta = id => { const r = lage.rader.findIndex(x => x.b.some(y => y.id === id)); return r < 0 ? null : { r, i: lage.rader[r].b.findIndex(y => y.id === id) }; };

  /* ---------- Det man kan göra ---------- */
  function lagg(nya, r, i, vaxIhop) {
    const b = Rad.laggIn(lage.rader[r].b, nya, i, vaxIhop); if (!ryms(b)) return rita();
    andra(() => { lage.rader[r] = { b, fore: '' }; lage.rad = r; vald = null; });
  }
  function flytta(g, r, plats) {        // plats: antal brickor till vänster, räknat utan gruppen som flyttas
    const fran = lage.rader.findIndex(x => x.b.some(y => y.g === g)), nya = lage.rader[fran].b.filter(y => y.g === g);
    const kvar = lage.rader[fran].b.filter(y => y.g !== g), mal = fran === r ? kvar : lage.rader[r].b;
    const b = Rad.laggIn(mal, nya, plats, false); if (!ryms(b)) return rita();
    andra(() => { if (fran !== r) lage.rader[fran] = { b: kvar, fore: '' }; if (fran !== r || kvar.length) lage.rader[r] = { b, fore: '' }; lage.rad = r; });
  }
  function taBort(id, helaGruppen) {
    const p = hitta(id); if (!p) return;
    const g = lage.rader[p.r].b[p.i].g;
    andra(() => {
      const b = lage.rader[p.r].b.filter(x => helaGruppen ? x.g !== g : x.id !== id); lage.rader[p.r] = { b, fore: '' }; lage.rad = p.r;
      vald = helaGruppen ? null : (b.filter(x => x.g === g).at(-1)?.id ?? null);
    });
  }
  function byt(n) {
    const rad = lage.rader[lage.rad], ny = Rad.byt(rad.b, n);
    if (!ny) return false;
    andra(() => {
      const nu = Rad.termer(rad.b).map(({ t, n }) => [t, n]), fore = rad.fore || nu, sen = Rad.termer(ny).map(({ t, n }) => [t, n]);
      lage.rader[lage.rad] = { b: ny, fore: JSON.stringify(fore) === JSON.stringify(sen) ? '' : fore }; vald = null;
    });
    return true;
  }
  const ledig = () => { const f = r => r < matt.rader && !lage.rader[r].b.length; for (let d = 1; d < ANTAL; d++) { if (f(lage.rad + d)) return lage.rad + d; } return lage.rader.findIndex((_, r) => f(r)); };

  /* ---------- Uträkningen under spelplanen ---------- */
  const summaHtml = par => par.map(([t, n]) => Brak.html(t, n)).join(' <i>+</i> ');
  function rakning() {
    const { b, fore } = lage.rader[lage.rad]; if (!b.length) return '';
    const t = Rad.termer(b).map(({ t, n }) => [n === 1 ? t : t, n]), [st, sn] = Rad.summa(b);
    let ut = (fore ? summaHtml(fore) + ' <i>=</i> ' : '') + summaHtml(t);
    const fler = t.length > 1, merAnEtt = sn > 1 && st >= sn;
    if (!fler && !merAnEtt) return ut;
    if (!visaSvar) return ut + ' <i>=</i> <button type="button" id="svar" aria-label="Visa svaret">?</button>';
    if (fler) ut += ' <i>=</i> ' + Brak.html(st, sn);
    if (merAnEtt) { const h = Math.floor(st / sn), rest = st % sn; ut += ` <i>=</i> <span class="blandad">${h}${rest ? Brak.html(rest, sn) : ''}</span>`; }
    return ut;
  }

  /* ---------- Rita ---------- */
  const brickor = new Map();            // id -> element, så att brickorna glider när de flyttas
  function mat() {
    const bredd = plan.clientWidth, hojd = plan.clientHeight, anvanda = lage.rader.reduce((s, r, i) => r.b.length || i === lage.rad ? i + 1 : s, 0);
    const rader = Math.max(anvanda, Math.min(ANTAL, Math.max(4, Math.floor(hojd / 66))));
    const hela = Math.max(bredd < 640 ? 1 : 2, Math.ceil(Math.max(...lage.rader.map(r => langd(r.b))) - 1e-9));
    matt = { rader, hela, enhet: bredd / (hela + .03), radhojd: hojd / rader };
  }
  function rita() {
    mat();
    const { rader, hela, enhet, radhojd } = matt, finns = new Set();
    $('banor').querySelectorAll('.bana').forEach((el, r) => {
      el.hidden = r >= rader; el.style.height = radhojd + 'px'; el.setAttribute('aria-pressed', r === lage.rad);
      el.setAttribute('aria-label', `Rad ${r + 1}, ` + (lage.rader[r].b.length ? Rad.termer(lage.rader[r].b).map(x => `${x.t} av ${x.n}`).join(' plus ') : 'tom'));
      el.textContent = r === lage.rad && !lage.rader[r].b.length ? 'Tryck på en bricka i lådan' : '';
    });
    lage.rader.forEach(({ b }, r) => {
      let x = 0;
      b.forEach((br, i) => {
        finns.add(br.id);
        let el = brickor.get(br.id);
        if (!el) {
          el = document.createElement('button'); el.type = 'button'; el.className = 'bricka'; el.dataset.id = br.id; el.innerHTML = `<span>${Brak.html(1, br.n)}</span>`;
          farga(el, br.n); $('brickor').append(el); brickor.set(br.id, el);
          el.classList.add('ny'); setTimeout(() => el.classList.remove('ny'), 300);
        }
        const w = enhet / br.n, h = Math.min(radhojd - 10, 92);
        el.style.cssText += `;left:${x}px;top:${r * radhojd + (radhojd - h) / 2}px;width:${w}px;height:${h}px;font-size:${Math.min(h * .38, w * .5, 30)}px`;
        el.classList.toggle('utantext', w < 17); el.classList.toggle('vald', br.id === vald);
        el.classList.toggle('forst', !b[i - 1] || b[i - 1].g !== br.g); el.classList.toggle('sist', !b[i + 1] || b[i + 1].g !== br.g);
        el.setAttribute('aria-label', br.n === 1 ? 'En hel' : `En av ${br.n}, rad ${r + 1}`);
        x += w;
      });
    });
    brickor.forEach((el, id) => { if (!finns.has(id)) { el.remove(); brickor.delete(id); } });
    /* Ordningen i dokumentet styr tabbtangenten */
    const ordning = lage.rader.flatMap(r => r.b.map(x => brickor.get(x.id)));
    if (ordning.some((el, i) => $('brickor').children[i] !== el)) { const f = document.activeElement; $('brickor').append(...ordning); if (f?.isConnected) f.focus({ preventScroll: true }); }

    $('axel').innerHTML = `<div style="width: ${hela * enhet}px"></div>` + Array.from({ length: hela * 2 + 1 }, (_, i) => `<i class="${i % 2 ? 'halv' : ''}" style="left: ${i / 2 * enhet}px">${i % 2 ? '' : `<b>${i / 2}</b>`}</i>`).join('');
    $('hela').innerHTML = Array.from({ length: hela }, (_, i) => `<i style="left: ${(i + 1) * enhet}px"></i>`).join('');
    const nu = lage.rader[lage.rad].b, slut = langd(nu) * enhet;
    $('lod').hidden = !nu.length; $('lod').style.left = slut + 'px';

    const rk = $('rakning'); rk.innerHTML = rakning(); rk.style.fontSize = '';
    const behov = rk.scrollWidth, plats = rk.clientWidth; if (behov > plats) rk.style.fontSize = Math.max(.4, plats / behov * .97) + 'em';
    $('byt').disabled = !nu.length; $('kopia').disabled = !nu.length || ledig() < 0; $('tabort').disabled = !nu.length;
    $('angra').disabled = !historik.length; $('rensa').disabled = !lage.rader.some(r => r.b.length);
    if (!nu.length) visaByt(false);
  }
  const farga = (el, n) => { el.dataset.n = n; };
  const tryckbar = n => `<button class="bricka stilla" type="button" data-n="${n}" aria-label="${n === 1 ? 'En hel' : 'En av ' + n}"><span>${Brak.html(1, n)}</span></button>`;

  /* ---------- Dra brickor ---------- */
  /* Var en bricka hamnar om man släpper den här: rad och plats i raden */
  function mal(px, py, g) {
    const p = plan.getBoundingClientRect(), y = py - p.top;
    if (y < -30 || y > p.height + 8 || px < p.left - 60 || px > p.right + 60) return null;
    const r = Math.max(0, Math.min(matt.rader - 1, Math.floor(y / matt.radhojd))), b = lage.rader[r].b.filter(x => x.g !== g);
    let plats = 0, x = 0, kant = 0;     // mellan bråken, aldrig mitt i ett bråk
    Rad.termer(b).forEach(t => { const w = t.t / t.n * matt.enhet; if (px - p.left > x + w / 2) { plats += t.t; kant = x + w; } x += w; });
    return { r, plats, x: kant };
  }
  function visaMal(m) {
    $('mal').hidden = !m; if (m) { $('mal').style.cssText = `left:${m.x}px;top:${m.r * matt.radhojd + 4}px;height:${matt.radhojd - 8}px`; }
    $('lada').classList.toggle('slapp', !m);
  }
  let drag = null, nyssDragit = false;
  function borja(e, vad) { if (e.button || drag) return; nyssDragit = false; drag = { ...vad, id: e.pointerId, x: e.clientX, y: e.clientY, igang: false }; }
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.igang) {
      if (Math.hypot(dx, dy) < 7) return;
      drag.igang = true; document.body.classList.add('drar'); visaByt(false);
      if (drag.n) {                     // ny bricka ur lådan: en kopia följer fingret
        const el = drag.el = document.createElement('div'); el.className = 'bricka svavar'; el.innerHTML = `<span>${Brak.html(1, drag.n)}</span>`; farga(el, drag.n);
        const w = matt.enhet / drag.n, h = Math.min(matt.radhojd - 10, 92); el.style.cssText = `width:${w}px;height:${h}px;font-size:${Math.min(h * .38, w * .5, 30)}px;left:${drag.x - Math.min(w / 2, 60)}px;top:${drag.y - h / 2}px`;
        document.body.append(el); drag.led = [el];
      } else drag.led = lage.rader.flatMap(r => r.b).filter(x => x.g === drag.g).map(x => brickor.get(x.id));
      drag.led.forEach(el => el.classList.add('dras'));
    }
    drag.led.forEach(el => { el.style.transform = `translate(${dx}px, ${dy}px)`; });
    visaMal(mal(e.clientX, e.clientY, drag.g));
  });
  function slut(e, avbruten) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; if (!d.igang) return;
    nyssDragit = true; setTimeout(() => { nyssDragit = false; }, 0);
    document.body.classList.remove('drar'); $('mal').hidden = true; $('lada').classList.remove('slapp');
    d.led.forEach(el => { el.classList.remove('dras'); el.style.transform = ''; }); d.el?.remove();
    if (avbruten) return rita();
    const m = mal(e.clientX, e.clientY, d.g);
    if (d.n) { if (m) lagg(Rad.grupp(1, d.n), m.r, m.plats, true); }
    else if (m) flytta(d.g, m.r, m.plats);
    else taBort(d.brickid, true);
  }
  addEventListener('pointerup', e => slut(e, false)); addEventListener('pointercancel', e => slut(e, true));

  $('brickor').onpointerdown = e => { const id = +e.target.closest('.bricka')?.dataset.id; if (!id) return; const p = hitta(id); borja(e, { g: lage.rader[p.r].b[p.i].g, brickid: id }); };
  $('brickor').onclick = e => { const id = +e.target.closest('.bricka')?.dataset.id; if (id && !nyssDragit) { const r = hitta(id).r; if (r !== lage.rad) visaSvar = false; vald = vald === id ? null : id; lage.rad = r; sag(''); spara(); rita(); } };
  $('brickor').onkeydown = e => {
    const id = +e.target.closest('.bricka')?.dataset.id; if (!id) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return taBort(id, false); }
    const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault();
    const p = hitta(id), r = p.r + d; if (r >= 0 && r < matt.rader) { flytta(lage.rader[p.r].b[p.i].g, r, lage.rader[r].b.length); brickor.get(id)?.focus(); }
  };

  /* ---------- Lådan och knapparna ---------- */
  $('lada').innerHTML = LADA.map(tryckbar).join('');
  $('lada').onpointerdown = e => { const n = +e.target.closest('.bricka')?.dataset.n; if (n) borja(e, { n }); };
  $('lada').onclick = e => { const n = +e.target.closest('.bricka')?.dataset.n; if (n && !nyssDragit) lagg(Rad.grupp(1, n), lage.rad, lage.rader[lage.rad].b.length, true); };
  $('banor').innerHTML = '<button class="bana" type="button"></button>'.repeat(ANTAL);
  $('banor').onclick = e => { const r = [...$('banor').children].indexOf(e.target.closest('.bana')); if (r < 0 || nyssDragit) return; lage.rad = r; vald = null; visaSvar = false; sag(''); spara(); rita(); };

  function visaByt(pa) { $('bytfel').textContent = ''; $('bytruta').hidden = !pa; $('byt').setAttribute('aria-expanded', pa); }
  $('bytval').innerHTML = BYT.map(tryckbar).join('');
  $('byt').onclick = () => { sag(''); visaByt($('bytruta').hidden); };
  $('bytval').onclick = e => {
    const k = e.target.closest('.bricka'), n = +k?.dataset.n; if (!n) return;
    if (byt(n)) return visaByt(false);
    k.classList.remove('nekar'); void k.offsetWidth; k.classList.add('nekar');
    sag(n === 1 ? 'Raden är inte ett helt antal hela.' : `Raden går inte att byta mot bara ${Brak.namn(n)}. Prova en annan storlek.`);
  };
  $('kopia').onclick = () => { const r = ledig(); if (r < 0) return; andra(() => { lage.rader[r] = { b: Rad.kopia(lage.rader[lage.rad].b), fore: '' }; lage.rad = r; vald = null; }); };
  $('tabort').onclick = () => taBort(vald ?? lage.rader[lage.rad].b.at(-1).id, false);
  $('angra').onclick = () => { if (!historik.length) return; lage = JSON.parse(historik.pop()); vald = null; visaSvar = false; sag(''); spara(); rita(); };
  $('rensa').onclick = () => { andra(() => { lage = tom(); lage.rader[0].b = []; lage.rad = 0; vald = null; }); };
  $('rakning').onclick = e => { if (e.target.closest('#svar')) { visaSvar = true; rita(); } };
  addEventListener('pointerdown', e => { if (!e.target.closest('#bytruta, #byt')) visaByt(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('bytruta').hidden) { visaByt(false); $('byt').focus(); }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); $('angra').click(); }
  });
  if (!document.documentElement.requestFullscreen) $('helskarm').hidden = true;
  $('helskarm').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});

  new ResizeObserver(rita).observe(plan);
  document.fonts?.ready.then(rita);
  rita();
})();
