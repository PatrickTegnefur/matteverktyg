/* Ritar Monty Hall med muggar. Reglerna finns i montyhall.js.
   Adressen väljer vy: #spela (muggar), #dorrar (dörrar), #klassen, #forklaring eller #hundra.
   Bara gruppernas siffror sparas, i webbläsaren (pm-muggar). Grupperna har nummer, aldrig namn. */
(() => {
  const $ = id => document.getElementById(id), LUGN = matchMedia('(prefers-reduced-motion: reduce)');
  const tal = n => n.toLocaleString('sv-SE');
  const knapp = (id, text, sort = '') => `<button type="button" class="pt-knapp ${sort}" data-gor="${id}">${text}</button>`;
  const fokus = (rot, val) => rot.querySelector(val)?.focus();

  /* En mugg som står upp och ned. lyft = den är lyft, boll = bollen syns under den, borta = bara konturen. */
  const mugg = (nr, { lyft, boll, borta } = {}) => `<svg class="mugg${lyft ? ' lyft' : ''}${borta ? ' borta' : ''}" viewBox="0 0 120 190" aria-hidden="true">
    ${boll ? '<circle class="boll" cx="60" cy="164" r="19"/>' : ''}<g class="kopp"><path d="M32 78h56l12 96H20z"/><path class="rand" d="M28.3 108h63l5 36H24z"/><path class="kant" d="M15 174h90v10H15z"/>${nr ? `<text x="60" y="137">${nr}</text>` : ''}</g></svg>`;

  /* Sportbilen och geten, sedda från sidan */
  const BIL = `<svg class="pris bil" viewBox="0 0 176 66" aria-hidden="true"><path class="kaross" d="M150 22l4-13M136 9h36"/><path class="kaross" d="M4 42c1-6 6-9 15-11l40-8C74 12 88 8 104 8c18 0 32 6 42 13l18 3c6 2 8 8 8 15v7c0 4-2 5-6 5H10c-5 0-7-3-6-9z"/><path class="glas" d="M68 23C78 16 88 13 100 13v11zM106 13c12 0 21 4 29 11h-29z"/><path class="streck" d="M103 24l-3 25M108 31h9M8 38l17-4M168 32h-13M62 43h32"/><circle class="dack" cx="38" cy="48" r="14"/><circle class="falg" cx="38" cy="48" r="7"/><circle class="dack" cx="138" cy="48" r="14"/><circle class="falg" cx="138" cy="48" r="7"/></svg>`;
  const GET = `<svg class="pris get" viewBox="0 0 130 120" aria-hidden="true"><path class="ben" d="M38 74v38M50 76v36M84 76v36M96 72v40"/><path class="pals" d="M26 50c6-10 20-12 34-11 12 1 20-1 26-9l10-10c6-5 15-4 20 2l7 10c3 5 0 9-6 9l-9 1c-2 14-4 24-10 31-6 6-20 7-34 7s-28 0-34-7c-6-6-7-15-4-23z"/><path class="pals" d="M27 52c-8-1-12-6-13-13 6 1 12 3 16 8z"/><path class="horn" d="M100 18C99 8 92 3 83 3c5 4 8 9 9 17M107 17c2-8-1-13-6-16"/><path class="pals" d="M96 24c-8-2-14 0-18 5 6 4 13 4 19 1z"/><path class="skagg" d="M108 43c1 7 0 12-3 17-4-4-6-10-6-16"/><circle class="oga" cx="108" cy="28" r="2.4"/><path class="streck" d="M116 37l6-1"/></svg>`;
  const dorr = nr => `<span class="dorr"><span class="rum"></span><span class="blad"><b>${nr}</b><i></i></span></span>`;

  /* Orden i de två spelen. s = sakens nummer. */
  const ORD = {
    muggar: { valj: 'Under en av muggarna ligger en boll. Tryck på den mugg du tror på.', vet: 'Spelledaren vet var bollen ligger …', oppnar: n => `Spelledaren lyfter mugg ${n}. Den är tom.`, sak: 'mugg',
      slut: (vann, n) => `<b>${vann ? '✓ Vinst!' : '✗ Förlust.'}</b> Bollen låg under mugg ${n}.`,
      hur: 'Spelledaren gömmer en boll. Du väljer en mugg. Spelledaren lyfter sedan alltid en tom mugg som du inte har valt, och frågar om du vill byta.' },
    dorrar: { valj: 'Bakom en av dörrarna står en sportbil. Bakom de andra står en get. Vilken dörr väljer du?', vet: 'Programledaren vet var bilen står …', oppnar: n => `Programledaren öppnar dörr ${n}. Där står en get!`, sak: 'dörr',
      slut: (vann, n) => vann ? '<b>✓ Vinst! Du vann sportbilen!</b>' : `<b>✗ Förlust, du fick en get.</b> Bilen stod bakom dörr ${n}.`,
      hur: 'Du väljer en dörr. Programledaren öppnar sedan alltid en dörr med en get som du inte har valt, och frågar om du vill byta.' }
  };
  let motiv = 'muggar', vy = null;

  /* ---------- Spelet, samma regler för 3 och 100 muggar ----------
     Muggarna och dörrarna byggs en gång. Sedan ändras bara klasserna, så att rörelserna blir mjuka. */
  function spel(antal, el) {
    const s = { fas: 'valj', val: null, kvar: null, slut: null, boll: 0, nr: 1, max: 5, tider: [], resultat: { kvar: [0, 0], byt: [0, 0] } };   // [vinster, förluster]
    const tre = antal === 3, ord = () => ORD[tre ? motiv : 'muggar'], platser = () => [...el.bord.querySelectorAll('.plats')];
    let stad = null;                                                 // tar bort bollen när muggarna har landat
    const om = (ms, gor) => s.tider.push(setTimeout(gor, LUGN.matches ? 0 : ms));
    const syns = () => vy === (tre ? 'spela' : 'hundra');
    const ljud = (namn, ...a) => { if (syns()) Ljud[namn](...a); };

    function bygg() {
      clearTimeout(stad); stad = null;
      const dorrar = tre && motiv === 'dorrar';
      el.bord.classList.toggle('dorrar', dorrar);
      el.bord.innerHTML = Array.from({ length: antal }, (_, i) => `<button type="button" data-mugg="${i}" class="plats" style="--i:${i}">${dorrar ? dorr(i + 1) : mugg(tre ? i + 1 : '')}</button>`).join('') + (tre ? '<span class="marke" aria-hidden="true">Ditt val</span>' : '');
    }
    /* Lägger bollen, bilen eller geten på plats precis innan muggen lyfts eller dörren öppnas */
    function oppna(i) {
      const p = platser()[i], vinst = i === s.boll;
      if (p.classList.contains('oppen')) return;
      if (p.querySelector('.dorr')) { p.querySelector('.rum').innerHTML = vinst ? BIL : GET; p.querySelector('.rum').classList.toggle('vinstrum', vinst); }
      else if (vinst) p.querySelector('.kopp').insertAdjacentHTML('beforebegin', '<circle class="boll" cx="60" cy="164" r="19"/>');
      p.getBoundingClientRect(); p.classList.add('oppen');
    }
    function ny() {
      s.tider.forEach(clearTimeout); s.tider = [];
      Object.assign(s, { fas: 'valj', val: null, kvar: null, slut: null, boll: Monty.heltal(antal) });
      platser().forEach(p => p.classList.remove('oppen', 'tomd', 'vald', 'darrar'));
      const gammalt = el.bord.querySelectorAll('.boll, .pris');
      clearTimeout(stad); stad = setTimeout(() => gammalt.forEach(x => x.remove()), LUGN.matches ? 0 : 800);
      ljud('spela', 'tema');
    }
    const nollstall = () => { s.nr = 1; s.resultat = { kvar: [0, 0], byt: [0, 0] }; ny(); };
    function valj(i) {
      if (s.fas !== 'valj') return;
      clearTimeout(stad); el.bord.querySelectorAll('.boll, .pris').forEach(x => x.remove());
      s.val = i; s.kvar = Monty.kvar(antal, s.boll, i); s.fas = 'lyfter'; rita(); ljud('spela', 'spanning');
      om(1300, () => { if (tre) oppna([0, 1, 2].find(x => x !== s.val && x !== s.kvar)); else platser().forEach((p, x) => p.classList.toggle('tomd', x !== s.val && x !== s.kvar)); });
      om(2700, () => { s.fas = 'byt'; rita(); if (syns()) fokus(el.knappar, 'button'); });
    }
    /* Trumvirvel, sedan öppnas den valda och till sist den andra */
    function avgor(byt) {
      const andra = byt ? s.val : s.kvar;
      s.slut = byt ? s.kvar : s.val; s.fas = 'avslojar'; rita(); ljud('virvel', 2.2);
      om(700, () => { platser()[s.slut].classList.add('darrar'); });
      om(2300, () => { platser()[s.slut].classList.remove('darrar'); oppna(s.slut); ljud(s.slut === s.boll ? 'vinst' : 'forlust'); });
      om(3300, () => { oppna(andra); s.fas = 'klar'; s.resultat[byt ? 'byt' : 'kvar'][s.slut === s.boll ? 0 : 1]++; rita(); if (syns()) fokus(el.knappar, 'button'); });
    }
    function rita() {
      const { fas, val, kvar, slut, boll } = s, klar = fas === 'klar', sista = tre && s.nr >= s.max, mitt = slut ?? val, o = ord();
      platser().forEach((p, i) => {
        p.classList.toggle('vald', i === mitt); p.disabled = fas !== 'valj';
        const oppen = p.classList.contains('oppen') || p.classList.contains('tomd');
        p.setAttribute('aria-label', `${o.sak === 'dörr' ? 'Dörr' : 'Mugg'} ${i + 1}${i === mitt ? ', ditt val' : ''}${oppen ? i === boll ? ', vinsten' : ', ingen vinst' : ''}`);
      });
      el.bord.dataset.fas = fas;
      if (mitt !== null) el.bord.style.setProperty('--mitt', mitt);
      el.besked.innerHTML = fas === 'valj' ? (tre ? o.valj : 'Under en av dem ligger en boll. Tryck på en mugg.')
        : fas === 'lyfter' ? o.vet
        : fas === 'byt' ? `${tre ? o.oppnar([0, 1, 2].find(i => i !== val && i !== kvar) + 1) : 'Spelledaren lyfter 98 tomma muggar.'} <b>Vill du stå kvar eller byta?</b>`
        : fas === 'avslojar' ? `Du ${slut === val ? 'står kvar' : 'byter'} …`
        : `${o.slut(slut === boll, boll + 1)} Du ${slut === val ? 'stod kvar' : 'bytte'}.`;
      el.knappar.innerHTML = fas === 'byt' ? knapp('kvar', `Stå kvar vid ${o.sak} ${val + 1}`, 'popp popp--kvar') + knapp('byt', `Byt till ${o.sak} ${kvar + 1}`, 'popp popp--byt')
        : klar ? knapp(sista ? 'om' : 'nasta', sista ? 'Spela från början' : 'Nästa omgång') : '';
      const rad = (namn, [v, f]) => `<tr><th scope="row">${namn}</th><td>${v}</td><td>${f}</td></tr>`;
      el.stallning.innerHTML = `<table><tr><td></td><th scope="col">Vinster</th><th scope="col">Förluster</th></tr>${rad('Stå kvar', s.resultat.kvar)}${rad('Byta', s.resultat.byt)}</table>`;
      if (tre) {
        $('omgang').textContent = klar && sista ? 'Klart! Nu är det er tur' : `Omgång ${s.nr} av ${s.max}`;
        $('motiv').innerHTML = [['muggar', 'Muggar'], ['dorrar', 'Dörrar']].map(([m, t]) => `<button type="button" class="pt-pill" data-motiv="${m}" aria-pressed="${m === motiv}">${t}</button>`).join('');
        $('langd').innerHTML = [3, 5, 10].map(n => `<button type="button" class="pt-pill" data-langd="${n}" aria-pressed="${n === s.max}" aria-label="${n} omgångar">${n}</button>`).join('');
      }
      if (vy) prata();
    }
    el.bord.onclick = e => { const k = e.target.closest('[data-mugg]'); if (k) valj(Number(k.dataset.mugg)); };
    el.knappar.onclick = e => {
      const g = e.target.closest('[data-gor]')?.dataset.gor;
      if (g === 'kvar' || g === 'byt') avgor(g === 'byt');
      if (g === 'nasta') { s.nr++; ny(); rita(); fokus(el.bord, 'button'); }
      if (g === 'om') { nollstall(); rita(); fokus(el.bord, 'button'); }
    };
    bygg(); ny();
    /* Musiken som hör till läget, när man kommer tillbaka till fliken */
    const musik = () => ljud('spela', s.fas === 'valj' ? 'tema' : s.fas === 'byt' || s.fas === 'lyfter' ? 'spanning' : null);
    return { s, rita, nollstall, bygg, musik };
  }

  /* ---------- Klassens resultat. En grupp är [vinster kvar, förluster kvar, vinster byta, förluster byta], null = tomt. ---------- */
  const TOM = () => [null, null, null, null], NYCKEL = 'pm-muggar', summa = l => l.reduce((a, b) => a + b, 0);
  let data = { per: 20, grupper: Array.from({ length: 8 }, TOM) }, fore = null, dator = null;
  try {
    const d = JSON.parse(Demo.minne.getItem(NYCKEL)), ok = x => x === null || (Number.isInteger(x) && x >= 0 && x <= 999);
    if (d && ok(d.per) && d.per && Array.isArray(d.grupper) && d.grupper.length && d.grupper.every(g => Array.isArray(g) && g.length === 4 && g.every(ok))) data = d;
  } catch { /* inget sparat, eller så går det inte att läsa */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(data)); } catch { /* sidan fungerar ändå */ } };
  const FALT = ['vinster när de stod kvar', 'förluster när de stod kvar', 'vinster när de bytte', 'förluster när de bytte'];
  function ritaGrupper() {
    $('per').value = data.per;
    $('grupper').innerHTML = `<thead><tr><td></td><th colspan="2" scope="colgroup">Stå kvar</th><th colspan="2" scope="colgroup">Byta</th></tr><tr><td></td><th scope="col">Vinster</th><th scope="col">Förluster</th><th scope="col">Vinster</th><th scope="col">Förluster</th></tr></thead><tbody>` +
      data.grupper.map((g, r) => `<tr><th scope="row">Grupp ${r + 1}</th>${g.map((v, k) => `<td><input class="falt" type="number" inputmode="numeric" min="0" max="999" data-r="${r}" data-k="${k}" value="${v ?? ''}" aria-label="Grupp ${r + 1}, ${FALT[k]}"></td>`).join('')}</tr>`).join('') + '</tbody>';
  }
  const staplar = (kvar, byt) => `<div class="utfall">${[['Stå kvar', kvar], ['Byta', byt]].map(([namn, [v, f]]) => { const n = v + f;
    return `<div class="strategi"><h3>${namn}</h3>${n ? `<div class="stapel"><span class="vinst" style="flex-grow:${v}"></span><span class="forlust" style="flex-grow:${f}"></span></div>
      <p><i class="ruta vinst"></i>${tal(v)} vinster <i class="ruta forlust"></i>${tal(f)} förluster</p><p class="andel">Andel vinster: ${Brak.html(tal(v), tal(n))} ${Brak.varde(v, n)}</p>` : '<p>Inga resultat än.</p>'}</div>`; }).join('')}</div>`;
  function ritaSumma() {
    const kol = k => summa(data.grupper.map(g => g[k] || 0));
    $('summering').innerHTML = staplar([kol(0), kol(1)], [kol(2), kol(3)]);
    $('datorsvar').innerHTML = dator ? '<h3 class="datorrubrik">Datorn</h3>' + staplar([dator[0], 1000 - dator[0]], [dator[1], 1000 - dator[1]]) : '';
  }
  $('grupper').addEventListener('input', e => {
    const r = Number(e.target.dataset.r), k = Number(e.target.dataset.k), g = data.grupper[r], t = e.target.value;
    g[k] = t === '' ? null : Math.min(999, Math.max(0, Math.floor(Number(t)) || 0));
    if (t !== '' && String(g[k]) !== t) e.target.value = g[k];
    if (k % 2 === 0) {                                             // vinsterna styr förlusterna
      if (g[k] > data.per) { g[k] = data.per; e.target.value = data.per; }
      g[k + 1] = g[k] === null ? null : data.per - g[k];
      document.querySelector(`[data-r="${r}"][data-k="${k + 1}"]`).value = g[k + 1] ?? '';
    }
    fore = null; $('angra').hidden = true; spara(); ritaSumma();
  });
  /* Enter går till nästa grupp i samma kolumn */
  $('grupper').addEventListener('keydown', e => { if (e.key === 'Enter') document.querySelector(`[data-r="${Number(e.target.dataset.r) + 1}"][data-k="${e.target.dataset.k}"]`)?.focus(); });
  $('per').addEventListener('change', e => { data.per = Math.min(200, Math.max(1, Math.floor(Number(e.target.value)) || 20)); e.target.value = data.per; spara(); });
  $('fler').onclick = () => { data.grupper.push(TOM()); spara(); ritaGrupper(); fokus($('grupper'), 'tbody tr:last-child input'); };
  $('tom').onclick = () => { fore = data.grupper; data.grupper = fore.map(TOM); spara(); ritaGrupper(); ritaSumma(); $('angra').hidden = false; $('angra').focus(); };
  $('angra').onclick = () => { data.grupper = fore; fore = null; spara(); ritaGrupper(); ritaSumma(); $('angra').hidden = true; $('tom').focus(); };
  $('dator').onclick = () => { dator = [Monty.spela(3, false, 1000), Monty.spela(3, true, 1000)]; ritaSumma(); };

  /* ---------- Alla scenarion. steg: 0 = var bollen ligger, 1 = spelledaren lyfter, 2 = stå kvar, 3 = byta, 4 = summan ---------- */
  let mitt = 0, steg = 0, nio = false;
  const vinst = ja => ja ? '<span class="vann">✓ Vinst</span>' : '<span class="forlorade">✗ Förlust</span>';
  const STEG = ['Vad gör spelledaren?', 'Vad händer om du står kvar?', 'Vad händer om du byter?', 'Räkna ihop'];
  function ritaScener() {
    $('scenrubrik').textContent = `Du väljer mugg ${mitt + 1}`;
    $('scenval').innerHTML = [0, 1, 2].map(i => `<button type="button" class="pt-pill" data-scen="${i}" aria-pressed="${i === mitt}">Mugg ${i + 1}</button>`).join('');
    const dolt = (n, inne) => `<td class="${steg >= n ? '' : 'vantar'}">${steg >= n ? inne : ''}</td>`;
    const rader = [0, 1, 2].map(boll => {
      const tomma = [0, 1, 2].filter(i => i !== mitt && i !== boll), ratt = boll === mitt, lyft = tomma[0];
      const bild = [0, 1, 2].map(i => `<span class="liten${i === mitt ? ' vald' : ''}">${mugg(i + 1, { boll: i === boll, borta: steg >= 1 && i === lyft })}</span>`).join('');
      return `<tr><td><div class="muggrad" role="img" aria-label="Bollen under mugg ${boll + 1}">${bild}</div></td>${dolt(1, ratt ? `Lyfter mugg ${tomma[0] + 1} eller ${tomma[1] + 1}, båda är tomma` : `Måste lyfta mugg ${lyft + 1}`)}${dolt(2, vinst(ratt))}${dolt(3, vinst(!ratt))}</tr>`;
    }).join('');
    $('scener').innerHTML = `<thead><tr><th scope="col">Här ligger bollen</th><th scope="col">Spelledaren</th><th scope="col">Stå kvar</th><th scope="col">Byta</th></tr></thead><tbody>${rader}</tbody>` +
      (steg >= 4 ? `<tfoot><tr><th scope="row" colspan="2">Sannolikheten att vinna</th><td>${Brak.html(1, 3)}</td><td>${Brak.html(2, 3)}</td></tr></tfoot>` : '');
    $('nasta').hidden = steg >= 4; $('nasta').textContent = STEG[steg] || ''; $('borja').disabled = !steg;
    $('varfor').hidden = steg < 4;
    $('varfor').innerHTML = `Bollen ligger lika ofta under varje mugg. Du väljer rätt från början i ${Brak.html(1, 3)} av fallen, och då förlorar du på att byta. I de andra ${Brak.html(2, 3)} måste spelledaren lyfta den enda tomma muggen som är kvar, och då ligger bollen under den du kan byta till.`;
  }
  function ritaNio() {
    $('visanio').setAttribute('aria-expanded', nio); $('visanio').textContent = nio ? 'Dölj' : 'Visa vad som vinner';
    $('nio').innerHTML = `<tr><td></td>${[1, 2, 3].map(b => `<th scope="col">Bollen under ${b}</th>`).join('')}</tr>` + [0, 1, 2].map(v => `<tr><th scope="row">Du väljer ${v + 1}</th>${[0, 1, 2].map(b => `<td class="${!nio ? 'vantar' : v === b ? 'kvarvinst' : 'bytvinst'}">${!nio ? '' : v === b ? 'Stå kvar vinner' : 'Byta vinner'}</td>`).join('')}</tr>`).join('');
    $('niosvar').innerHTML = nio ? `<p>Stå kvar vinner: ${Brak.html(3, 9)} = ${Brak.html(1, 3)} ${Brak.varde(1, 3)}</p><p>Byta vinner: ${Brak.html(6, 9)} = ${Brak.html(2, 3)} ${Brak.varde(2, 3)}</p>` : '';
  }
  $('scenval').onclick = e => { const k = e.target.closest('[data-scen]'); if (!k) return; mitt = Number(k.dataset.scen); ritaScener(); fokus($('scenval'), `[data-scen="${mitt}"]`); };
  $('nasta').onclick = () => { steg++; ritaScener(); $(steg >= 4 ? 'borja' : 'nasta').focus(); };
  $('borja').onclick = () => { steg = 0; ritaScener(); $('nasta').focus(); };
  $('visanio').onclick = () => { nio = !nio; ritaNio(); };

  /* ---------- Vyerna ---------- */
  const spel3 = spel(3, { bord: $('bord'), besked: $('besked'), knappar: $('knappar'), stallning: $('stallning') });
  const spel100 = spel(100, { bord: $('hbord'), besked: $('hbesked'), knappar: $('hknappar'), stallning: $('hstallning') });
  $('langd').onclick = e => { const k = e.target.closest('[data-langd]'); if (!k) return; spel3.s.max = Number(k.dataset.langd); spel3.nollstall(); spel3.rita(); fokus($('langd'), `[data-langd="${spel3.s.max}"]`); };
  function sattMotiv(m) { if (m === motiv) return; motiv = m; spel3.bygg(); spel3.nollstall(); spel3.rita(); }
  $('motiv').onclick = e => { const k = e.target.closest('[data-motiv]'); if (!k) return; sattMotiv(k.dataset.motiv); skrivAdress(); fokus($('motiv'), `[data-motiv="${motiv}"]`); };
  function prata() {
    const klar3 = spel3.s.fas === 'klar' && spel3.s.nr >= spel3.s.max;
    $('pratarubrik').textContent = vy === 'spela' && klar3 ? 'Laboration' : vy === 'spela' ? 'Så går det till' : 'Prata om det';
    $('prata').innerHTML = {
      spela: klar3 ? `Spela i par med tre pappersmuggar. Den ena är spelledare. Spela ${data.per} omgångar där du alltid står kvar och ${data.per} där du alltid byter. Skriv upp vinster och förluster.`
        : ORD[motiv].hur,
      klassen: 'Jämför en enda grupp med hela klassen. Vilket resultat litar du mest på, och varför?',
      forklaring: 'Två muggar är kvar på slutet. Varför är det ändå inte lika stor chans för båda?',
      hundra: spel100.s.fas === 'valj' ? 'Hur stor är chansen att du väljer rätt mugg direkt?' : `Chansen att du valde rätt från början var ${Brak.html(1, 100)}. Vad betyder det för den andra muggen?`
    }[vy];
  }
  const VYER = ['spela', 'klassen', 'forklaring', 'hundra'];
  function visaVy(v) {
    vy = v;
    VYER.forEach(x => { $('vy-' + x).hidden = x !== vy; });
    document.querySelectorAll('[data-vy]').forEach(k => k.setAttribute('aria-pressed', k.dataset.vy === vy));
    prata();
    if (vy === 'spela') spel3.musik(); else if (vy === 'hundra') spel100.musik(); else Ljud.spela(null);
  }
  const skrivAdress = () => { try { history.replaceState(null, '', '#' + (vy === 'spela' && motiv === 'dorrar' ? 'dorrar' : vy)); } catch { /* går inte i en förhandsvisning */ } };
  const franAdress = () => { const v = location.hash.slice(1); if (v === 'dorrar') sattMotiv('dorrar'); if (v === 'spela') sattMotiv('muggar'); return VYER.includes(v) ? v : 'spela'; };
  document.querySelector('.vyval').onclick = e => { const k = e.target.closest('[data-vy]'); if (!k) return; visaVy(k.dataset.vy); skrivAdress(); };
  addEventListener('hashchange', () => visaVy(franAdress()));

  document.querySelectorAll('.musik').forEach(Ljud.knapp);
  spel3.rita(); spel100.rita(); ritaGrupper(); ritaSumma(); ritaScener(); ritaNio(); visaVy(franAdress());
})();
