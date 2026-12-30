/* Världarna: bakgrunden och pjäserna till Algebraloppet. Vet inget om reglerna.
   En ny värld är ett nytt block i VARLDAR och färger under [data-varld] i algebraloppet.css.
   En figur är { namn, rita }. rita(i) ger bilden i spelarens färg, i = 0 eller 1. */
const Varldar = (() => {
  /* Slump med fast startvärde, så att träets ådring alltid ser likadan ut */
  const fast = f => () => (f = (f * 16807) % 2147483647) / 2147483647;
  const svg = inne => `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inne}</svg>`;
  /* ---------- Brädspelet: ett spelbord i trä med en duk i djup teal ---------- */
  function bradet(u) {
    const r = fast(41), g = n => `${n}-${u}`;
    let tra = ''; for (let y = 0; y < 800; y += 100) { tra += `<path d="M0 ${y}h1440v98H0z" fill="${['#B9794A', '#C38451', '#AF7043', '#BE7F4D'][r() * 4 | 0]}"/>`; for (let i = 0; i < 5; i++) { const a = y + 8 + r() * 82 | 0; tra += `<path d="M0 ${a}q360 ${(r() * 16 - 8).toFixed(0)} 720 0t720 0" fill="none" stroke="#7A4524" stroke-opacity=".22" stroke-width="${(1 + r() * 2).toFixed(1)}"/>`; } }
    return svg(`<defs><radialGradient id="${g('l')}" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#FFE9C4" stop-opacity=".38"/><stop offset=".55" stop-color="#FFE9C4" stop-opacity="0"/><stop offset="1" stop-color="#2B1408" stop-opacity=".5"/></radialGradient></defs><path d="M0 0h1440v800H0z" fill="#6E4020"/>${tra}<path d="M0 0h1440v800H0z" fill="url(#${g('l')})"/>`);
  }

  /* ---------- Pjäserna. Fötterna står i (0, 0) och pjäsen är omkring 50 hög. Siffran skiljer dem åt utan färg. ---------- */
  const siffra = (i, y) => `<circle cy="${y}" r="8.5" fill="#fff" stroke="#100E28" stroke-width="1.5"/><text y="${y + 4.2}">${i + 1}</text>`;
  const fagel = i => `<g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M-4-14L-34-22L-13-32z" fill="var(--pm)"/><path d="M-13-32L-20-62L10-26z" fill="var(--pl)"/><path d="M-4-14L-13-32L22-26z" fill="var(--p)"/><path d="M10-26L-2-58L22-26z" fill="var(--pm)"/><path d="M14-26L27-47L22-26z" fill="var(--p)"/><path d="M27-47L38-41L25-38z" fill="var(--pl)"/><path d="M-1-14v12M6-16V-2" stroke-width="2.4"/></g>${siffra(i, -23)}`;
  const raket = i => `<path d="M-7-9Q0 14 7-9z" fill="#FDD785" stroke="#F4A261" stroke-width="2"/><g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M-12-24L-23-6L-9-10zM12-24L23-6L9-10z" fill="var(--pm)"/><path d="M0-64C15-50 16-28 9-9H-9C-16-28-15-50 0-64z" fill="var(--p)"/><path d="M0-64C8-57 12-49 13-42H-13C-12-49-8-57 0-64z" fill="var(--pl)"/></g>${siffra(i, -28)}`;
  const bil = i => `<g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M-20-24L-12-42H9L20-24z" fill="var(--pl)"/><path d="M-3-42V-24" fill="none"/><path d="M-33-9V-20Q-32-26-22-26H22Q33-25 34-16V-9z" fill="var(--p)"/><path d="M34-17h-7v5h7z" fill="#FDD785"/><circle cx="-18" cy="-7" r="7.5" fill="#3D3A4B"/><circle cx="19" cy="-7" r="7.5" fill="#3D3A4B"/><circle cx="-18" cy="-7" r="2.6" fill="#fff"/><circle cx="19" cy="-7" r="2.6" fill="#fff"/></g>${siffra(i, -17)}`;
  const krona = i => `<g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M-22-8L-28-42L-13-28L0-52L13-28L28-42L22-8z" fill="var(--p)"/><path d="M0-52L13-28L28-42L22-8H0z" fill="var(--pm)"/><ellipse cy="-6" rx="23" ry="6" fill="var(--pl)"/><circle cx="-28" cy="-44" r="4" fill="#FDD785"/><circle cy="-55" r="4.5" fill="#FDD785"/><circle cx="28" cy="-44" r="4" fill="#FDD785"/></g>${siffra(i, -22)}`;
  const katt = i => `<g stroke="#100E28" stroke-width="1.6" stroke-linejoin="round"><path d="M14-6C34-4 34-24 26-30" fill="none" stroke-width="8" stroke-linecap="round"/><path d="M14-6C34-4 34-24 26-30" fill="none" stroke="var(--pm)" stroke-width="5" stroke-linecap="round"/><path d="M-17-1C-20-20-12-32 0-32S20-20 17-1z" fill="var(--p)"/><path d="M-17-38L-16-60L-6-52H6L16-60L17-38C15-26-15-26-17-38z" fill="var(--pl)"/></g><g fill="#100E28"><circle cx="-7" cy="-41" r="2.4"/><circle cx="7" cy="-41" r="2.4"/><path d="M-2.5-36h5L0-33z"/></g>${siffra(i, -14)}`;
  const kagla = i => `<g stroke="#100E28" stroke-width="1.6"><ellipse cy="-4" rx="20" ry="8" fill="var(--pm)"/><path d="M-20-5C-15-17-8-22-7-36H7C8-22 15-17 20-5C14 2-14 2-20-5z" fill="var(--p)"/><ellipse cy="-36" rx="11" ry="4" fill="var(--pl)"/><circle cy="-47" r="12.5" fill="var(--p)"/></g><ellipse cx="-4" cy="-52" rx="4" ry="2.6" fill="#fff" opacity=".7" transform="rotate(-30 -4 -52)"/>${siffra(i, -15)}`;

  const VARLDAR = [
    { id: 'aventyret', namn: 'Äventyret', pixel: true, figurer: Pixel.FIGURER,
      kuliss: u => u === 'k' ? '<canvas width="480" height="270" data-mala="skog"></canvas>' : '<canvas width="120" height="50" data-mala="vykort"></canvas>' },
    { id: 'bradet', namn: 'Brädspelet', kuliss: bradet, figurer: [{ namn: 'Käglan', rita: kagla }, { namn: 'Fågeln', rita: fagel }, { namn: 'Raketen', rita: raket }, { namn: 'Bilen', rita: bil }, { namn: 'Kronan', rita: krona }, { namn: 'Katten', rita: katt }] }
  ];
  return { VARLDAR, hamta: id => VARLDAR.find(v => v.id === id) || VARLDAR[0] };
})();
