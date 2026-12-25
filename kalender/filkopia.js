/* Håller en fil uppdaterad med planeringen, till exempel i en mapp som OneDrive synkar.

   Läraren väljer filen själv. Webbläsaren skriver direkt till den på datorn, och sidan skickar inget över nätet.
   Fungerar i Edge och Chrome på dator. I andra webbläsare är stod falskt och vanliga säkerhetskopior används.

   Varje ändring har en stämpel (andrad). synkad är stämpeln vi senast läste eller skrev. Har filen en annan stämpel
   har den ändrats någon annanstans, till exempel på en annan dator. Då skrivs den aldrig över utan att läraren väljer det. */
const Filkopia = (() => {
  const stod = !Demo.pa && 'showSaveFilePicker' in window && 'indexedDB' in window;
  const SYNK = 'pm-kalender-synk', TYPER = [{ description: 'Planering', accept: { 'application/json': ['.json'] } }];
  let fil = null, lage = 'ingen', h = null, ko = Promise.resolve();      // lage: ingen, vantar, igang, konflikt, fel

  /* Webbläsaren minns vilken fil det är i IndexedDB. Där ligger bara en hänvisning, inget innehåll. */
  const db = gor => new Promise((klar, fel) => {
    const o = indexedDB.open('pm-filer', 1); o.onupgradeneeded = () => o.result.createObjectStore('filer'); o.onerror = () => fel(o.error);
    o.onsuccess = () => { const t = o.result.transaction('filer', 'readwrite'), r = gor(t.objectStore('filer')); t.oncomplete = () => { o.result.close(); klar(r.result); }; t.onerror = () => fel(t.error); };
  });
  const synkad = () => localStorage.getItem(SYNK) || '', sattSynkad = v => localStorage.setItem(SYNK, v);
  const satt = nytt => { if (lage !== nytt) { lage = nytt; h.visa(); } };

  async function lasFil() { const text = await (await fil.getFile()).text(); return text.trim() ? { innehall: h.granska(text) } : null; }
  async function skriv() { const d = h.data(), w = await fil.createWritable(); await w.write(JSON.stringify(d, null, 2)); await w.close(); sattSynkad(d.andrad); }

  async function jamfor() {
    if (!fil || !['igang', 'fel'].includes(lage)) return;
    try {
      const f = await lasFil(), mitt = h.data();
      if (f && !f.innehall) return satt('fel');                            // en annan sorts fil, rör den inte
      const andra = f?.innehall.andrad || '';
      if (f && andra !== synkad() && andra !== mitt.andrad) {
        if (!mitt.exempel && mitt.andrad !== synkad()) return satt('konflikt');
        h.hamta(f.innehall); sattSynkad(andra);
      } else if (!f || andra !== mitt.andrad) await skriv(); else sattSynkad(andra);
      satt('igang');
    } catch { satt('fel'); }
  }
  const synka = () => ko = ko.then(jamfor);

  async function koppla(ny) { fil = ny; sattSynkad(''); await db(s => s.put(ny, 'kalender')); lage = 'igang'; await synka(); h.visa(); }
  const valj = async oppna => { try { await koppla(await oppna()); } catch (e) { if (e.name !== 'AbortError') satt('fel'); } };
  const val = {
    synka,
    skapa: () => valj(() => showSaveFilePicker({ suggestedName: 'grovplanering.json', types: TYPER })),
    oppna: () => valj(async () => { const [f] = await showOpenFilePicker({ types: TYPER }); if (await f.requestPermission({ mode: 'readwrite' }) !== 'granted') throw new DOMException('', 'AbortError'); return f; }),
    fortsatt: async () => { if (await fil.requestPermission({ mode: 'readwrite' }) === 'granted') { lage = 'igang'; await synka(); h.visa(); } },
    hamtaFilen: async () => { const f = await lasFil(); if (f?.innehall) { h.hamta(f.innehall); sattSynkad(f.innehall.andrad); satt('igang'); } },
    behallMin: async () => { await skriv(); satt('igang'); },
    sluta: async () => { fil = null; await db(s => s.delete('kalender')); localStorage.removeItem(SYNK); satt('ingen'); }
  };
  return {
    stod, synka, lage: () => lage, namn: () => fil?.name || '',
    gor: async namn => { try { await val[namn](); } catch { satt('fel'); } },
    async start(hjalp) {
      h = hjalp; if (!stod) return;
      try { fil = await db(s => s.get('kalender')) || null; } catch { return; }
      if (!fil) return;
      lage = await fil.queryPermission({ mode: 'readwrite' }) === 'granted' ? 'igang' : 'vantar'; h.visa(); synka();
      window.addEventListener('focus', synka);     // filen kan ha ändrats på en annan dator
    }
  };
})();
