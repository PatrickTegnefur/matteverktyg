/* Panelen och uppgiften står intill varandra, samlade i mitten av skärmen.
   Därför får ytan för uppgiften bara den bredd som uppgiften behöver (--plan i fokus.css).
   ledig: hur bred uppgiften får bli. Räknas utan ytans egen bredd, så att måtten inte jagar varandra. */
const Plan = {
  ledig(yta) {
    const f = yta.closest('.fokus'), s = getComputedStyle(f), inne = f.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    return matchMedia('(min-aspect-ratio: 5/4)').matches ? inne - f.querySelector('.platta').offsetWidth - parseFloat(s.columnGap) : inne;
  },
  satt(yta, bredd) { yta.closest('.fokus').style.setProperty('--plan', Math.ceil(bredd) + 'px'); }
};
