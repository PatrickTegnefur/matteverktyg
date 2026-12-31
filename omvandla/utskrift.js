/* Utskrift i A4: uppgifter på rad eller en tabell med bråk, decimaltal och procent att fylla i. Utseendet på arken kommer från ../uppstallningar/utskrift.css och ../gemensamt/traning.css. */
const Utskrift = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne, TITEL = 'Bråk, decimaltal och procent';
  const ut = { typ: 'tabell', antal: 30, form: 'b', urval: ['alla'], facit: 'sida', givet: 'blandat', ...val.utskrift };
  let fro = [], ordning = [];      // slumpen sparas, så att samma tal är kvar när man ändrar facit
  const formen = () => ut.typ === 'tabell' ? 'b' : ut.form;
  const mina = () => { const f = Minne.fakta(formen()); return Omv.alla(formen()).filter(p => [1, 2].includes(f[p]?.n)); };
  function pool() {
    if (ut.urval[0] === 'mina' && mina().length) return mina();
    const l = Omv.FAMILJER.filter(f => ut.urval.includes(f[0])).flatMap(f => f[2]).filter(p => Omv.finns(p, formen()));
    return l.length ? l : Omv.alla(formen());
  }
  function nya() {
    const p = pool(), alla = [];
    // Alla talen i alla par och åt båda hållen innan något upprepas
    for (const id of p) for (const f of ut.form === 'b' ? Minne.former : [ut.form]) if (Omv.finns(id, f)) for (const s of [0, .9]) alla.push(Omv.uppgift(id, f, () => s));
    fro = [];
    while (fro.length < 60) { const l = Traning.blanda(alla); fro.push(...l); }
    // Samma tal ska inte komma två gånger i rad
    for (let i = 1; i < 60; i++) if (fro[i].p === fro[i - 1].p) { const j = fro.findIndex((q, k) => k > i && q.p !== fro[i].p); if (j > 0) [fro[i], fro[j]] = [fro[j], fro[i]]; }
    ordning = Traning.blanda(p).map((id, i) => ({ id, k: 'bdp'[i % 3] })); ordning = Traning.blanda(ordning);
  }
  const LINJE = '<i class="svarsrad"></i>', TOMT = Omv.brak('<i class="tomplats"></i>', '<i class="tomplats"></i>');
  const text = (u, f) => `${Omv.text(u.p, u.fran, true)} ${Omv.tecken(u.p, u.till)} ${f ? `<b>${Omv.text(u.p, u.till)}</b>` : u.till === 'b' ? TOMT : LINJE + (u.till === 'p' ? ' %' : '')}`;
  function ark(rubrik, namn, inne) { return `<section class="ark"><header><h2>${rubrik}</h2>${namn ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in">${inne}</div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer></section>`; }
  function uppgifter() {
    const l = fro.slice(0, ut.antal), nat = (d, fran, f, k) => `<div class="trana-nat" style="--k:${k};--r:${Math.ceil(d.length / k)}">${d.map((q, i) => `<div><small>${fran + i + 1}</small><span>${text(q, f)}</span></div>`).join('')}</div>`;
    if (ut.facit !== 'vik') { let h = ''; for (const f of ut.facit === 'sida' ? [false, true] : [false]) for (let i = 0; i < l.length; i += 30) h += ark(f ? 'Facit' : TITEL, !f, nat(l.slice(i, i + 30), i, f, 3)); return h; }
    let h = ''; for (let i = 0; i < l.length; i += 20) { const d = l.slice(i, i + 20); h += ark(TITEL, true, `<p class="trana-vik-text">Vik längs den streckade linjen. Vik ut och kontrollera när du är klar.</p><div class="trana-vik">${nat(d, i, false, 2)}${nat(d, i, true, 2)}</div>`); }
    return h;
  }
  function tabellen() {
    const cell = (r, k, f) => { const given = ut.givet === 'blandat' ? r.k === k : ut.givet === k; return `<td>${given ? Omv.text(r.id, k, true) : f ? `<b>${Omv.tredje(r.id) && k !== 'b' ? '≈ ' : ''}${Omv.text(r.id, k)}</b>` : ''}</td>`; };
    const t = f => `<table class="omvtabell"><thead><tr><th>Bråk</th><th>Decimaltal</th><th>Procent</th></tr></thead><tbody>${ordning.map(r => `<tr>${['b', 'd', 'p'].map(k => cell(r, k, f)).join('')}</tr>`).join('')}</tbody></table>`;
    return ark(TITEL, true, t(false)) + (ut.facit !== 'ingen' ? ark('Facit', false, t(true)) : '');
  }
  function knappar() {
    const g = (rubrik, falt, alt) => `<h3>${rubrik}</h3><div class="pt-pillar" role="group" aria-label="${rubrik}">${alt.map(([v, n]) => `<button class="pt-pill" type="button" data-falt="${falt}" data-v="${v}" aria-pressed="${falt === 'urval' ? ut.urval.includes(v) : String(ut[falt]) === String(v)}">${n}</button>`).join('')}</div>`;
    $('ut-val').innerHTML = g('Vad ska skrivas ut?', 'typ', [['tabell', 'Tabell att fylla i'], ['uppgifter', 'Uppgifter']]) + g('Vilka tal?', 'urval', [['alla', 'Alla'], ...(mina().length ? [['mina', 'Mina att öva']] : []), ...Omv.FAMILJER.filter(f => f[2].some(p => Omv.finns(p, formen()))).map(f => [f[0], f[1]])]) + (ut.typ === 'uppgifter'
      ? g('Sorts uppgifter', 'form', Object.entries(FORMNAMN)) + g('Antal', 'antal', [[20, 20], [30, 30], [60, 60]]) + g('Facit', 'facit', [['sida', 'Egen sida'], ['vik', 'Vik och kontrollera'], ['ingen', 'Inget']])
      : g('Vad är ifyllt?', 'givet', [['blandat', 'Blandat'], ['b', 'Bråket'], ['d', 'Decimaltalet'], ['p', 'Procenten']]) + g('Facit', 'facit', [['sida', 'Egen sida'], ['ingen', 'Inget']]));
  }
  function rita() {
    knappar(); $('arken').innerHTML = ut.typ === 'tabell' ? tabellen() : uppgifter(); skala();
    const n = $('arken').children.length; $('ut-sidor').textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}.`;
  }
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);
  function giltigt() { if (ut.typ === 'tabell' && ut.facit === 'vik') ut.facit = 'sida'; if (ut.urval[0] === 'mina' && !mina().length || ut.form === 'dp' && ut.typ === 'uppgifter' && ut.urval.join() === 'tredjedelar') ut.urval = ['alla']; }
  $('ut-val').onclick = e => {
    const k = e.target.closest('[data-falt]'); if (!k) return; const { falt, v } = k.dataset;
    if (falt === 'urval') { if (v === 'alla' || v === 'mina') ut.urval = [v]; else { const t = ut.urval.filter(x => x !== 'alla' && x !== 'mina'); ut.urval = t.includes(v) ? t.filter(x => x !== v) : [...t, v]; if (!ut.urval.length) ut.urval = ['alla']; } }
    else ut[falt] = /^\d+$/.test(v) ? +v : v;
    giltigt(); if (['urval', 'typ', 'form'].includes(falt)) nya();
    val.utskrift = ut; spara(); rita(); $('ut-val').querySelector(`[data-falt="${falt}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  };
  $('ut-nya').onclick = () => { nya(); rita(); }; $('ut-skriv').onclick = () => window.print();
  return { visa() { giltigt(); nya(); rita(); } };
})();
