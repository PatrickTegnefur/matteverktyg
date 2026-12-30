/* Spelhallen: alla spel på en tv-skärm. Nytt spel: en rad i en kanal och en bild i bilder.js. */
(() => {
  const { $, K, ruta } = PX;
  /* bild = funktionen i bilder.js. vilka = hur man kan spela, papper = går att skriva ut */
  /* Varje kanal ryms på en skärm: högst tolv spel */
  const KANALER = [
    { namn: 'Tal och bråk', spel: [
      { namn: 'Närmast 1000', bild: 'narmast', lank: '../narmast/', ova: 'Positionssystemet', text: 'Placera siffrorna så att summan hamnar nära 1 000.', vilka: ['Hela klassen', 'Två spelare'] },
      { namn: 'Fyra i rad', bild: 'fyra', lank: '../fyra/', ova: 'Multiplikation', text: 'Hitta två tal som ger rätt produkt och få fyra i rad.', vilka: ['Två spelare', 'Mot datorn', 'Papper'] },
      { namn: 'Pricka talet', bild: 'pricka', lank: '../pricka/', ova: 'Tallinjen', text: 'Var på tallinjen ligger skatten? Slå ditt rekord.', vilka: ['En spelare'] },
      { namn: 'Dragkampen', bild: 'drag', lank: '../drag/', ova: 'Negativa tal', text: 'Räkna med negativa tal och dra repet till din sida.', vilka: ['Två spelare', 'Mot datorn'] },
      { namn: 'Rekordjakten', bild: 'rekord', lank: '../rekord/', ova: 'Huvudräkning', text: 'Tjugo uppgifter i huvudet. Spring ikapp med ditt eget rekord!', vilka: ['En spelare'] },
      { namn: 'Tjugofyra', bild: 'tjugofyra', lank: '../tjugofyra/', ova: 'De fyra räknesätten', text: 'Blanda fyra tal så att det blir exakt 24.', vilka: ['Hela klassen', 'Två spelare', 'En spelare'] },
      { namn: 'Högst vinner', bild: 'hogst', lank: '../hogst/', ova: 'Bråk och potenser', text: 'Dra kort och bygg det största talet, eller förstör för den andra.', vilka: ['Två spelare', 'Mot datorn'] },
      { namn: 'Sista stenen', bild: 'stenen', lank: '../stenen/', ova: 'Strategi och mönster', text: 'Turas om att ta stenar. Finns det ett knep som alltid vinner?', vilka: ['Två spelare', 'Mot datorn'] },
      { namn: 'Bygg muren', bild: 'mur', lank: '../mur/', ova: 'Bråk och procent', text: 'Lägg stenar så att varje rad blir exakt en hel.', vilka: ['Två spelare', 'Mot datorn'] },
      { namn: 'Prisjakten', bild: 'pris', lank: '../pris/', ova: 'Överslag och procent', text: 'Titta snabbt, gör ett överslag och gissa närmast.', vilka: ['Hela klassen', 'Två spelare', 'Mot datorn'] },
      { namn: 'Matvagnen', bild: 'mat', lank: '../mat/', ova: 'Recept och vinst', text: 'Laga lagom mycket mat, räkna rätt och tjäna mest.', vilka: ['Två spelare', 'Mot datorn', 'En spelare'] }
    ] },
    { namn: 'Algebra, geometri, chans', spel: [
      { namn: 'Algebraloppet', bild: 'loppet', lank: '../algebraloppet/', ova: 'Uttryck', text: 'Räkna ut uttrycken och kom först i mål.', vilka: ['Två spelare', 'Papper'] },
      { namn: 'Linjeförsvaret', bild: 'linjen', lank: '../linjen/', ova: 'Räta linjens ekvation', text: 'Välj k och m så att strålen träffar monstren.', vilka: ['Hela klassen', 'Två spelare', 'En spelare'] },
      { namn: 'Tågledaren', bild: 'tag', lank: '../tag/', ova: 'Sträcka, tid och fart', text: 'Få tågen att mötas där det finns dubbla spår.', vilka: ['Hela klassen', 'Två spelare', 'En spelare'] },
      { namn: 'Sänka skepp', bild: 'skepp', lank: '../skepp/', ova: 'Koordinater', text: 'Hitta den andras flotta med koordinater.', vilka: ['Två datorer', 'Mot datorn', 'Papper'] },
      { namn: 'Erövra ön', bild: 'on', lank: '../on/', ova: 'Area och omkrets', text: 'Rita rektanglar och ta mest mark på ön.', vilka: ['Två spelare', 'Mot datorn', 'Papper'] },
      { namn: 'Minigolfen', bild: 'golf', lank: '../golf/', ova: 'Vinklar', text: 'Räkna ut vinkeln så att bollen studsar i hål.', vilka: ['Hela klassen', 'Två spelare', 'En spelare'] },
      { namn: 'Greedy Pig', bild: 'gris', lank: '../gris/', ova: 'Sannolikhet', text: 'Samla poäng så länge du vågar. En etta, och allt är borta!', vilka: ['Hela klassen', 'Två spelare', 'Mot datorn'] },
      { namn: 'Basketduellen', bild: 'basket', lank: '../basket/', ova: 'Procent och ekvationer', text: 'Räkna, skjut och var domare när andra har räknat.', vilka: ['Hela klassen', 'Två spelare', 'Mot datorn'] }
    ] }
  ];
  const SPEL = KANALER.flatMap((k, n) => k.spel.map(s => ({ ...s, kanal: n }))), MINNE = 'pm-spelhallen';
  let vald = 0, t = 0, laser = false, kanal = 0; try { kanal = localStorage.getItem(MINNE) === '1' ? 1 : 0; } catch (e) { /* spärrad lagring */ }
  PX.titel($('titel'), 'SPEL HALLEN'.replace(' ', '')); (() => { const k = $('titel'), c = k.getContext('2d'); [...'SPELHALLEN'].forEach((b, i) => { if (i > 3) PX.text(c, b, 1 + i * 6, 3, '#FDD04E'); }); })();
  $('spelen').innerHTML = SPEL.map((s, i) => `<a href="${s.lank}" data-i="${i}"><canvas width="72" height="54" aria-hidden="true"></canvas><b>${s.namn}</b><span>${s.ova}</span></a>`).join('');
  (() => { const c = $('slump').firstChild.getContext('2d'); ruta(c, K, 0, 0, 13, 13); ruta(c, '#FDD04E', 1, 1, 11, 11); ruta(c, '#C98A1E', 1, 10, 11, 2); PX.text(c, '?', 4, 2, K); })();
  const rutor = [...$('spelen').children], rita = (i, n) => Bilder[SPEL[i].bild](rutor[i].firstChild.getContext('2d'), n); SPEL.forEach((s, i) => rita(i, 0));

  /* ---------- Kanalerna ---------- */
  $('kanaler').innerHTML = KANALER.map((k, i) => `<button type="button" data-k="${i}"><b>${i + 1}</b>${k.namn}</button>`).join('');
  const forsta = k => SPEL.findIndex(s => s.kanal === k);
  function byt(k, i = forsta(k)) { if (laser) return; const nytt = k !== kanal; kanal = k; try { localStorage.setItem(MINNE, k); } catch (e) { /* spärrad lagring */ } visaKanal(); valj(i); if (nytt && !PX.lugnt.matches) brus(); }
  function visaKanal() { rutor.forEach((r, i) => { r.hidden = SPEL[i].kanal !== kanal; }); [...$('kanaler').children].forEach((b, i) => b.setAttribute('aria-pressed', i === kanal)); }
  $('kanaler').onclick = e => { const b = e.target.closest('button'); if (b && Number(b.dataset.k) !== kanal) byt(Number(b.dataset.k)); };
  function brus() { const v = $('brus'), c = v.getContext('2d'); v.hidden = false; let n = 6; const ruta1 = () => { if (!n--) { v.hidden = true; return; } for (let y = 0; y < v.height; y++) for (let x = 0; x < v.width; x++) { c.fillStyle = ['#0A0628', '#5A5376', '#CFCBDD', '#fff'][Math.random() * 4 | 0]; c.fillRect(x, y, 1, 1); } setTimeout(ruta1, 45); }; ruta1(); }

  function valj(i) {
    if (laser) return; if (SPEL[i].kanal !== kanal) return byt(SPEL[i].kanal, i); if (i !== vald) rita(vald, 0); vald = i; t = 0; rutor.forEach((r, j) => r.classList.toggle('vald', j === i)); const s = SPEL[i];
    $('info').innerHTML = `<p><b>${s.namn}</b> ${s.text}</p><p class="marken">${s.vilka.map(v => `<span>${v}</span>`).join('')}</p>`;
  }
  $('spelen').onpointerover = e => { const r = e.target.closest('a'); if (r && e.pointerType === 'mouse' && Number(r.dataset.i) !== vald) valj(Number(r.dataset.i)); };
  $('spelen').addEventListener('focusin', e => { const r = e.target.closest('a'); if (r) valj(Number(r.dataset.i)); });
  /* Bara det markerade spelet rör sig */
  setInterval(() => { if (!document.hidden && !PX.lugnt.matches) rita(vald, ++t); }, 130);

  /* Bilden slocknar som på en gammal tv innan spelet öppnas */
  function oppna(i) { if (laser) return; if (PX.lugnt.matches) { rutor[i].dataset.gar = 1; rutor[i].click(); return; } valj(i); laser = true; $('skarm').classList.add('slocknar'); setTimeout(() => { location.href = rutor[i].href; }, 330); }
  $('spelen').onclick = e => {
    const r = e.target.closest('a'); if (!r || r.dataset.gar || e.ctrlKey || e.metaKey || e.shiftKey) { if (r) delete r.dataset.gar; return; } const i = Number(r.dataset.i);
    if (r.target) return; e.preventDefault(); oppna(i);
  };
  /* Överraska mig: markeringen hoppar runt och stannar på ett spel */
  $('slump').onclick = () => {
    if (laser) return; const mal = Math.floor(Math.random() * SPEL.length); if (PX.lugnt.matches) { valj(mal); rutor[mal].focus(); return; } let n = 14; const hopp = () => { if (n--) { valj(forsta(kanal) + Math.floor(Math.random() * KANALER[kanal].spel.length)); setTimeout(hopp, 60 + (14 - n) * 14); } else { valj(mal); rutor[mal].focus({ preventScroll: true }); } }; hopp();
  };
  addEventListener('pageshow', () => { laser = false; $('skarm').classList.remove('slocknar'); });
  const kol = () => getComputedStyle($('spelen')).gridTemplateColumns.split(' ').length;
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('.pt-banner, #slump')) return; const k = kol(), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -k, ArrowDown: k }[e.key];
    if (e.key === '1' || e.key === '2') byt(Number(e.key) - 1);
    else if (d) { const n = vald + d; if (SPEL[n] && (Math.abs(d) === 1 || SPEL[n].kanal === kanal)) { valj(n); rutor[n].focus(); } e.preventDefault(); } else if (e.key === 'Enter' && !e.target.closest('a, button')) { rutor[vald].click(); }
  });

  function himmel() {
    const v = $('himmel'), m = v.parentElement, b = v.width = Math.ceil(m.clientWidth / 4), h = v.height = Math.ceil(m.clientHeight / 4), c = v.getContext('2d'), r = PX.fast(12);
    ['#1B1650', '#231C63', '#2D2275', '#3A2A86', '#4A3396'].forEach((f, i) => ruta(c, f, 0, h * i / 5 | 0, b, h)); for (let i = 0; i < b * h / 190; i++) { const x = r() * b | 0, y = r() * h * .8 | 0; ruta(c, r() < .3 ? '#fff' : '#8E80D8', x, y, 1, 1); }
    for (let x = 0; x < b; x += 1) { const y = h - 9 - Math.round(4 * Math.sin(x / 17) + 3 * Math.sin(x / 7 + 2)); ruta(c, '#241A5C', x, y, 1, h); }
  }
  addEventListener('resize', himmel); himmel(); byt(kanal);
})();
