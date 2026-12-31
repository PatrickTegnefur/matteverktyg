/* Träningen: pass, kartläggning och Fyrtio uppgifter. En uppgift i taget, och eleven skriver svaret.
   I passet får eleven knepet när det blir fel och skriver sedan rätt svar själv. I de andra två kommer svaren efteråt. */
const Trana = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne, MAX = 20;
  let typ, form, ko, i, u, skrivet, fel, hjalp, start, borjade, svar, fokus, kod, pool, vantar, klar, klocka;

  const blad = p => { let [a, b] = Tal.delar(p); if (Math.random() < .5) [a, b] = [b, a]; return { p, a, b }; };
  /* sort: gang = 7 · 8, saknad = 7 · ? = 56, div = 56 delat med 7 */
  function uppgift(x) {
    const f = form === 'b' ? (Math.random() < .5 ? 'g' : 'd') : form, q = Array.isArray(x) ? { p: Tal.par(...x), a: x[0], b: x[1] } : blad(x);
    const sort = f === 'g' ? 'gang' : Math.random() < .5 ? 'saknad' : 'div';
    return { ...q, f, sort, v: f === 'g' ? q.a * q.b : q.b, c: q.a * q.b };
  }
  const uttryck = (q, r) => q.sort === 'gang' ? `${q.a} · ${q.b} = ${r}` : q.sort === 'saknad' ? `${q.a} · ${r} = ${q.c}` : `${Bild.brak(q.c, q.a)} = ${r}`;
  const fraga = q => q.sort === 'gang' ? `Vad är ${q.a} · ${q.b}?` : q.sort === 'saknad' ? `${q.a} gånger vad är ${q.c}?` : `Vad är ${q.c} delat med ${q.a}?`;
  const sag = (t, s = '') => { $('platta').className = 'platta' + (s && ' ar-' + s); $('sagt').innerHTML = t.replace(/ ([·−+=]) /g, '\u00a0$1\u00a0'); };

  function borja(t, val2) {
    typ = t; form = t === 'fyrtio' ? 'g' : t === 'karta' && val.form === 'b' ? 'g' : val.form; svar = []; i = -1; klar = false; borjade = 0; kod = null; fokus = [];
    clearTimeout(klocka);
    if (t === 'karta') ko = Tal.blanda(Tal.ALLA);
    else if (t === 'fyrtio') { kod = val2; ko = Tal.fyrtio(kod); }
    else { pool = val2 || { lista: Tal.ALLA, namn: 'Dagens pass' }; ({ ko, fokus } = Tal.pass(Minne.fakta(form), pool.lista)); }
    $('formval').hidden = t !== 'pass'; $('testnamn').hidden = t === 'pass';
    $('testnamn').textContent = t === 'karta' ? (form === 'd' ? 'Baklänges' : 'Gånger') : `Kod ${kod}`;
    $('passnamn').textContent = t === 'karta' ? 'Vad kan du redan?' : t === 'fyrtio' ? 'Fyrtio uppgifter' : pool.namn;
    $('formval').querySelectorAll('[data-form]').forEach(k => k.setAttribute('aria-pressed', k.dataset.form === form));
    $('ovning').classList.remove('ar-klar');
    nasta();
  }
  function nasta() {
    if (++i >= ko.length) return slut();
    u = uppgift(ko[i]); skrivet = ''; fel = 0; hjalp = false; vantar = false; start = performance.now();
    rita(); sag(i || typ === 'pass' ? fraga(u) : 'Svara direkt om du kan. Tryck på Vet inte om du måste räkna länge.');
  }

  /* ---------- Rita ---------- */
  function rita() {
    const r = `<span class="svarsruta${vantar ? ' ar-ratt' : ''}">${skrivet || '&nbsp;'}</span>`;
    $('blad').innerHTML = `<div class="uttrycket">${uttryck(u, r)}</div>${(hjalp || fel) && (u.f === 'g' || fel > 1) ? Bild.rektangel(u.a, u.b) : ''}`;
    $('raknare').innerHTML = `<span>${i + 1} av ${ko.length}</span>`;
    $('siffror').hidden = $('sudda').hidden = $('svara').hidden = false;
    $('fot').innerHTML = `<button class="pt-knapp pt-knapp--diskret" type="button" id="hjalp">${typ === 'pass' ? 'Ledtråd' : 'Vet inte'}</button>`;
    $('hjalp').disabled = vantar || typ === 'pass' && (hjalp || fel > 0); $('hjalp').onclick = typ === 'pass' ? ledtrad : () => svara(null);
    storlek();
  }
  /* Uttrycket och bilden får så stor plats som ytan ger. Bredden är fast, så att panelen bredvid står still. */
  function storlek() {
    if ($('ovning').hidden) return;
    const yta = $('plan'), b = Math.min(Plan.ledig(yta) - 6, 760); Plan.satt(yta, b);
    $('blad').style.width = b + 'px';
    const bild = $('blad').querySelector('.rektangel'), H = yta.clientHeight - 6, em = Math.min(b / 9.5, bild ? H / 6 : H / 3, 96);
    $('blad').style.setProperty('--em', em + 'px');
    if (bild) { const bv = +bild.style.getPropertyValue('--b'), bh = +bild.style.getPropertyValue('--h'), s = Math.min((b - 48) / bv, (H - $('blad').querySelector('.uttrycket').offsetHeight - 56) / bh, 1.9); bild.style.width = bv * s + 'px'; bild.style.height = bh * s + 'px'; }
  }
  const vakt = new ResizeObserver(() => { if (u) storlek(); }); vakt.observe($('ovning')); vakt.observe($('plan'));

  /* ---------- Svara ---------- */
  const spara1 = (ratt, ms) => { val[u.f][u.p] = Tal.nyNiva(val[u.f][u.p], { ratt, ms, hjalp, karta: typ === 'karta' }); spara(); };
  const knepet = () => { const k = Tal.knep(u.a, u.b); return k.led ? `${k.namn}: ${k.led}.` : `${k.namn}.`; };
  function svara(v) {
    if (klar || vantar) return;
    const ms = performance.now() - start, ratt = v === u.v;
    if (typ !== 'pass') {
      svar.push({ u, v, ratt, ms }); borjade ||= start; spara1(ratt, ms); return nasta();
    }
    if (!fel) { svar.push({ u, v, ratt, ms, hjalp }); spara1(ratt, ms); }
    if (ratt) {
      vantar = true; rita(); $('blad').querySelector('.svarsruta').classList.add('hoppa');
      sag(fel ? 'Där satt det. Talet kommer snart igen.' : 'Rätt!', 'ratt');
      klocka = setTimeout(nasta, fel || hjalp ? 1500 : 700); return;
    }
    // Fel: talet kommer igen efter några andra uppgifter
    if (!fel++) [3, 7].forEach(n => { if (ko.length < MAX && !ko.slice(i + 1, i + n + 2).includes(u.p)) ko.splice(Math.min(ko.length, i + n + 1), 0, u.p); });
    skrivet = ''; rita(); skaka();
    if (fel > 1) return sag(`${uttryck(u, u.v)}. Skriv svaret, så går vi vidare.`, 'fel');
    sag(u.f === 'g' ? `Inte ${v}. ${knepet()} Vad blir det?` : `Inte ${v}. Tänk på ${Tal.ANS[u.a].toLowerCase()}s tabell: ${u.a} · ? = ${u.c}.`, 'fel');
  }
  function ledtrad() {
    if (vantar) return;
    hjalp = true; rita();
    const k = Tal.knep(u.a, u.b);
    if (u.f === 'g') return sag(`${k.namn}.${k.start ? ` Börja med ${k.start}.` : ''}`);
    const x = u.b > 5 ? 5 : 2; sag(`Tänk på ${Tal.ANS[u.a].toLowerCase()}s tabell. ${u.a} · ${x} = ${u.a * x}. Hur långt är det kvar till ${u.c}?`);
  }
  const skaka = () => { const e = $('blad').firstElementChild; e.classList.remove('skaka'); void e.offsetWidth; e.classList.add('skaka'); };
  function siffra(t) { if (klar || vantar) return; if (skrivet.length < 3) skrivet = (skrivet === '0' ? '' : skrivet) + t; $('blad').querySelector('.svarsruta').textContent = skrivet; }
  function sudda() { if (klar || vantar) return; skrivet = skrivet.slice(0, -1); $('blad').querySelector('.svarsruta').innerHTML = skrivet || '&nbsp;'; }
  const skicka = () => { if (skrivet) svara(+skrivet); };

  /* ---------- Klart ---------- */
  const tid = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s} sekunder` : `${Math.floor(s / 60)} min ${s % 60} s`; };
  const chips = l => `<div class="chips">${l.map(q => `<span>${uttryck(q, `<b>${q.v}</b>`)}</span>`).join('')}</div>`;
  const unika = l => l.filter((x, j) => l.findIndex(y => y.u.p === x.u.p) === j);
  function slut() {
    klar = true; $('ovning').classList.add('ar-klar');
    const ratt = svar.filter(x => x.ratt).length, missade = unika(svar.filter(x => !x.ratt)), fakta = Minne.fakta(form);
    $('raknare').innerHTML = ''; $('siffror').hidden = $('sudda').hidden = $('svara').hidden = true;
    const oval = [...new Set(missade.map(x => x.u.p))]; let html = '', knappar = '';
    if (typ === 'karta') {
      const s = Bild.summa(fakta); sag(s.sitter === 45 ? 'Alla sitter!' : `${s.sitter} av 45 sitter. Nu vet du vad du ska öva på.`, 'ratt');
      html = `<div class="karta">${Bild.karta(fakta)}</div><ul class="forklaring">${Bild.forklaring(fakta)}</ul>`;
      knappar = '<button class="pt-knapp" type="button" data-gor="pass">Öva nu</button>';
    } else if (typ === 'fyrtio') {
      const sega = unika(svar.filter(x => x.ratt)).sort((a, b) => b.ms - a.ms).slice(0, 4);
      sag(`${ratt} av 40 rätt på ${tid(performance.now() - borjade)}.`, 'ratt');
      html = `${missade.length ? `<h3>Blev fel</h3>${chips(missade.map(x => x.u))}` : ''}${sega.length ? `<h3>Tog längst tid</h3>${chips(sega.map(x => x.u))}` : ''}<h3>Kod ${kod}</h3><p>Med koden får andra samma uppgifter.</p>`;
      knappar = `${oval.length ? '<button class="pt-knapp" type="button" data-gor="missade">Öva på felen</button>' : ''}<button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="lank">Kopiera länk</button><button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="om">Samma igen</button>`;
    } else {
      const s = fokus.map(p => ({ u: { ...blad(p), sort: 'gang', v: Tal.delar(p)[0] * Tal.delar(p)[1] }, n: Bild.niva(fakta[p]) }));
      sag(missade.length ? `Klart! ${ratt} av ${svar.length} rätt på första försöket.` : 'Klart! Alla rätt på första försöket.', 'ratt');
      html = `<h3>I fokus den här gången</h3><ul class="fokuslista">${s.map(x => `<li><span class="kc ar-${x.n}" aria-hidden="true"></span><b>${uttryck(x.u, x.u.v)}</b><span>${Bild.NAMN[x.n]}</span></li>`).join('')}</ul>${s.some(x => x.n === 'vag') ? '<p>Kom tillbaka en annan dag. Kan du dem då också, så sitter de.</p>' : ''}<div class="karta">${Bild.karta(fakta)}</div>`;
      knappar = '<button class="pt-knapp" type="button" data-gor="igen">Ett pass till</button><a class="pt-knapp pt-knapp--sekundar" href="#">Klar för i dag</a>';
    }
    $('blad').innerHTML = `<div class="resultat">${html}</div>`; $('blad').style.width = ''; $('fot').innerHTML = knappar;
    storlek2(); $('fot').firstElementChild?.focus({ preventScroll: true });
    $('fot').onclick = e => {
      const g = e.target.closest('[data-gor]')?.dataset.gor; if (!g || !klar) return;
      if (g === 'pass') location.hash = 'trana';
      if (g === 'igen') borja('pass', pool);
      if (g === 'om') borja('fyrtio', kod);
      if (g === 'missade') borja('pass', { lista: oval, namn: 'Felen från Fyrtio uppgifter' });
      if (g === 'lank') navigator.clipboard.writeText(location.href.replace(/#.*/, `#fyrtio-${kod}`)).then(() => { e.target.textContent = 'Kopierad'; }, () => sag(`Koden är ${kod}.`));
    };
  }
  const storlek2 = () => { const b = Math.min(Plan.ledig($('plan')) - 6, 620); Plan.satt($('plan'), b); $('blad').style.width = b + 'px'; };

  /* ---------- Knappar ---------- */
  $('siffror').onclick = e => { const k = e.target.closest('button'); if (k) siffra(k.dataset.siffra); };
  $('sudda').onclick = sudda; $('svara').onclick = skicka;
  $('formval').onclick = e => { const k = e.target.closest('[data-form]'); if (k) { val.form = k.dataset.form; spara(); borja('pass', pool); } };
  document.addEventListener('keydown', e => {
    if ($('ovning').hidden || klar || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) { document.activeElement.blur?.(); return siffra(e.key); }
    if (e.key === 'Backspace') { e.preventDefault(); sudda(); }
    if (e.key === 'Enter' && !document.activeElement.closest('.fot, .fokusrad, #sudda')) { e.preventDefault(); skicka(); }
  });
  return { borja, stanna: () => clearTimeout(klocka) };
})();
