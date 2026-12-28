/* Kluringen: visar en uppgift i taget. Kluringarna står i samling.js.
   Sparas i webbläsaren under pm-kluringar:
     nu      id för kluringen på tavlan, så att den ligger kvar när sidan öppnas igen
     filter  '0' = alla, '1' till '3' = en svårighet, 'egna' = lärarens egna
     visade  { id: datum }
     egna    lärarens egna kluringar, med samma fält som i samling.js */
const $ = id => document.getElementById(id);
const NYCKEL = 'pm-kluringar';
const FILTER = { 0: 'Alla', ...NIVAER, egna: 'Egna' };
let S = { nu: '', filter: '0', visade: {}, egna: [] };
try { S = { ...S, ...JSON.parse(Demo.minne.getItem(NYCKEL)) }; } catch { /* trasigt minne: börja om */ }
const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(S)); } catch { /* sidan fungerar ändå */ } };

let framme = 0, svarSyns = false;              // antal ledtrådar på tavlan, och om svaret är framme
let andrar = null;                             // den egna kluring som ändras i formuläret
const idag = () => new Date().toLocaleDateString('sv-SE');
const alla = () => [...S.egna, ...SAMLING];
const nu = () => alla().find(k => k.id === S.nu);
const urval = () => alla().filter(k => S.filter === '0' || (S.filter === 'egna' ? S.egna.includes(k) : k.niva === +S.filter));

/* ---------- Välja ---------- */
function visa(id) { S.nu = id; S.visade[id] = idag(); framme = 0; svarSyns = false; spara(); rita(); }
function slumpa() {                            // i första hand en som inte är visad
  const lista = urval().filter(k => k.id !== S.nu), nya = lista.filter(k => !S.visade[k.id]), ur = nya.length ? nya : lista;
  if (ur.length) visa(ur[Math.floor(Math.random() * ur.length)].id);
}

/* ---------- Tavlan ---------- */
const FIGURER = { rutnat3: '<svg viewBox="-2 -2 154 154" role="img" aria-label="Ett rutnät med 3 gånger 3 rutor"><path d="M0 0h150v150H0zM50 0v150M100 0v150M0 50h150M0 100h150"/></svg>' };
const prickar = n => [1, 2, 3].map(i => `<i class="${i <= n ? 'fylld' : ''}"></i>`).join('');

function rita() {
  const k = nu();
  $('prickar').innerHTML = prickar(k.niva); $('niva').textContent = NIVAER[k.niva];
  $('namn').textContent = k.namn; $('text').innerHTML = Matte.html(k.t); $('figur').innerHTML = FIGURER[k.figur] || '';
  while ($('ledtradar').children.length > framme) $('ledtradar').lastChild.remove();
  for (let i = $('ledtradar').children.length; i < framme; i++) {      // bara den nya läggs till, så att de andra står still
    const li = document.createElement('li'); li.innerHTML = `<b>Ledtråd ${i + 1}</b>${Matte.html(k.l[i])}`; $('ledtradar').append(li);
  }
  $('ledtradar').hidden = svarSyns; $('svar').hidden = !svarSyns;     // ledtrådarna får ge plats åt lösningen

  $('svar').innerHTML = svarSyns ? `<b>${Matte.html(k.s)}</b>${k.f ? `<p class="losning">${Matte.html(k.f)}</p>` : ''}` : '';
  $('ledtrad').hidden = !k.l.length; $('ledtrad').disabled = framme >= k.l.length;
  $('ledtrad').textContent = framme < k.l.length ? `Ledtråd ${framme + 1} av ${k.l.length}` : 'Inga fler ledtrådar';
  $('visasvar').textContent = svarSyns ? 'Dölj svaret' : 'Visa svaret';
  passa();
}
function passa() {                             // så stor text som får plats utan att rulla, mellan 18 och 60 pixlar
  const t = $('tavla'); let lag = 18, hog = 61;
  const ryms = st => { t.style.fontSize = st + 'px'; return t.scrollHeight <= t.clientHeight && t.scrollWidth <= t.clientWidth; };
  while (hog - lag > 1) { const st = (lag + hog) >> 1; if (ryms(st)) lag = st; else hog = st; }
  t.style.fontSize = lag + 'px';
}

const ledtrad = () => { if (framme < nu().l.length) { framme++; rita(); $('ledtradar').lastChild.scrollIntoView({ block: 'nearest' }); } };
const svar = () => { svarSyns = !svarSyns; rita(); if (svarSyns) $('svar').scrollIntoView({ block: 'nearest' }); };

/* ---------- Listan ---------- */
function ritaLista() {
  const lista = urval(), kvar = lista.filter(k => !S.visade[k.id]).length;
  $('filter').innerHTML = Object.entries(FILTER).map(([v, t]) => `<button class="pt-pill" type="button" data-v="${v}" aria-pressed="${v === S.filter}">${t}</button>`).join('');
  $('kvar').textContent = lista.length ? `${kvar} av ${lista.length} är inte visade än. Ny kluring slumpar bland dem.` : 'Du har inte skrivit någon egen än.';
  $('rader').innerHTML = lista.map(k => `<li><button class="valj" type="button" data-id="${Matte.rent(k.id)}" aria-current="${k.id === S.nu}"><span class="prickar" role="img" aria-label="${NIVAER[k.niva]}">${prickar(k.niva)}</span>${Matte.rent(k.namn)}${S.visade[k.id] ? `<span class="visad">Visad ${Matte.rent(S.visade[k.id])}</span>` : ''}</button>
    ${S.egna.includes(k) ? `<button class="pt-knapp pt-knapp--sekundar pt-knapp--liten" type="button" data-andra="${Matte.rent(k.id)}" aria-label="Ändra ${Matte.rent(k.namn)}">Ändra</button>` : ''}</li>`).join('');
  $('glom').disabled = !Object.keys(S.visade).length;
}
$('oppna').onclick = () => { ritaLista(); $('lista').showModal(); };
$('stang').onclick = () => $('lista').close();
$('filter').onclick = e => { const b = e.target.closest('button'); if (b) { S.filter = b.dataset.v; spara(); ritaLista(); $('filter').querySelector('[aria-pressed="true"]').focus(); } };
$('rader').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.andra) return skriv(S.egna.find(k => k.id === b.dataset.andra));
  $('lista').close(); visa(b.dataset.id);
};
$('glom').onclick = () => { S.visade = { [S.nu]: idag() }; spara(); ritaLista(); };

/* ---------- Egna kluringar ----------
   Läraren skriver 3/4 och 2^5. Här görs det om till samma skrivsätt som i samling.js, och tillbaka när kluringen ska ändras. */
const in_ = t => t.trim().replace(/[⟦⟧⟪⟫⟬⟭]/g, '').replace(/(^|[^\w/,.])(\d+|[a-z])\/(\d+|[a-z])(?![\w/]|[,.]\d)/g, '$1⟦$2|$3⟧').replace(/\^(\d+|[a-z])/g, '⟪$1⟫');
const ut = t => t.replace(/⟦([^|⟧]*)\|([^⟧]*)⟧/g, '$1/$2').replace(/⟪([^⟫]*)⟫/g, '^$1');
$('f-niva').innerHTML = Object.entries(NIVAER).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');

function skriv(k) {
  andrar = k || null;
  $('rutrubrik').textContent = k ? 'Ändra kluringen' : 'Skriv en egen kluring'; $('bort').hidden = !k;
  for (const f of ['namn', 't', 's', 'f']) $('f-' + f).value = k ? ut(k[f]) : '';
  [0, 1, 2].forEach(i => { $('f-l' + i).value = ut(k?.l[i] || ''); });
  $('f-niva').value = k?.niva || 2;
  $('ruta').showModal(); $('f-namn').focus();
}
$('egen').onclick = () => skriv();
$('avbryt').onclick = () => $('ruta').close();
$('form').onsubmit = e => {
  e.preventDefault();
  const falt = f => in_($('f-' + f).value);
  if (![$('f-namn'), $('f-t'), $('f-s')].every(f => f.value.trim() || f.focus())) return;      // bara mellanslag räknas inte
  const k = { namn: $('f-namn').value.trim(), niva: +$('f-niva').value, t: falt('t'), l: ['l0', 'l1', 'l2'].map(falt).filter(Boolean), s: falt('s'), f: falt('f') };
  const id = andrar?.id || 'egen-' + Date.now().toString(36);
  if (andrar) Object.assign(andrar, k); else S.egna.unshift({ id, ...k });
  $('ruta').close(); $('lista').close(); visa(id);
};
$('bort').onclick = () => {
  S.egna = S.egna.filter(k => k !== andrar); delete S.visade[andrar.id];
  if (!nu()) { S.nu = SAMLING[0].id; framme = 0; svarSyns = false; rita(); }
  spara(); $('ruta').close(); ritaLista();
};

/* ---------- Knappar och tangenter: L ledtråd, S svar, N ny kluring ---------- */
$('ledtrad').onclick = ledtrad; $('visasvar').onclick = svar; $('ny').onclick = slumpa;
if (!document.documentElement.requestFullscreen) $('helskarm').hidden = true;
$('helskarm').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
document.addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]')) return;
  ({ l: ledtrad, s: svar, n: slumpa })[e.key.toLowerCase()]?.();
});
window.addEventListener('resize', passa);
document.fonts?.ready.then(passa);

if (nu()) rita(); else slumpa();
if (!nu()) visa(SAMLING[0].id);                // till exempel om filtret Egna är valt och listan är tom
