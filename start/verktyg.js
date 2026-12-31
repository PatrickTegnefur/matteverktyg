/* Alla verktyg på startsidan. Ett nytt verktyg = ett nytt block i listan.
   Adresser till andra repon står på ETT ställe, så att ett byte av domän bara ändras här.
   kortnamn (får utelämnas) står under ikonen när namnet är för långt. \u00AD är ett osynligt ställe där ordet får delas. */
const SIDOR = { larare: 'https://patricktegnefur.github.io/lararverktyg/' };

const GRUPPER = [
  { id: 'uppgifter', namn: 'Uppgifter', farg: 'lila', verktyg: [
    { namn: 'Startuppgift', ikon: 'start', lank: 'uppgifter/#start', kort: 'Fyra uppgifter till tavlan eller bildspelet' },
    { namn: 'Exit-ticket', ikon: 'exit', lank: 'uppgifter/#exit', kort: 'Tre frågor som visar vad eleverna fick med sig' },
    { namn: 'Arbetsblad', ikon: 'blad', lank: 'arbetsblad/', kort: 'Träna ett eller flera mål, eller blandat inför prov' },
    { namn: 'Uppställningar', kortnamn: 'Uppställ\u00ADningar', ikon: 'uppstallning', lank: 'uppstallningar/', kort: 'De fyra räknesätten, en siffra i taget' },
    { namn: 'Multiplikationstabellen', kortnamn: 'Gånger\u00ADtabellen', ikon: 'gangertabell', lank: 'multiplikation/', kort: 'Öva på just de tal du behöver, med knep' },
    { namn: 'Huvudräkning', kortnamn: 'Huvud\u00ADräkning', ikon: 'huvudrakning', lank: 'huvudrakning/', kort: 'Addition och subtraktion tills det sitter, med knep' },
    { namn: 'Bråk, decimaltal och procent', kortnamn: 'Bråk och procent', ikon: 'omvandla', lank: 'omvandla/', kort: 'Öva tills omvandlingarna sitter, med bilder' },
    { namn: 'Kvadrater och rötter', ikon: 'kvadrater', lank: 'kvadrater/', kort: 'Från 1² till 15², rötter och decimaltal' },
    { namn: 'Delbarhet och primtal', kortnamn: 'Delbarhet', ikon: 'delbarhet', lank: 'delbarhet/', kort: 'Regler, primtal och gemensam nämnare' },
    { namn: 'Enheter', ikon: 'enheter', lank: 'enheter/', kort: 'Längd, massa, volym, tid, fart och area' },
    { namn: 'Räkna med bråk', ikon: 'brakrakning', lank: 'brakrakning/', kort: 'De fyra räknesätten med bråk, ett steg i taget' },
    { namn: 'Flera sätt att räkna', kortnamn: 'Flera sätt', ikon: 'flerasatt', lank: 'flera-satt/', kort: 'Jämför metoder, från heltal till bråk' },
    { namn: 'Räkneregler', ikon: 'regler', lank: 'rakneregler/', kort: 'Välj vad som ska räknas först, även med x' },
    { namn: 'Balansmetoden', kortnamn: 'Balans\u00ADmetoden', ikon: 'vag', lank: 'balansmetoden/', kort: 'Lös ekvationer, samma sak i båda led' },
    { namn: 'Matematikfigurer', kortnamn: 'Figurer', ikon: 'figurer', lank: 'figurer/', kort: 'Rita figurer och kroppar till prov och bildspel' }
  ] },
  { id: 'spel', namn: 'Spel', farg: 'rosa', verktyg: [
    /* Spelen ligger samlade i Spelhallen (spel/spelhall.js). Namnen står här så att sökrutan hittar dem. */
    { namn: 'Spelhallen', kortnamn: 'Spel\u00ADhallen', ikon: 'spelhall', lank: 'spel/', kort: 'Alla spel: Algebraloppet, Greedy Pig, Erövra ön, Sänka skepp, Dragkampen, Bygg muren, Fyra i rad, Närmast 1000, Pricka talet, Prisjakten, Rekordjakten, Basketduellen, Tjugofyra, Högst vinner, Sista stenen, Linjeförsvaret, Minigolfen, Matvagnen och Tågledaren' }
  ] },
  { id: 'tavlan', namn: 'På tavlan', farg: 'bla', verktyg: [
    { namn: 'Kluringen', ikon: 'kluring', lank: 'kluringar/', kort: 'En klurig uppgift med ledtrådar, en i taget' },
    { namn: 'Miniräknare', ikon: 'raknare', lank: SIDOR.larare + 'miniraknare/', kort: 'Stor för tavlan' },
    { namn: 'Trippmätaren', kortnamn: 'Tripp\u00ADmätaren', ikon: 'matare', lank: 'trippmatare/', kort: 'Gånger och delat med 10, 100 och 1 000' },
    { namn: 'Tiobasmaterial', kortnamn: 'Tiobas\u00ADmaterial', ikon: 'tiobas', lank: 'tiobas/', kort: 'Bygg tal med block, växla tio mot en' },
    { namn: 'Bråktavlan', ikon: 'braktavla', lank: 'braktavla/', kort: 'Se vilka bråk som är lika stora' },
    { namn: 'Bråkbrickor', ikon: 'brickor', lank: 'brakbrickor/', kort: 'Bygg, jämför och addera bråk med brickor' },
    { namn: 'Slumplabbet', kortnamn: 'Slump\u00ADlabbet', ikon: 'slump', lank: 'slumplabbet/', kort: 'Kasta, snurra och dra kulor tusentals gånger' }
  ] },
  { id: 'planering', namn: 'Planering', farg: 'orange', verktyg: [
    { namn: 'Grovplanering', kortnamn: 'Grov\u00ADplanering', ikon: 'kalender', lank: 'kalender/', kort: 'Arbetsområden på klassernas lektioner' },
    { namn: 'Mål och återkomster', kortnamn: 'Åter\u00ADkomster', ikon: 'trappa', lank: 'planering/', kort: 'När målen ska plockas fram igen' }
  ] }
];

/* Ikonerna följer figurreglerna: bläcklinjer och en vit fyllning (klassen y).
   Delen med klassen r rör sig när man pekar på ikonen, och --till säger hur. */
const IKONER = {
  /* Spelhallen: en tv med Greedy Pig, 26 × 24 pixlar. Den enda ikonen i pixelstil */
  spelhall: '<g transform="translate(-6.5 -3.6) scale(2.35)" stroke="none" shape-rendering="crispEdges"><path fill="#1B1433" d="M7 0h2v1h-2zM17 0h2v1h-2zM8 1h2v1h-2zM16 1h2v1h-2zM9 2h2v1h-2zM15 2h2v1h-2zM1 3h24v1h-24zM0 4h1v1h-1zM25 4h1v1h-1zM0 5h1v1h-1zM2 5h22v1h-22zM25 5h1v1h-1zM0 6h1v1h-1zM2 6h1v1h-1zM23 6h1v1h-1zM25 6h1v1h-1zM0 7h1v1h-1zM2 7h1v1h-1zM23 7h1v1h-1zM25 7h1v1h-1zM0 8h1v1h-1zM2 8h1v1h-1zM23 8h1v1h-1zM25 8h1v1h-1zM0 9h1v1h-1zM2 9h1v1h-1zM6 9h14v1h-14zM23 9h1v1h-1zM25 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM17 10h1v1h-1zM19 10h1v1h-1zM23 10h1v1h-1zM25 10h1v1h-1zM0 11h1v1h-1zM2 11h1v1h-1zM6 11h2v1h-2zM18 11h2v1h-2zM23 11h1v1h-1zM25 11h1v1h-1zM0 12h1v1h-1zM2 12h1v1h-1zM6 12h1v1h-1zM19 12h1v1h-1zM23 12h1v1h-1zM25 12h1v1h-1zM0 13h1v1h-1zM2 13h1v1h-1zM6 13h1v1h-1zM9 13h2v1h-2zM15 13h2v1h-2zM19 13h1v1h-1zM23 13h1v1h-1zM25 13h1v1h-1zM0 14h1v1h-1zM2 14h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM15 14h1v1h-1zM19 14h1v1h-1zM23 14h1v1h-1zM25 14h1v1h-1zM0 15h1v1h-1zM2 15h1v1h-1zM6 15h1v1h-1zM19 15h1v1h-1zM23 15h1v1h-1zM25 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM6 16h1v1h-1zM11 16h1v1h-1zM14 16h1v1h-1zM19 16h1v1h-1zM23 16h1v1h-1zM25 16h1v1h-1zM0 17h1v1h-1zM2 17h1v1h-1zM6 17h1v1h-1zM19 17h1v1h-1zM23 17h1v1h-1zM25 17h1v1h-1zM0 18h1v1h-1zM2 18h1v1h-1zM7 18h1v1h-1zM18 18h1v1h-1zM23 18h1v1h-1zM25 18h1v1h-1zM0 19h1v1h-1zM2 19h22v1h-22zM25 19h1v1h-1zM0 20h1v1h-1zM25 20h1v1h-1zM0 21h1v1h-1zM25 21h1v1h-1zM1 22h24v1h-24zM3 23h3v1h-3zM20 23h3v1h-3z"/><path fill="#F6F4EC" d="M1 4h24v1h-24zM1 5h1v1h-1zM24 5h1v1h-1zM1 6h1v1h-1zM24 6h1v1h-1zM1 7h1v1h-1zM24 7h1v1h-1zM1 8h1v1h-1zM24 8h1v1h-1zM1 9h1v1h-1zM24 9h1v1h-1zM1 10h1v1h-1zM24 10h1v1h-1zM1 11h1v1h-1zM24 11h1v1h-1zM1 12h1v1h-1zM24 12h1v1h-1zM1 13h1v1h-1zM24 13h1v1h-1zM1 14h1v1h-1zM24 14h1v1h-1zM1 15h1v1h-1zM24 15h1v1h-1zM1 16h1v1h-1zM24 16h1v1h-1zM1 17h1v1h-1zM24 17h1v1h-1zM1 18h1v1h-1zM24 18h1v1h-1zM1 19h1v1h-1zM24 19h1v1h-1zM1 20h20v1h-20zM22 20h2v1h-2z"/><path fill="#2D2275" d="M3 6h7v1h-7zM12 6h1v1h-1zM15 6h1v1h-1zM18 6h5v1h-5zM3 7h1v1h-1zM5 7h5v1h-5zM18 7h5v1h-5zM3 8h7v1h-7zM19 8h2v1h-2zM22 8h1v1h-1zM3 9h3v1h-3zM20 9h3v1h-3zM3 10h3v1h-3zM20 10h3v1h-3zM3 11h3v1h-3zM20 11h3v1h-3zM3 12h3v1h-3zM20 12h3v1h-3zM3 13h3v1h-3zM20 13h3v1h-3zM3 14h3v1h-3zM20 14h3v1h-3zM3 15h3v1h-3zM20 15h3v1h-3zM3 16h3v1h-3zM20 16h3v1h-3zM3 17h3v1h-3zM20 17h3v1h-3zM3 18h4v1h-4zM19 18h4v1h-4z"/><path fill="#FDD04E" d="M10 6h2v1h-2zM13 6h2v1h-2zM16 6h2v1h-2zM10 7h8v1h-8zM10 8h1v1h-1zM12 8h2v1h-2zM15 8h2v1h-2zM18 8h1v1h-1z"/><path fill="#FFFFFF" d="M4 7h1v1h-1zM21 8h1v1h-1zM10 14h1v1h-1zM16 14h1v1h-1z"/><path fill="#E8443A" d="M11 8h1v1h-1zM17 8h1v1h-1z"/><path fill="#5B9BE6" d="M14 8h1v1h-1z"/><path fill="#E8708F" d="M7 10h1v1h-1zM18 10h1v1h-1zM7 16h2v1h-2zM17 16h2v1h-2z"/><path fill="#FF9DB8" d="M9 10h8v1h-8zM8 11h10v1h-10zM7 12h12v1h-12zM7 13h2v1h-2zM11 13h4v1h-4zM17 13h2v1h-2zM7 14h2v1h-2zM11 14h4v1h-4zM17 14h2v1h-2zM7 15h3v1h-3zM16 15h3v1h-3zM9 16h1v1h-1zM16 16h1v1h-1zM7 17h3v1h-3zM16 17h3v1h-3zM8 18h10v1h-10z"/><path fill="#FFD3E3" d="M10 15h6v1h-6zM10 16h1v1h-1zM12 16h2v1h-2zM15 16h1v1h-1zM10 17h6v1h-6z"/><path fill="#38A35A" d="M21 20h1v1h-1z"/><path fill="#C9C6D6" d="M24 20h1v1h-1zM1 21h24v1h-24z"/></g>',
  start: '<rect class="y" x="5" y="8" width="38" height="28" rx="4"/><path d="M24 8v28M5 22h38"/><path class="r" style="--till: scale(1.25)" d="M12 15h5M31 15h5M12 29h5M31 29h5"/><path d="M18 42h12"/>',
  kluring: '<path class="y" d="M24 5a13 13 0 0 0-7 24c1 1 2 3 2 5h10c0-2 1-4 2-5a13 13 0 0 0-7-24z"/><path d="M19 39h10M21 44h6"/><path class="r" style="--till: scale(1.2)" d="M20 15a4 4 0 1 1 5 4c-1 .4-1 1-1 2.5M24 26v.5"/>',
  exit: '<path class="y" d="M8 6h22v36H8z"/><path d="M14 15h10M14 23h6"/><path class="r" style="--till: translateX(5px)" d="M24 32h17M35 26l6 6-6 6"/>',
  blad: '<path class="y" d="M10 5h20l8 8v30H10z"/><path d="M30 5v8h8M16 14h7"/><path class="r" style="--till: translateX(3px)" d="M16 23h15M16 30h15M16 37h9"/>',
  vag: '<path d="M24 8v32M15 40h18M8 14h32"/><path class="y" d="M2 27l6-13 6 13a6 6 0 0 1-12 0zM34 27l6-13 6 13a6 6 0 0 1-12 0z"/>',
  figurer: '<path class="y" d="M5 41L19 11l14 30z"/><path d="M14.5 41v-4a5 5 0 0 0-7.4-.6"/><path class="r" style="--till: translate(-3px, 3px)" d="M30 24L41 9l4 3-11 15-5 2z"/>',
  uppstallning: '<rect class="y" x="8" y="5" width="32" height="38" rx="4"/><path d="M26 13v5M34 13v5M26 23v5M34 23v5M13 25.5h6M13 33h22"/><path class="r" style="--till: translateY(2px)" d="M26 37.5h1M34 37.5h1"/>',
  flerasatt: '<circle class="y" cx="9" cy="24" r="5"/><circle class="y" cx="39" cy="24" r="5"/><path d="M12 20C17 9 31 9 36 20M14 24h4M22 24h4M30 24h4"/><path class="r" style="--till: translateY(3px)" d="M12 28c5 11 19 11 24 0"/>',
  gangertabell: '<rect x="6" y="6" width="36" height="36" rx="4"/><path class="y" d="M6 10a4 4 0 0 1 4-4h20v24H6z"/><path d="M18 6v36M30 6v36M6 18h36M6 30h36"/><path class="r" style="--till: scale(1.3)" d="M36 36h.5"/>',
  omvandla: '<rect x="4" y="17" width="40" height="14" rx="3"/><path class="y" d="M4 20a3 3 0 0 1 3-3h17v14H7a3 3 0 0 1-3-3z"/><path d="M14 17v14M34 17v14"/><path class="r" style="--till: translateX(10px)" d="M20 5h8l-4 6zM20 43h8l-4-6z"/>',
  huvudrakning: '<path d="M4 34h40"/><path class="y" d="M7 34C12 18 24 18 29 34z"/><path class="r" style="--till: translateX(3px)" d="M29 34c3-9 9-9 12 0"/><path d="M18 6v8M14 10h8M31 12h7"/><path d="M7 34v5M29 34v5M41 34v5"/>',
  kvadrater: '<path class="y" d="M6 18h24v24H6z"/><path d="M14 18v24M22 18v24M6 26h24M6 34h24"/><path class="r" style="--till: translateY(-3px)" d="M35 9a4 4 0 1 1 7 3l-7 7h8"/>',
  delbarhet: '<path d="M24 14L14 26M24 14l10 12M34 32l-5 5M34 32l6 6"/><circle class="y" cx="24" cy="10" r="6"/><circle class="y" cx="12" cy="29" r="6"/><circle class="y" cx="34" cy="28" r="6"/><path class="r" style="--till: scale(1.3)" d="M27 41h.5M41 41h.5"/>',
  enheter: '<path class="y" d="M4 17h40v15H4z"/><path d="M11 17v6M18 17v9M25 17v6M32 17v9M39 17v6"/><path class="r" style="--till: translateX(4px)" d="M8 40h30M33 36l5 4-5 4"/>',
  brakrakning: '<rect class="y" x="5" y="7" width="15" height="34" rx="4"/><path d="M5 24h15M12.5 12.5v6M12.5 29.5v6"/><path class="r" style="--till: scale(1.2)" d="M34 16v16M26 24h16"/>',
  regler: '<path d="M15 9C7 17 7 31 15 39M33 9c8 8 8 22 0 30"/><circle class="y" cx="24" cy="24" r="8"/><path class="r" style="--till: scale(1.25)" d="M24 20v8M20 24h8"/>',
  raknare: '<rect x="9" y="5" width="30" height="38" rx="5"/><rect class="y" x="15" y="11" width="18" height="8" rx="2"/><path class="r" style="--till: scale(1.12)" d="M16 27h1M24 27h1M32 27h1M16 35h1M24 35h1M32 35h1"/>',
  matare: '<rect x="4" y="13" width="40" height="22" rx="4"/><path class="y" d="M31 13h9a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-9z"/><path d="M17.5 13v22M31 13v22"/><path class="r" style="--till: translateY(-3px)" d="M11 20v8M24 20v8M37.5 20v8"/>',
  tiobas: '<path class="y" d="M5 14h20v20H5z"/><path d="M15 14v20M5 24h20M31 14h5v20h-5zM31 21h5M31 27h5"/><path class="r" style="--till: translateY(-3px)" d="M41 29h4v5h-4z"/>',
  braktavla: '<path class="y" d="M5 20h19v9H5z"/><rect x="5" y="8" width="38" height="32" rx="3"/><path d="M5 20h38M5 29h38M24 20v9M14.5 29v11M24 29v11M33.5 29v11"/><path class="r" style="--till: translateX(3px)" d="M20 14h8"/>',
  brickor: '<rect x="5" y="9" width="38" height="11" rx="3"/><rect class="y" x="5" y="27" width="19" height="11" rx="3"/><rect class="r" style="--till: translateX(-3px)" x="30" y="27" width="13" height="11" rx="3"/>',
  slump: '<rect class="y" x="5" y="17" width="26" height="26" rx="5"/><path d="M12 24h1M18 30h1M24 36h1"/><path class="r" style="--till: translate(2px, -3px)" d="M24 11l10-6 9 9-6 10"/>',
  kalender: '<rect class="y" x="6" y="10" width="36" height="32" rx="4"/><path d="M6 19h36M15 5v9M33 5v9"/><path class="r" style="--till: translateX(5px)" d="M13 27h13M20 34h13"/>',
  trappa: '<path class="y" d="M5 42V32h12V22h12V12h14v30z"/><path class="r" style="--till: translate(3px, -3px)" d="M8 22L22 8M14 8h8v8"/>'
};
