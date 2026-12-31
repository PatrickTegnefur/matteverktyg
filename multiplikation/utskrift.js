/* Utskrift i A4: uppgifter på rad eller en ruta att fylla i. Utseendet på arken kommer från ../uppstallningar/utskrift.css. */
const Utskrift = (() => {
  const $ = id => document.getElementById(id), { val, spara } = Minne;
  const ut = { typ: 'uppgifter', antal: 40, form: 'g', urval: ['alla'], facit: 'sida', ruta: 'tom', storlek: 10, ...val.utskrift };
  let fro = [];      // slumpen sparas, så att samma tal är kvar när man ändrar facit
  const mina = () => { const f = Minne.fakta(ut.form); return Tal.ALLA.filter(p => [1, 2].includes(f[p]?.n)); };
  function pool() {
    if (ut.urval[0] === 'mina' && mina().length) return mina();
    const t = ut.urval.map(Number).filter(Boolean);
    return t.length ? Tal.ALLA.filter(p => Tal.delar(p).some(x => t.includes(x))) : ut.urval[0] === 'klurigt' ? Tal.ALLA.filter(p => Tal.delar(p).every(x => x >= 6 && x <= 9)) : Tal.ALLA;
  }
  function nya() {
    const p = pool(); fro = [];
    while (fro.length < 60) { const l = Tal.blanda(p); if (l.length > 1 && l[0] === fro.at(-1)?.p) l.push(l.shift()); fro.push(...l.map(x => { const [a, b] = Tal.blanda(Tal.delar(x)); return { p: x, a, b, t: Math.random() }; })); }
  }
  const LINJE = '<i class="svarsrad"></i>';
  function text(q, facit) {
    const baklanges = ut.form === 'd' || ut.form === 'b' && q.t < .5, div = Math.floor(q.t * 1000) % 2, r = facit ? `<b>${baklanges ? q.b : q.a * q.b}</b>` : LINJE;
    return !baklanges ? `${q.a} · ${q.b} = ${r}` : div ? `${Bild.brak(q.a * q.b, q.a)} = ${r}` : `${q.a} · ${r} = ${q.a * q.b}`;
  }
  const rad = (q, nr, f) => `<div><small>${nr}</small><span>${text(q, f)}</span></div>`;
  function ark(rubrik, namn, inne) { return `<section class="ark"><header><h2>${rubrik}</h2>${namn ? '<p>Namn<span></span></p>' : ''}</header><div class="ark__in">${inne}</div><footer><img src="https://patricktegnefur.github.io/brand/logos/pt-logo.svg" width="32" height="32" alt="Patrick Tegnefur"></footer></section>`; }
  function uppgifter() {
    const l = fro.slice(0, ut.antal), titel = 'Multiplikationstabellen', nat = (d, fran, f, k) => `<div class="trana-nat" style="--k:${k};--r:${Math.ceil(d.length / k)}">${d.map((q, i) => rad(q, fran + i + 1, f)).join('')}</div>`;
    if (ut.facit !== 'vik') return ark(titel, true, nat(l, 0, false, 4)) + (ut.facit === 'sida' ? ark('Facit', false, nat(l, 0, true, 4)) : '');
    let h = ''; for (let i = 0; i < l.length; i += 40) { const d = l.slice(i, i + 40); h += ark(titel, true, `<p class="trana-vik-text">Vik längs den streckade linjen. Vik ut och kontrollera när du är klar.</p><div class="trana-vik">${nat(d, i, false, 2)}${nat(d, i, true, 2)}</div>`); }
    return h;
  }
  function rutan() {
    const N = ut.storlek, visas = new Set(ut.ruta === 'delvis' ? fro.flatMap(q => [`${q.a}-${q.b}`]).slice(0, Math.round(N * N * .2)) : []);
    const t = f => { let h = '<span class="th">·</span>'; for (let c = 1; c <= N; c++) h += `<span class="th">${c}</span>`; for (let r = 1; r <= N; r++) { h += `<span class="th">${r}</span>`; for (let c = 1; c <= N; c++) h += `<span class="${ut.ruta === 'halva' && r > c ? 'ar-skugga' : ''}">${f || visas.has(`${r}-${c}`) ? r * c : ''}</span>`; } return `<div class="mult-ruta" style="--n:${N + 1}">${h}</div>${ut.ruta === 'halva' && !f ? '<p class="trana-vik-text">Fyll i den vita halvan. Den grå är en spegelbild.</p>' : ''}`; };
    return ark('Multiplikationsrutan', true, t(false)) + (ut.facit !== 'ingen' ? ark('Facit', false, t(true)) : '');
  }
  function knappar() {
    const g = (rubrik, falt, alt) => `<h3>${rubrik}</h3><div class="pt-pillar" role="group" aria-label="${rubrik}">${alt.map(([v, n]) => `<button class="pt-pill" type="button" data-falt="${falt}" data-v="${v}" aria-pressed="${falt === 'urval' ? ut.urval.includes(String(v)) : String(ut[falt]) === String(v)}">${n}</button>`).join('')}</div>`;
    $('ut-val').innerHTML = g('Vad ska skrivas ut?', 'typ', [['uppgifter', 'Uppgifter'], ['ruta', 'Rutan']]) + (ut.typ === 'uppgifter'
      ? g('Vilka tal?', 'urval', [['alla', 'Alla'], ['klurigt', '6 till 9'], ...(mina().length ? [['mina', 'Mina att öva']] : []), ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(t => [t, Tal.ANS[t]])]) + g('Sorts uppgifter', 'form', [['g', 'Gånger'], ['d', 'Baklänges'], ['b', 'Blandat']]) + g('Antal', 'antal', [[20, 20], [40, 40], [60, 60]]) + g('Facit', 'facit', [['sida', 'Egen sida'], ['vik', 'Vik och kontrollera'], ['ingen', 'Inget']])
      : g('Hur ska rutan se ut?', 'ruta', [['tom', 'Tom'], ['delvis', 'Några svar ifyllda'], ['halva', 'Bara halva']]) + g('Storlek', 'storlek', [[10, 'Till 10'], [12, 'Till 12'], [15, 'Till 15']]) + g('Facit', 'facit', [['sida', 'Egen sida'], ['ingen', 'Inget']]));
    $('ut-nya').hidden = ut.typ === 'ruta' && ut.ruta !== 'delvis';
  }
  function rita() {
    knappar(); $('arken').innerHTML = ut.typ === 'ruta' ? rutan() : uppgifter(); skala();
    const n = $('arken').children.length; $('ut-sidor').textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}.`;
  }
  function skala() { const b = $('arken').clientWidth; if (b) $('arken').style.setProperty('--skala', Math.min(1, b / (210 * 96 / 25.4))); }
  addEventListener('resize', skala);
  $('ut-val').onclick = e => {
    const k = e.target.closest('[data-falt]'); if (!k) return; const { falt, v } = k.dataset;
    if (falt === 'urval') { if (+v) { const t = ut.urval.filter(Number); ut.urval = t.includes(v) ? t.filter(x => x !== v) : [...t, v]; if (!ut.urval.length) ut.urval = ['alla']; } else ut.urval = [v]; nya(); }
    else { ut[falt] = /^\d+$/.test(v) ? +v : v; if (falt === 'typ' && ut.typ === 'ruta' && ut.facit === 'vik') ut.facit = 'sida'; if (falt === 'form' && ut.urval[0] === 'mina') { if (!mina().length) ut.urval = ['alla']; nya(); } }
    val.utskrift = ut; spara(); rita(); $('ut-val').querySelector(`[data-falt="${falt}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  };
  $('ut-nya').onclick = () => { nya(); rita(); }; $('ut-skriv').onclick = () => window.print();
  return { visa() { if (ut.urval[0] === 'mina' && !mina().length) ut.urval = ['alla']; nya(); rita(); } };
})();
