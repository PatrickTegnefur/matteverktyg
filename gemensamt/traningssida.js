/* Menyn, dialogerna och helskärmen på träningssidorna. Knappen #nollstall i #info tömmer minnet efter ett extra tryck. */
function Traningssida(minne, efterTomning) {
  const $ = id => document.getElementById(id), text = $('nollstall').textContent; let saker = false;
  document.querySelectorAll('[data-hur]').forEach(k => k.onclick = () => { k.closest('details').open = false; $('info').showModal(); $('info').scrollTop = 0; });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('nollstall').onclick = () => { if (!saker) { saker = true; $('nollstall').textContent = 'Tryck igen för att tömma'; return; } minne.tom(); $('info').close(); location.hash = ''; efterTomning(); };
  $('info').onclose = () => { saker = false; $('nollstall').textContent = text; };
  document.querySelectorAll('[data-helskarm]').forEach(k => { k.hidden = !document.fullscreenEnabled; k.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }; });
  document.querySelectorAll('[data-avsluta]').forEach(k => k.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); });
  document.addEventListener('click', e => document.querySelectorAll('.meny[open]').forEach(m => { if (!m.contains(e.target)) m.open = false; }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.meny').forEach(m => { m.open = false; }); });
  addEventListener('scroll', () => document.querySelector('.pt-banner').classList.toggle('skrollad', scrollY > 8), { passive: true });
}
