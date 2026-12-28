/* Demoläge: låt kollegor prova utan att något sparas.

   Startas med en länk som slutar på ?demo och gäller bara i den fliken.
   Allt i demoläget ligger i sessionStorage, ett eget minne som töms när fliken stängs.
   Det som är sparat på riktigt ligger i localStorage och läses aldrig i demoläget. */
const Demo = (() => {
  const ROT = document.currentScript.src.replace(/gemensamt\/demo\.js.*/, '');   // mappen med alla verktyg
  const FLAGGA = 'pm-demo', minne = sessionStorage;
  if (new URLSearchParams(location.search).has('demo')) minne.setItem(FLAGGA, '1');
  const pa = minne.getItem(FLAGGA) === '1';

  function avsluta() {
    Object.keys(minne).filter(n => n.startsWith('pm-')).forEach(n => minne.removeItem(n));
    location.href = location.pathname;         // samma sida, utan ?demo
  }
  if (pa) document.addEventListener('DOMContentLoaded', () => {
    const rad = document.createElement('div'); rad.className = 'demorad';
    rad.innerHTML = '<p><b>Demoläge.</b> Prova fritt. Allt försvinner när fliken stängs.</p><button class="pt-knapp pt-knapp--sekundar" type="button">Avsluta demo</button>';
    rad.querySelector('button').onclick = avsluta;
    document.querySelector('.pt-banner, .topp').after(rad);        // verktyg för tavlan har .topp i stället för banner
    // Länkarna mellan verktygen behåller ?demo, så att demot fungerar även om en länk öppnas i en ny flik
    document.querySelectorAll('a[href]').forEach(a => { const u = new URL(a.href); if (u.origin === location.origin && u.pathname.startsWith(new URL(ROT).pathname)) { u.search = '?demo'; a.href = u.href; } });
  });
  return { pa, minne: pa ? minne : localStorage };
})();
