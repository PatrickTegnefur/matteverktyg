/* Visar matematik på sidan: uppställda bråk, exponenter och tomma rutor. Skrivsättet förklaras överst i uppgifter/motor.js. */
const Matte = (() => {
  const rent = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Bråk blir uppställda. I ett dubbelt bråk, ⟬⟦3|4⟧‖⟦2|5⟧⟭, är täljaren eller nämnaren själv ett bråk. */
  const brak = t => t.replace(/⟬([^‖⟭]*)‖([^⟭]*)⟭|⟦([^|⟧]*)\|([^⟧]*)⟧/g, (_, a, b, c, d) => `<span class="pt-brak"><span>${c ?? brak(a)}</span><span>${d ?? brak(b)}</span></span>`);
  /* Fasta mellanslag i till exempel y = 3 och (0; 5), så att raden inte bryts mitt i. */
  const html = t => brak(rent(t).replace(/(^|\s)([a-zC]) = (?=−?\d+(\s|$|[.,]))/g, '$1$2\u00a0=\u00a0').replace(/(\(−?\d+); (?=−?\d+\))/g, '$1;\u00a0').replace(/⟪([^⟫]*)⟫/g, '<sup>$1</sup>')).replace(/▢/g, '<span class="tomruta"></span>').replace(/\n/g, '<br>');
  /* Lösningen med svaret i fetstil sist, utan att svaret skrivs två gånger */
  function medLosning(u) {
    const svar = `<b${u.s.length > 20 ? ' class="lang"' : ''}>${html(u.s)}</b>`; if (!u.l) return svar;
    if (u.l === u.s) return svar;
    if (u.l.endsWith('\n' + u.s) || u.l.endsWith(' = ' + u.s) || u.l.endsWith(' ≈ ' + u.s)) return html(u.l.slice(0, -u.s.length)) + svar;
    /* Räkningen slutar med samma tal men utan enhet: då räcker det att skriva svaret en gång */
    const tal = u.s.replace(/ [a-zåäö]+[²³]?$/, ''), rad = u.l.split('\n').at(-1);
    if (tal !== u.s && !/^[a-z] = /.test(rad) && / [=≈] /.test(rad) && (rad.endsWith(' = ' + tal) || rad.endsWith(' ≈ ' + tal))) return html(u.l.slice(0, -tal.length)) + svar;
    return html(u.l) + '<br>' + svar;
  }
  return { rent, html, medLosning };
})();
