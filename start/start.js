/* Ritar startsidan av listan i verktyg.js. Demoläget sköts av gemensamt/demo.js. */
(() => {
  const $ = id => document.getElementById(id);

  const rad = v => `<article class="rad">
      <svg class="ikon" viewBox="0 0 48 48" aria-hidden="true">${IKONER[v.ikon]}</svg>
      <h3><a href="${v.lank}">${v.namn}</a></h3><p>${v.kort}</p>
      <svg class="pil" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </article>`;

  $('sida').innerHTML = '<div class="kompakt">' + GRUPPER.map((g, i) => `
    <section class="grupp pt-kort" style="--i: ${i}; --yta: var(--${g.farg}-yta)" aria-labelledby="g-${g.id}">
      <h2 id="g-${g.id}">${g.namn}</h2>
      <div class="verktyg">${g.verktyg.map(rad).join('')}</div>
    </section>`).join('') + '</div>';
  $('demo').hidden = Demo.pa;

  // Korten glider in när sidan öppnas
  $('sida').classList.add('forsta'); setTimeout(() => $('sida').classList.remove('forsta'), 1500);

  // demo.js lägger sin rad under bannern. Här flyttas den ned till korten, så att toppdelen hänger ihop med bannern.
  document.addEventListener('DOMContentLoaded', () => { const d = document.querySelector('.demorad'); if (d) $('sida').before(d); });

  // Bannern får skugga när man har skrollat
  const banner = document.querySelector('.pt-banner'), skugga = () => banner.classList.toggle('skrollad', scrollY > 2);
  addEventListener('scroll', skugga, { passive: true }); skugga();
})();
