/* Träningspasset på skärmen: pass, kartläggning och prov med kod. En uppgift i taget, och eleven skriver svaret.
   I passet får eleven ett knep när det blir fel och skriver sedan rätt svar själv. I de andra två kommer svaren efteråt.
   Allt som hör till ämnet kommer från o. Sidan behöver samma id:n som #ovning i multiplikation/index.html.

   o.minne            från Traning.minne
   o.alla(form)       alla tal i ordning, de lättaste först
   o.formnamn         { form: 'Namn' }
   o.uppgift(x, form) gör en uppgift av ett tal ur kön: { p: talet, f: formen som det sparas under, v: rätt svar, ... }
                      falt: 2 ger två rutor (täljare och nämnare), komma: true tillåter decimaltal, max: antal tecken, snabbt: millisekunder
                      val: ['Ja', 'Nej'] ger knappar att välja på i stället för siffror. Då är v och svaret en av texterna (får vara HTML)
   o.uttryck(u, r)    uppgiften som HTML. r är en lista med en text för varje svarsruta
   o.facit(u)         uttrycket med rätt svar, o.visa(p, form) ett tal med svar till resultatet
   o.fraga(u), o.ledtrad(u), o.fel(u, svar), o.bild(u, fel)      texterna i plattan och knepets bild
   o.prova(u, svar)   får vara utelämnad: { ratt, knuff }. En knuff är ett tips som inte räknas som fel. svar är en lista med det eleven skrev
   o.karta(fakta, form)                                         bilden av vad eleven kan
   o.prov             får vara utelämnad: { namn, felnamn, form, adress, lista(kod) } */
function Traningspass(o) {
  const $ = id => document.getElementById(id), { val, spara } = o.minne, MAX = 20, extra = $('extra');
  let typ, form, ko, i, u, skrivet, ruta, fel, hjalp, start, borjade, svar, fokus, kod, pool, vantar, klar, klocka, provade = [];
  const sag = (t, s = '') => { $('platta').className = 'platta' + (s && ' ar-' + s); $('sagt').innerHTML = t.replace(/ ([·−+=≈]) /g, '\u00a0$1\u00a0'); };
  const facit = q => o.facit(q), prova = o.prova || ((q, s) => ({ ratt: q.val ? s[0] === q.v : +s[0] === q.v })), enForm = o.minne.former.length < 2;
  const valen = document.createElement('div'); valen.className = 'valen'; valen.hidden = true; valen.setAttribute('role', 'group'); valen.setAttribute('aria-label', 'Välj svar'); $('siffror').after(valen);

  function borja(t, val2) {
    typ = t; form = t === 'prov' ? o.prov.form : t === 'karta' && val.form === 'b' ? o.minne.former[0] : val.form; svar = []; i = -1; klar = false; borjade = 0; kod = null; fokus = [];
    clearTimeout(klocka);
    if (t === 'karta') ko = Traning.blanda(o.alla(form));
    else if (t === 'prov') { kod = val2; ko = o.prov.lista(kod); }
    else {
      pool = val2 || { namn: 'Dagens pass' };
      const alla = o.alla(form), lista = pool.lista?.filter(p => alla.includes(p));      // ett tal kan saknas i en av formerna
      ({ ko, fokus } = Traning.pass(o.minne.fakta(form), alla, lista?.length ? lista : alla));
    }
    $('formval').hidden = t !== 'pass' || enForm; $('testnamn').hidden = t === 'pass' && !enForm;
    $('testnamn').textContent = t === 'karta' || t === 'pass' ? o.formnamn[form] : `Kod ${kod}`;
    $('passnamn').textContent = t === 'karta' ? 'Vad kan du redan?' : t === 'prov' ? o.prov.namn : pool.namn;
    if ($('formval').matches('select')) $('formval').value = form;
    else $('formval').querySelectorAll('[data-form]').forEach(k => k.setAttribute('aria-pressed', k.dataset.form === form));
    $('ovning').classList.remove('ar-klar');
    nasta();
  }
  function nasta() {
    if (++i >= ko.length) return slut();
    u = o.uppgift(ko[i], form); tomma(); fel = 0; hjalp = false; vantar = false; provade = []; start = performance.now();
    rita(); sag(i || typ === 'pass' ? o.fraga(u) : 'Svara direkt om du kan. Tryck på Vet inte om du måste räkna länge.');
  }
  const tomma = () => { skrivet = Array(u.falt || 1).fill(''); ruta = 0; };

  /* ---------- Rita ---------- */
  const rutor = () => skrivet.map((s, j) => `<span class="svarsruta${vantar ? ' ar-ratt' : ''}${u.falt > 1 && j === ruta && !vantar ? ' ar-aktiv' : ''}" data-ruta="${j}">${s || '&nbsp;'}</span>`);
  function rita() {
    $('blad').innerHTML = `<div class="uttrycket">${o.uttryck(u, rutor())}</div>${hjalp || fel ? o.bild(u, fel) : ''}`;
    $('raknare').innerHTML = `<span>${i + 1} av ${ko.length}</span>`;
    $('siffror').hidden = $('sudda').hidden = $('svara').hidden = !!u.val; valen.hidden = !u.val;
    if (extra) { extra.hidden = !!u.val; extraknapp(); }
    if (u.val) valen.innerHTML = u.val.map((t, j) => `<button type="button" data-j="${j}"${vantar || provade.includes(t) ? ' disabled' : ''}${vantar && t === u.v ? ' class="ar-ratt"' : ''}>${t}</button>`).join('');
    $('fot').innerHTML = `<button class="pt-knapp pt-knapp--diskret" type="button" id="hjalp">${typ === 'pass' ? 'Ledtråd' : 'Vet inte'}</button>`;
    $('hjalp').disabled = vantar || typ === 'pass' && (hjalp || fel > 0); $('hjalp').onclick = typ === 'pass' ? ledtrad : () => ratta(null);
    storlek();
  }
  /* Knappen som är decimaltecken i ett tal, och som byter mellan täljare och nämnare i ett bråk */
  function extraknapp() { extra.textContent = u.falt > 1 ? (ruta ? 'Täljare' : 'Nämnare') : ','; extra.setAttribute('aria-label', u.falt > 1 ? `Skriv i ${ruta ? 'täljaren' : 'nämnaren'}` : 'Decimaltecken'); }
  function ritaRutor() {
    $('blad').querySelectorAll('.svarsruta').forEach((e, j) => { e.innerHTML = skrivet[j] || '&nbsp;'; e.classList.toggle('ar-aktiv', u.falt > 1 && j === ruta); });
    if (extra) extraknapp();
  }
  /* Uttrycket och bilden får så stor plats som ytan ger. Bredden är fast, så att panelen bredvid står still. */
  function storlek() {
    if ($('ovning').hidden) return;
    if (klar) return storlek2();
    const yta = $('plan'), b = Math.min(Plan.ledig(yta) - 6, 760); Plan.satt(yta, b);
    $('blad').style.width = b + 'px';
    const bild = $('blad').querySelector('.knepbild'), H = yta.clientHeight - 6, em = Math.min(b / 9.5, H / (bild ? 6 : 3) * (o.hojd || 1), 96);
    $('blad').style.setProperty('--em', em + 'px');
    if (bild) { const bv = +bild.style.getPropertyValue('--b'), bh = +bild.style.getPropertyValue('--h'), s = Math.min((b - 48) / bv, (H - $('blad').querySelector('.uttrycket').offsetHeight - 56) / bh, 1.9); bild.style.width = bv * s + 'px'; bild.style.height = bh * s + 'px'; }
  }
  const vakt = new ResizeObserver(() => { if (u) storlek(); }); vakt.observe($('ovning')); vakt.observe($('plan'));

  /* ---------- Svara ---------- */
  const spara1 = (ratt, ms) => { val[u.f][u.p] = Traning.nyNiva(val[u.f][u.p], { ratt, ms, hjalp, karta: typ === 'karta', snabbt: u.snabbt }); spara(); };
  /* v = det eleven skrev, eller null för Vet inte */
  function ratta(v) {
    if (klar || vantar) return;
    const ms = performance.now() - start, { ratt, knuff } = v ? prova(u, v) : { ratt: false };
    if (knuff) { tomma(); rita(); return sag(knuff); }
    if (typ !== 'pass') {
      svar.push({ u, ratt, ms }); borjade ||= start; spara1(ratt, ms); return nasta();
    }
    if (!fel) { svar.push({ u, ratt, ms, hjalp }); spara1(ratt, ms); }
    if (ratt) {
      vantar = true; rita(); $('blad').querySelectorAll('.svarsruta').forEach(e => e.classList.add('hoppa'));
      sag(fel ? 'Där satt det. Talet kommer snart igen.' : 'Rätt!', 'ratt');
      klocka = setTimeout(nasta, fel || hjalp ? 1500 : 700); return;
    }
    // Fel: talet kommer igen efter några andra uppgifter
    if (!fel++) [3, 7].forEach(n => { if (ko.length < MAX && !ko.slice(i + 1, i + n + 2).includes(u.p)) ko.splice(Math.min(ko.length, i + n + 1), 0, u.p); });
    if (u.val) provade.push(v[0]);
    tomma(); rita(); skaka();
    sag(fel > 1 ? `${facit(u)}. ${u.val ? 'Välj det' : 'Skriv svaret'}, så går vi vidare.` : o.fel(u, v), 'fel');
  }
  function ledtrad() { if (vantar) return; hjalp = true; rita(); sag(o.ledtrad(u)); }
  const skaka = () => { const e = $('blad').firstElementChild; e.classList.remove('skaka'); void e.offsetWidth; e.classList.add('skaka'); };
  function valj(j) { if (klar || vantar || !u.val || !u.val[j] || provade.includes(u.val[j])) return; skrivet = [u.val[j]]; ratta([...skrivet]); }
  function siffra(t) {
    if (klar || vantar) return;
    if (u.val) return valj(t - 1);      // 1 till 4 på tangentbordet väljer svar
    let s = skrivet[ruta];
    if (t === ',') { if (!u.komma || s.includes(',')) return; s = (s || '0') + ','; }
    else if (s.length < (u.max || 3)) s = (s === '0' ? '' : s) + t;
    skrivet[ruta] = s; ritaRutor();
  }
  function sudda() { if (klar || vantar || u.val) return; if (!skrivet[ruta] && ruta) ruta--; else skrivet[ruta] = skrivet[ruta].slice(0, -1); ritaRutor(); }
  function byt(j = ruta ? 0 : 1) { if (klar || vantar || !(u.falt > 1)) return; ruta = j; ritaRutor(); }
  function skicka() {
    if (klar || vantar || u.val) return;
    const tom = skrivet.findIndex(s => !s);
    if (tom >= 0) { if (skrivet.some(Boolean)) byt(tom); return; }
    ratta([...skrivet]);
  }

  /* ---------- Klart ---------- */
  const tid = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s} sekunder` : `${Math.floor(s / 60)} min ${s % 60} s`; };
  const chips = l => `<div class="chips">${l.map(q => `<span>${o.facit(q, true)}</span>`).join('')}</div>`;
  const unika = l => l.filter((x, j) => l.findIndex(y => y.u.p === x.u.p) === j);
  function slut() {
    klar = true; $('ovning').classList.add('ar-klar');
    const ratt = svar.filter(x => x.ratt).length, missade = unika(svar.filter(x => !x.ratt)), fakta = o.minne.fakta(form), alla = o.alla(form);
    $('raknare').innerHTML = ''; $('siffror').hidden = $('sudda').hidden = $('svara').hidden = valen.hidden = true; if (extra) extra.hidden = true;
    const oval = [...new Set(missade.map(x => x.u.p))], kartan = `<div class="karta">${o.karta(fakta, form)}</div>`; let html = '', knappar = '';
    if (typ === 'karta') {
      const s = Traning.summa(fakta, alla); sag(s.sitter === alla.length ? 'Alla sitter!' : `${s.sitter} av ${alla.length} sitter. Nu vet du vad du ska öva på.`, 'ratt');
      html = `${kartan}<ul class="forklaring">${Traning.forklaring(fakta, alla)}</ul>`;
      knappar = '<button class="pt-knapp" type="button" data-gor="pass">Öva nu</button>';
    } else if (typ === 'prov') {
      const sega = unika(svar.filter(x => x.ratt)).sort((a, b) => b.ms - a.ms).slice(0, 4);
      sag(`${ratt} av ${svar.length} rätt på ${tid(performance.now() - borjade)}.`, 'ratt');
      html = `${missade.length ? `<h3>Blev fel</h3>${chips(missade.map(x => x.u))}` : ''}${sega.length ? `<h3>Tog längst tid</h3>${chips(sega.map(x => x.u))}` : ''}<h3>Kod ${kod}</h3><p>Med koden får andra samma uppgifter.</p>`;
      knappar = `${oval.length ? '<button class="pt-knapp" type="button" data-gor="missade">Öva på felen</button>' : ''}<button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="lank">Kopiera länk</button><button class="pt-knapp pt-knapp--sekundar" type="button" data-gor="om">Samma igen</button>`;
    } else {
      const s = fokus.map(p => { const f = svar.findLast(x => x.u.p === p)?.u.f || form; return { p, f, n: Traning.niva(val[f]?.[p]) }; });      // i Blandat visas den form som övades sist
      sag(missade.length ? `Klart! ${ratt} av ${svar.length} rätt på första försöket.` : 'Klart! Alla rätt på första försöket.', 'ratt');
      html = `${s.length ? '<h3>I fokus den här gången</h3>' : ''}<ul class="fokuslista">${s.map(x => `<li><span class="kc ar-${x.n}" aria-hidden="true"></span><b>${o.visa(x.p, x.f)}</b><span>${Traning.NAMN[x.n]}</span></li>`).join('')}</ul>${s.some(x => x.n === 'vag') ? '<p>Kom tillbaka en annan dag. Kan du dem då också, så sitter de.</p>' : ''}${kartan}`;
      knappar = '<button class="pt-knapp" type="button" data-gor="igen">Ett pass till</button><a class="pt-knapp pt-knapp--sekundar" href="#">Klar för i dag</a>';
    }
    $('blad').innerHTML = `<div class="resultat">${html}</div>`; $('blad').style.width = ''; $('fot').innerHTML = knappar;
    storlek2(); $('fot').firstElementChild?.focus({ preventScroll: true });
    $('fot').onclick = e => {
      const g = e.target.closest('[data-gor]')?.dataset.gor; if (!g || !klar) return;
      if (g === 'pass') location.hash = 'trana';
      if (g === 'igen') borja('pass', pool);
      if (g === 'om') borja('prov', kod);
      if (g === 'missade') borja('pass', { lista: oval, namn: o.prov.felnamn });
      if (g === 'lank') navigator.clipboard.writeText(location.href.replace(/#.*/, `#${o.prov.adress}-${kod}`)).then(() => { e.target.textContent = 'Kopierad'; }, () => sag(`Koden är ${kod}.`));
    };
  }
  const storlek2 = () => { const b = Math.min(Plan.ledig($('plan')) - 6, 620); Plan.satt($('plan'), b); $('blad').style.width = b + 'px'; };

  /* ---------- Knappar ---------- */
  $('siffror').onclick = e => { const k = e.target.closest('button'); if (k) siffra(k.dataset.siffra); };
  valen.onclick = e => { const k = e.target.closest('button'); if (k) valj(+k.dataset.j); };
  $('sudda').onclick = sudda; $('svara').onclick = skicka;
  if (extra) extra.onclick = () => u.falt > 1 ? byt() : siffra(',');
  $('blad').addEventListener('click', e => { const r = e.target.closest('[data-ruta]'); if (r) byt(+r.dataset.ruta); });
  const bytForm = f => { val.form = f; spara(); borja('pass', pool); };
  if ($('formval').matches('select')) $('formval').onchange = e => { bytForm(e.target.value); e.target.blur(); };
  else $('formval').onclick = e => { const k = e.target.closest('[data-form]'); if (k) bytForm(k.dataset.form); };
  document.addEventListener('keydown', e => {
    if ($('ovning').hidden || klar || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) { document.activeElement.blur?.(); return siffra(e.key); }
    if (/^[,.]$/.test(e.key)) return siffra(',');
    if (u.falt > 1 && !document.activeElement.matches('select') && (e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); return byt(e.key === 'ArrowUp' ? 0 : 1); }
    if (e.key === 'Backspace') { e.preventDefault(); sudda(); }
    if (e.key === 'Enter' && !document.activeElement.closest('.fot, .fokusrad, .valen, #sudda, #extra')) { e.preventDefault(); skicka(); }
  });
  return { borja, stanna: () => clearTimeout(klocka) };
}
