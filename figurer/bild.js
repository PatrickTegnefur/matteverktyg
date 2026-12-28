/* Gör en png av en svg. Elementen ritas ett i taget på en canvas, så att texten får rätt typsnitt.
   Klarar det som figurerna använder: g, path, line, rect, circle, ellipse, polygon, polyline, text, clip-path och mask. */
const Bild = (() => {
  let rot = null;   /* svg-elementet som masker och klipp letas upp i */
  function mala(c, el, svart) {
    const a = k => el.getAttribute(k), n = k => +a(k) || 0; if (['clipPath', 'defs', 'mask'].includes(el.tagName)) return;
    const mask = /#([\w-]+)/.exec(a('mask') || '');
    if (mask) {   /* ritas på ett eget ark. Där masken är svart suddas det */
      const ark = lager(c), m = lager(c), kopia = el.cloneNode(true); kopia.removeAttribute('mask'); mala(ark, kopia);
      [...rot.querySelector('#' + mask[1]).children].forEach(b => mala(m, b));
      const d = m.getImageData(0, 0, m.canvas.width, m.canvas.height); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i] * d.data[i + 3] / 255; m.putImageData(d, 0, 0);
      ark.setTransform(1, 0, 0, 1, 0, 0); ark.globalCompositeOperation = 'destination-in'; ark.drawImage(m.canvas, 0, 0);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ark.canvas, 0, 0); c.restore(); return;
    }
    c.save();
    const alfa = c.globalAlpha * (a('opacity') ?? 1); c.globalAlpha = alfa;
    const flytt = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(a('transform') || ''); if (flytt) c.translate(+flytt[1], +flytt[2]); const skala = /scale\(([-\d.]+)\)/.exec(a('transform') || ''); if (skala) c.scale(+skala[1], +skala[1]);
    const klipp = /#([\w-]+)/.exec(a('clip-path') || ''); if (klipp) { const r = rot.querySelector('#' + klipp[1]).firstElementChild; c.beginPath(); c.rect(...['x', 'y', 'width', 'height'].map(k => +r.getAttribute(k))); c.clip(); }
    if (el.tagName === 'g') [...el.children].forEach(b => mala(c, b));
    else if (el.tagName === 'text') {
      c.font = `300 ${n('font-size')}px Lexend, system-ui, sans-serif`; c.textBaseline = 'middle'; c.textAlign = { middle: 'center', end: 'right' }[a('text-anchor')] || 'left';
      const y = n('y') + n('font-size') * .04;
      if (a('paint-order')) { c.strokeStyle = '#fff'; c.lineWidth = n('stroke-width'); c.lineJoin = 'round'; c.strokeText(el.textContent, n('x'), y); }
      c.fillStyle = a('fill'); c.fillText(el.textContent, n('x'), y);
    } else {
      let p = new Path2D();
      if (el.tagName === 'path') p = new Path2D(a('d'));
      else if (el.tagName === 'line') { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); }
      else if (el.tagName === 'rect') p.rect(n('x'), n('y'), n('width'), n('height'));
      else if (el.tagName === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, 7);
      else if (el.tagName === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 7);
      else { a('points').trim().split(/\s+/).forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q.split(',').map(Number))); if (el.tagName === 'polygon') p.closePath(); }
      if (a('fill') !== 'none' && el.tagName !== 'line') { c.fillStyle = a('fill') || '#000'; c.globalAlpha = alfa * (a('fill-opacity') ?? 1); c.fill(p); c.globalAlpha = alfa; }
      if (a('stroke') && a('stroke') !== 'none') { c.strokeStyle = a('stroke'); c.lineWidth = +(a('stroke-width') ?? 1); c.lineJoin = a('stroke-linejoin') || 'miter'; c.lineCap = a('stroke-linecap') || 'butt'; c.setLineDash((a('stroke-dasharray') || '').split(/[ ,]+/).filter(Boolean).map(Number)); c.stroke(p); }
    }
    c.restore();
  }
  /* Ett tomt ark lika stort som bilden, med samma skala */
  function lager(c) { const d = document.createElement('canvas'); d.width = c.canvas.width; d.height = c.canvas.height; const l = d.getContext('2d'); l.setTransform(c.getTransform()); return l; }
  /* svg = elementet, ruta = [x, y, bredd, höjd] som ska synas, k = hur många pixlar en enhet blir */
  async function png(svg, [x, y, b, h], k, bakgrund) {
    await document.fonts.load('300 20px Lexend').catch(() => {});
    rot = svg;
    const d = document.createElement('canvas'); d.width = Math.ceil(b * k); d.height = Math.ceil(h * k); const c = d.getContext('2d');
    if (bakgrund) { c.fillStyle = bakgrund; c.fillRect(0, 0, d.width, d.height); }
    c.scale(k, k); c.translate(-x, -y); [...svg.children].forEach(e => mala(c, e));
    return new Promise((ja, nej) => d.toBlob(z => z ? ja(z) : nej(new Error('Bilden gick inte att göra')), 'image/png'));
  }
  return { png };
})();
