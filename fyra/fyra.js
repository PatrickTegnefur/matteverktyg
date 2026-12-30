/* Fyra i rad: sidan. Reglerna, faktorerna och datorns drag finns i spel.js. */
(() => {
  const $ = id => document.getElementById(id), S = Spel, MINNE = 'pm-fyra';
  let val = { niva: 'tabeller', mot: 0 };
  try { val = { ...val, ...JSON.parse(localStorage.getItem(MINNE) || '{}') }; } catch (e) { /* första gången */ }
  const franAdress = location.hash.slice(1); if (S.NIVAER.some(n => n.id === franAdress)) val.niva = franAdress;
  const spara = () => { try { localStorage.setItem(MINNE, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };

  /* Spelarna skiljs åt av både färg och form: cirkel och stjärna */
  const FORM = ['<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="5"/></svg>', '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1l3.2 7.2 7.8.8-5.9 5.2 1.7 7.7L12 17.9l-6.800 4 1.700-7.700L1 9l7.800-.8z"/></svg>'];
  const EX = { tabeller: '6 · 7', decimaltal: '0,3 · 0,2', negativa: '−4 · 5', brak: null };
  /* p = partiet. valet = de två faktorer som är valda nu, byter = vilken av dem som ska väljas (0, 1 eller null) */
  let p = null, valet = [null, null], byter = null, sagt = '', borjar = 0, facit = null, felruta = null, nyss = null, tid = 0;

  const datorns = () => val.mot === 1 && p.tur === 1, namn = i => val.mot === 1 ? ['Du', 'Datorn'][i] : `Spelare ${i + 1}`;
  const tal = t => S.html(t, p.niva.dec), faktor = i => tal(p.niva.faktorer[i]);
  const parentes = i => p.niva.faktorer[i][0] < 0 ? `(${faktor(i)})` : faktor(i);
  function rakning([a, b]) {
    const x = p.niva.faktorer[a], y = p.niva.faktorer[b], t = x[0] * y[0], n = x[1] * y[1], svar = S.ganger(x, y), mellan = !p.niva.dec && n !== svar[1] ? ` <span>=</span> <span class="pt-brak"><span>${t}</span><span>${n}</span></span>` : '';
    return `<p class="rakning">${faktor(a)} <span>·</span> ${parentes(b)}${mellan} <span>=</span> ${tal(svar)}</p>`;
  }

  function ritaStart() {
    $('nivaer').innerHTML = S.NIVAER.map(n => `<button type="button" data-niva="${n.id}" aria-pressed="${n.id === val.niva}"><span><b>${n.namn}</b>${n.kort}</span><i>${EX[n.id] || `${S.html([2, 3])} · ${S.html([1, 2])}`}</i></button>`).join('');
    $('mot').innerHTML = ['En kompis', 'Datorn'].map((t, i) => `<button type="button" data-mot="${i}" aria-pressed="${i === val.mot}">${t}</button>`).join('');
  }
  $('nivaer').onclick = e => { const k = e.target.closest('button'); if (!k) return; val.niva = k.dataset.niva; spara(); ritaStart(); document.querySelector(`[data-niva="${val.niva}"]`).focus(); };
  $('mot').onclick = e => { const k = e.target.closest('button'); if (!k) return; val.mot = Number(k.dataset.mot); spara(); ritaStart(); $('mot').children[val.mot].focus(); };

  function starta() { clearTimeout(tid); p = S.nytt(val.niva, borjar); sagt = facit = felruta = nyss = null; $('start').hidden = true; $('spel').hidden = false; nyTur(); }
  $('starta').onclick = () => { borjar = 0; starta(); }; $('igen').onclick = () => { borjar = 1 - borjar; starta(); };
  $('avsluta').onclick = () => { clearTimeout(tid); p = null; $('spel').hidden = true; $('start').hidden = false; $('starta').focus(); };

  function nyTur() {
    valet = [...p.mark]; byter = valet[0] === null ? 0 : valet[1] === null ? 1 : null; rita();
    if (p.vinnare !== null) { $('igen').focus({ preventScroll: true }); return; }
    if (datorns()) datornSpelar();
  }
  /* Datorn visar först vilken faktor den byter, sedan vilken ruta den tar */
  function datornSpelar() {
    const d = S.datorns(p); tid = setTimeout(() => {
      byter = p.mark[0] === null ? 0 : p.mark[1] === null || d.val[0] === p.mark[0] ? 1 : 0; rita();
      tid = setTimeout(() => { valet = d.val; byter = null; rita(); tid = setTimeout(() => ta(d.ruta), 1100); }, 800);
    }, sagt && sagt.fel ? 2600 : 900);
  }

  const komplett = () => valet.every(x => x !== null) && byter === null, andrat = () => komplett() && S.giltigt(p, valet), upptagen = () => andrat() && p.agare[S.rutan(p, ...valet)] !== null;
  function rita() {
    const slut = p.vinnare !== null, jag = !slut && !datorns(), kan = jag && andrat() && !upptagen();
    $('spel').classList.toggle('kan', kan); $('spel').classList.toggle('vunnet', slut && p.vinnare >= 0);
    $('rutnat').innerHTML = p.rutor.map((t, i) => { const a = p.agare[i]; return `<button type="button" class="bricka${a !== null ? ` p${a}` : ''}${i === nyss ? ' nyss' : ''}${i === felruta ? ' fel' : ''}${i === facit ? ' facit' : ''}${slut && p.rad && p.rad.includes(i) ? ' vinst' : ''}" data-ruta="${i}"${kan && a === null ? '' : ' disabled'}>${tal(t)}${a !== null ? FORM[a] + `<span class="pt-dold">, ${namn(a)}</span>` : ''}</button>`; }).join('');
    $('stallning').innerHTML = [0, 1].map(i => `<div class="p${i}${!slut && p.tur === i || slut && p.vinnare === i ? ' tur' : ''}">${FORM[i]}${namn(i)}</div>`).join('');
    const ruta = i => byter === i ? '<span class="tomt byter">?</span>' : valet[i] === null ? '<span class="tomt"></span>' : `<button type="button" data-byt="${i}" aria-label="Byt faktor ${i + 1}"${jag ? '' : ' disabled'}>${i ? parentes(valet[i]) : faktor(valet[i])}</button>`;
    $('uttryck').innerHTML = `${ruta(0)}<span>·</span>${ruta(1)}`; $('uttryck').hidden = slut;
    $('faktorer').innerHTML = p.niva.faktorer.map((f, i) => { const n = valet.filter((x, k) => x === i && k !== byter).length; return `<button type="button" data-faktor="${i}" class="${n ? 'vald' : ''}${n > 1 ? ' dubbel' : ''}"${jag && byter !== null ? '' : ' disabled'}>${tal(f)}</button>`; }).join('');
    $('slut').hidden = !slut; ritaBesked(slut);
    nyss = null; felruta = null;
  }
  function ritaBesked(slut) {
    if (slut) { $('besked').innerHTML = `<p class="stort">${p.vinnare < 0 ? 'Oavgjort!' : val.mot === 1 ? ['Du vann!', 'Datorn vann.'][p.vinnare] : `Spelare ${p.vinnare + 1} vann!`}</p>${sagt ? sagt.html : ''}`; return; }
    const fritt = p.mark.some(x => x === null) && p.mark.every(x => x === null);
    let nu = '';
    if (datorns()) nu = sagt && sagt.fel ? '' : 'Datorn tänker …';
    else if (upptagen()) nu = 'Den produkten är redan tagen. Välj en annan faktor.';
    else if (byter !== null) nu = fritt ? 'Alla produkter i närheten är tagna. Välj två nya faktorer.' : p.mark[1] === null ? 'Välj den andra faktorn.' : 'Välj en ny faktor.';
    else if (andrat()) nu = 'Klicka på rutan med produkten.';
    else nu = 'Klicka på den faktor du vill byta ut.';
    $('besked').innerHTML = (sagt && !andrat() ? sagt.html : '') + (nu ? `<p>${nu}</p>` : '');
  }

  $('uttryck').onclick = e => { const k = e.target.closest('[data-byt]'); if (!k || datorns()) return; const i = Number(k.dataset.byt); if (p.mark[i] !== null && p.mark[1 - i] !== null) valet = [...p.mark]; else if (p.mark[i] !== null) return; byter = i; facit = null; rita(); const f = document.querySelector('[data-faktor]'); f.focus({ preventScroll: true }); };
  $('faktorer').onclick = e => {
    const k = e.target.closest('[data-faktor]'); if (!k || byter === null || datorns()) return;
    const nr = Number(k.dataset.faktor), fri = p.mark[byter] === null;
    if (!fri && nr === p.mark[byter]) { valet = [...p.mark]; byter = null; rita(); return; }
    valet[byter] = nr; byter = valet[0] === null ? 0 : valet[1] === null ? 1 : null; facit = null; rita();
    const till = byter !== null ? document.querySelector('[data-faktor]') : document.querySelector('.bricka:not(:disabled)') || document.querySelector('[data-byt]'); if (till) till.focus({ preventScroll: true });
  };
  $('rutnat').onclick = e => { const k = e.target.closest('[data-ruta]'); if (k && !datorns() && andrat()) ta(Number(k.dataset.ruta)); };
  function ta(ruta) {
    const spelare = p.tur, ratt = S.svara(p, valet, ruta), r = rakning(valet);
    if (ratt) { nyss = ruta; facit = null; sagt = { html: r }; }
    else { felruta = ruta; facit = S.rutan(p, ...valet); sagt = { fel: true, html: `<p>${val.mot === 1 ? 'Det blev fel ruta.' : `Spelare ${spelare + 1} tog fel ruta.`}</p>${r}` }; }
    nyTur();
  }

  /* ---------- Utskriften: plan, faktorer och regler på ett blad. Rutorna blandas om varje gång. ---------- */
  $('skrivut').onclick = () => {
    const q = S.nytt(val.niva), h = t => S.html(t, q.niva.dec), rot = document.documentElement, tema = rot.dataset.theme;
    $('utskrift').innerHTML = `<div><div class="tryckplan">${q.rutor.map(t => `<div>${h(t)}</div>`).join('')}</div><div class="tryckfakt">${q.niva.faktorer.map(t => `<div>${h(t)}</div>`).join('')}</div></div>
      <div><h2>Fyra i rad</h2><p>${q.niva.namn}</p><h3>Ni behöver</h3><p>Två gem och två pennor i olika färg.</p><h3>Så spelar ni</h3><ol><li>Den som inte börjar sätter ett gem på en av faktorerna längst ner.</li><li>Den som börjar sätter det andra gemet på valfri faktor, även samma. Multiplicera och ringa in produkten på planen.</li><li>Turas om. Flytta <b>ett</b> gem, räkna ut produkten och ringa in den.</li><li>Är produkten redan tagen väljer du en annan faktor. Går det inte får du flytta båda.</li><li>Kontrollera varandra. Vid fel svar går turen över, och gemet flyttas tillbaka.</li></ol><h3>Vem vinner?</h3><p>Först med fyra rutor i rad, vågrätt, lodrätt eller diagonalt.</p></div>
      <img class="logga" src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" alt="">`;
    rot.dataset.theme = 'light'; addEventListener('afterprint', () => { rot.dataset.theme = tema; }, { once: true });
    $('utskrift').querySelector('.logga').decode().catch(() => {}).then(() => print());
  };
  ritaStart();
})();
