/* Världarna: bakgrunden och pjäserna till Algebraloppet. Vet inget om reglerna.
   En ny värld är ett nytt block i VARLDAR och färger under [data-varld] i algebraloppet.css. */
const Varldar = (() => {
  /* Slump med fast startvärde, så att stjärnor och träd alltid står på samma ställe */
  const fast = f => () => (f = (f * 16807) % 2147483647) / 2147483647;
  const svg = inne => `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inne}</svg>`;
  const tona = (id, farger, extra = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${extra}>${farger.map(([o, f]) => `<stop offset="${o}" style="stop-color:${f}"/>`).join('')}</linearGradient>`;

  /* ---------- Fjället: skolans tre färger som gryning, eller natt i mörkt tema ---------- */
  const TOPPAR = [[120, 330, 190], [420, 230, 260], [760, 300, 220], [1090, 190, 290], [1370, 320, 200]];
  function fjallet(u) {
    const r = fast(7), g = n => `${n}-${u}`;
    const topp = ([x, y, b]) => `<path d="M${x - b} 640L${x - b * .45} ${y + 120}L${x} ${y}L${x + b * .4} ${y + 130}L${x + b} 640z" fill="url(#${g('berg')})"/><path d="M${x} ${y}L${x + b * .4} ${y + 130}L${x + b} 640L${x + b * .2} 640L${x + b * .12} ${y + 190}z" fill="var(--f-skugga)"/><path d="M${x} ${y}L${x - b * .26} ${y + 69}L${x - b * .13} ${y + 60}L${x - b * .03} ${y + 88}L${x + b * .08} ${y + 62}L${x + b * .19} ${y + 86}L${x + b * .24} ${y + 78}z" fill="var(--f-sno)"/>`;
    const as = (y, h, fro, f) => { const s = fast(fro); let d = `M0 800V${y}`; for (let x = 0; x <= 1440; x += 120) d += `S${x + 25} ${y - h * s()} ${x + 60} ${y - h * s() * .6}`; return `<path d="${d}V800z" fill="${f}"/>`; };
    const gran = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-86L22-44H12L30-14H-30L-12-44H-22z" fill="var(--f-gran)"/><path d="M0-86L22-44H12L30-14H0z" fill="var(--f-gran2)"/><path d="M-4-14h8V2h-8z" fill="var(--f-stam)"/></g>`;
    let skog = ''; for (let x = -10; x < 1450; x += 34 + 38 * r()) skog += gran(x, 770 + 34 * r(), .75 + .7 * r());
    const moln = (x, y, s) => `<path class="moln" transform="translate(${x} ${y}) scale(${s})" d="M0 0h150a26 26 0 0 0-8-51 38 38 0 0 0-68-17 31 31 0 0 0-49 19A25 25 0 0 0 0 0z" fill="var(--f-moln)"/>`;
    let stj = ''; for (let i = 0; i < 70; i++) stj += `<circle cx="${r() * 1440 | 0}" cy="${r() * 330 | 0}" r="${(1 + r() * 1.6).toFixed(1)}"/>`;
    return svg(`<defs>${tona(g('him'), [[0, 'var(--f-1)'], [.5, 'var(--f-2)'], [.85, 'var(--f-3)']])}${tona(g('berg'), [[0, 'var(--f-berg)'], [1, 'var(--f-berg2)']])}</defs>
      <path d="M0 0h1440v800H0z" fill="url(#${g('him')})"/><g fill="#fff" class="stjarnor">${stj}</g><circle cx="640" cy="330" r="150" fill="var(--f-sol)" opacity=".25"/><circle cx="640" cy="330" r="92" fill="var(--f-sol)"/>
      ${moln(150, 150, 1)}${moln(860, 120, .8)}${moln(1230, 210, 1.1)}${[0, 2, 4, 1, 3].map(i => topp(TOPPAR[i])).join('')}
      ${as(610, 90, 5, 'var(--f-as1)')}${as(690, 80, 11, 'var(--f-as2)')}${skog}`);
  }

  /* ---------- Rymden ---------- */
  function rymden(u) {
    const r = fast(23), g = n => `${n}-${u}`;
    let s = ''; for (let i = 0; i < 230; i++) { const st = r(); s += `<circle${st > .93 ? ' class="blink"' : ''} cx="${r() * 1440 | 0}" cy="${r() * 800 | 0}" r="${(.6 + st * 1.7).toFixed(1)}" opacity="${(.35 + r() * .6).toFixed(2)}"/>`; }
    const moln = (id, f) => `<radialGradient id="${g(id)}"><stop offset="0" stop-color="${f}" stop-opacity=".55"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient>`;
    const klot = (id, a, b) => `<radialGradient id="${g(id)}" cx=".32" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
    return svg(`<defs>${tona(g('him'), [[0, '#0B0B26'], [.6, '#1B1449'], [1, '#33195C']])}${moln('n1', '#EC6095')}${moln('n2', '#3E8FD8')}${moln('n3', '#7946D1')}${klot('k1', '#FFD98F', '#D0563F')}${klot('k2', '#9BEBE5', '#1C5C80')}${klot('k3', '#FFA9CB', '#7A2A78')}<clipPath id="${g('c')}"><circle cx="1290" cy="640" r="150"/></clipPath></defs>
      <path d="M0 0h1440v800H0z" fill="url(#${g('him')})"/><ellipse cx="260" cy="210" rx="480" ry="300" fill="url(#${g('n1')})"/><ellipse cx="980" cy="560" rx="560" ry="330" fill="url(#${g('n2')})"/><ellipse cx="760" cy="120" rx="520" ry="260" fill="url(#${g('n3')})"/>
      <g fill="#fff">${s}</g>
      <circle cx="1290" cy="640" r="150" fill="url(#${g('k1')})"/><g clip-path="url(#${g('c')})" fill="#7E2C3A" opacity=".3"><path d="M1120 590q170 50 340-10v26q-170 60-340 12zM1120 660q170 50 340-6v44q-170 50-340 4z"/></g>
      <g transform="translate(690 300) rotate(-18)"><path d="M-128 0a128 30 0 0 1 256 0" fill="none" stroke="#F8C7DC" stroke-width="11" opacity=".55"/><circle r="66" fill="url(#${g('k3')})"/><path d="M-128 0a128 30 0 0 0 256 0" fill="none" stroke="#F8C7DC" stroke-width="11"/></g>
      <circle cx="80" cy="690" r="100" fill="url(#${g('k2')})"/><g fill="#0E3F5C" opacity=".35"><ellipse cx="60" cy="640" rx="24" ry="14"/><ellipse cx="118" cy="700" rx="17" ry="12"/><ellipse cx="40" cy="712" rx="13" ry="9"/></g>`);
  }

  /* ---------- Brädspelet: ett spelbord i trä med en duk i djup teal ---------- */
  function bradet(u) {
    const r = fast(41), g = n => `${n}-${u}`;
    let tra = ''; for (let y = 0; y < 800; y += 100) { tra += `<path d="M0 ${y}h1440v98H0z" fill="${['#B9794A', '#C38451', '#AF7043', '#BE7F4D'][r() * 4 | 0]}"/>`; for (let i = 0; i < 5; i++) { const a = y + 8 + r() * 82 | 0; tra += `<path d="M0 ${a}q360 ${(r() * 16 - 8).toFixed(0)} 720 0t720 0" fill="none" stroke="#7A4524" stroke-opacity=".22" stroke-width="${(1 + r() * 2).toFixed(1)}"/>`; } }
    return svg(`<defs><radialGradient id="${g('l')}" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#FFE9C4" stop-opacity=".38"/><stop offset=".55" stop-color="#FFE9C4" stop-opacity="0"/><stop offset="1" stop-color="#2B1408" stop-opacity=".5"/></radialGradient></defs><path d="M0 0h1440v800H0z" fill="#6E4020"/>${tra}<path d="M0 0h1440v800H0z" fill="url(#${g('l')})"/>`);
  }

  /* ---------- Pjäserna. Fötterna står i (0, 0) och pjäsen är omkring 50 hög. Siffran skiljer dem åt utan färg. ---------- */
  const siffra = (i, y) => `<circle cy="${y}" r="8.5" fill="#fff" stroke="#100E28" stroke-width="1.5"/><text y="${y + 4.2}">${i + 1}</text>`;
  const fagel = i => `<g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M-4-14L-34-22L-13-32z" fill="var(--pm)"/><path d="M-13-32L-20-62L10-26z" fill="var(--pl)"/><path d="M-4-14L-13-32L22-26z" fill="var(--p)"/><path d="M10-26L-2-58L22-26z" fill="var(--pm)"/><path d="M14-26L27-47L22-26z" fill="var(--p)"/><path d="M27-47L38-41L25-38z" fill="var(--pl)"/><path d="M-1-14v12M6-16V-2" stroke-width="2.4"/></g>${siffra(i, -23)}`;
  const raket = i => `<path class="laga" d="M-7-9Q0 14 7-9z" fill="#FDD785" stroke="#F4A261" stroke-width="2"/><g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M-12-24L-23-6L-9-10zM12-24L23-6L9-10z" fill="var(--pm)"/><path d="M0-64C15-50 16-28 9-9H-9C-16-28-15-50 0-64z" fill="var(--p)"/><path d="M0-64C8-57 12-49 13-42H-13C-12-49-8-57 0-64z" fill="var(--pl)"/></g>${siffra(i, -28)}`;
  const kagla = i => `<g stroke="#100E28" stroke-width="1.6"><ellipse cy="-4" rx="20" ry="8" fill="var(--pm)"/><path d="M-20-5C-15-17-8-22-7-36H7C8-22 15-17 20-5C14 2-14 2-20-5z" fill="var(--p)"/><ellipse cy="-36" rx="11" ry="4" fill="var(--pl)"/><circle cy="-47" r="12.5" fill="var(--p)"/></g><ellipse cx="-4" cy="-52" rx="4" ry="2.6" fill="#fff" opacity=".7" transform="rotate(-30 -4 -52)"/>${siffra(i, -15)}`;

  const VARLDAR = [
    { id: 'fjallet', namn: 'Fjället', kuliss: fjallet, pjas: fagel },
    { id: 'rymden', namn: 'Rymden', kuliss: rymden, pjas: raket },
    { id: 'bradet', namn: 'Brädspelet', kuliss: bradet, pjas: kagla },
    { id: 'aventyret', namn: 'Äventyret', pixel: true, kuliss: u => u === 'k' ? '<canvas width="480" height="270" data-mala="skog"></canvas>' : '<canvas width="76" height="60" data-mala="vykort"></canvas>', pjas: Pixel.figur }
  ];
  return { VARLDAR, hamta: id => VARLDAR.find(v => v.id === id) || VARLDAR[0] };
})();
