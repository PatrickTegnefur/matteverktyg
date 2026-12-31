/* Utskrift i A4: uppgifter på rad med facit. Utseendet på arken kommer från ../uppstallningar/utskrift.css och ../gemensamt/traning.css. */
const Utskrift = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne, TITEL = 'Huvudräkning';
  const ut = { antal: 30, form: 'p', urval: ['alla'], facit: 'sida', ...val.utskrift };
  let fro = [];      // uppgifterna sparas, så att samma tal är kvar när man ändrar facit
  const mina = () => { const f = Minne.fakta(ut.form); return Huvud.alla(ut.form).filter(p => [1, 2].includes(f[p]?.n)); };
  function pool() {
    if (ut.urval[0] === 'mina' && mina().length) return mina();
    const l = Huvud.FAMILJER.filter(f => ut.urval.includes(f[0])).flatMap(f => f[2]).filter(p => Huvud.finns(p, ut.form));
    return l.length ? l : Huvud.alla(ut.form);
  }
  /* Slumpar i omgångar där varje tal är med en gång. Samma uppgift kommer inte igen så länge det finns andra att ta. */
  function nya() {
    const p = pool(), sedda = new Set(); fro = [];
    for (let varv = 0; fro.length < 60; varv++) for (const id of Traning.blanda(p)) {
      if (fro.length === 60) break;
      const former = Minne.former.filter(f => Huvud.finns(id, f)), f = ut.form === 'b' ? former[Math.floor(Math.random() * former.length)] : ut.form;
      let u, n = 0; do u = Huvud.uppgift(id, f); while (sedda.has(Huvud.text(u, '')) && ++n < 30);
      if (n === 30 && varv < 40) continue;
      sedda.add(Huvud.text(u, '')); fro.push(u);
    }
  }
  const LINJE = '<i class="svarsrad"></i>';
  /* På det vikta arket är det ont om plats: där står hälften av 14 som 14 delat med 2 */
  const text = (u, f, smal) => { const r = f ? `<b>${u.v}</b>` : LINJE; return smal && u.sort === 'halv' ? `<span class="pt-brak"><span>${u.a}</span><span>2</span></span> = ${r}` : Huvud.text(u, r); };
  function ark(rubrik, namn, inne) { return `<section class="ark"><header><h2>${rubrik}</h2>${namn ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in">${inne}</div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer></section>`; }
  function uppgifter() {
    const l = fro.slice(0, ut.antal), nat = (d, fran, f, k) => `<div class="trana-nat" style="--k:${k};--r:${Math.ceil(d.length / k)}">${d.map((q, i) => `<div><small>${fran + i + 1}</small><span>${text(q, f, k === 2)}</span></div>`).join('')}</div>`; let h = '';
    if (ut.facit !== 'vik') { for (const f of ut.facit === 'sida' ? [false, true] : [false]) for (let i = 0; i < l.length; i += 30) h += ark(f ? 'Facit' : TITEL, !f, nat(l.slice(i, i + 30), i, f, 3)); return h; }
    for (let i = 0; i < l.length; i += 20) { const d = l.slice(i, i + 20); h += ark(TITEL, true, `<p class="trana-vik-text">Vik längs den streckade linjen. Vik ut och kontrollera när du är klar.</p><div class="trana-vik">${nat(d, i, false, 2)}${nat(d, i, true, 2)}</div>`); }
    return h;
  }
  function knappar() {
    const g = (rubrik, falt, alt) => `<h3>${rubrik}</h3><div class="pt-pillar" role="group" aria-label="${rubrik}">${alt.map(([v, n]) => `<button class="pt-pill" type="button" data-falt="${falt}" data-v="${v}" aria-pressed="${falt === 'urval' ? ut.urval.includes(v) : String(ut[falt]) === String(v)}">${n}</button>`).join('')}</div>`;
    $('ut-val').innerHTML = g('Räknesätt', 'form', Object.entries(FORMNAMN)) + g('Vilka tal?', 'urval', [['alla', 'Alla'], ...(mina().length ? [['mina', 'Mina att öva']] : []), ...Huvud.FAMILJER.map(f => [f[0], f[1]])])
      + g('Antal', 'antal', [[20, 20], [30, 30], [60, 60]]) + g('Facit', 'facit', [['sida', 'Egen sida'], ['vik', 'Vik och kontrollera'], ['ingen', 'Inget']]);
  }
  function rita() {
    knappar(); $('arken').innerHTML = uppgifter(); skala();
    const n = $('arken').children.length; $('ut-sidor').textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}.`;
  }
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);
  function giltigt() { if (ut.urval[0] === 'mina' && !mina().length) ut.urval = ['alla']; }
  $('ut-val').onclick = e => {
    const k = e.target.closest('[data-falt]'); if (!k) return; const { falt, v } = k.dataset;
    if (falt === 'urval') { if (v === 'alla' || v === 'mina') ut.urval = [v]; else { const t = ut.urval.filter(x => x !== 'alla' && x !== 'mina'); ut.urval = t.includes(v) ? t.filter(x => x !== v) : [...t, v]; if (!ut.urval.length) ut.urval = ['alla']; } }
    else ut[falt] = /^\d+$/.test(v) ? +v : v;
    giltigt(); if (['urval', 'form'].includes(falt)) nya();
    val.utskrift = ut; spara(); rita(); $('ut-val').querySelector(`[data-falt="${falt}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  };
  $('ut-nya').onclick = () => { nya(); rita(); }; $('ut-skriv').onclick = () => window.print();
  return { visa() { giltigt(); nya(); rita(); } };
})();
