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
    { namn: 'Flera sätt att räkna', kortnamn: 'Flera sätt', ikon: 'flerasatt', lank: 'flera-satt/', kort: 'Jämför metoder, från heltal till bråk' },
    { namn: 'Räkneregler', ikon: 'regler', lank: 'rakneregler/', kort: 'Välj vad som ska räknas först, även med x' },
    { namn: 'Balansmetoden', kortnamn: 'Balans\u00ADmetoden', ikon: 'vag', lank: 'balansmetoden/', kort: 'Lös ekvationer, samma sak i båda led' },
    { namn: 'Matematikfigurer', kortnamn: 'Figurer', ikon: 'figurer', lank: 'figurer/', kort: 'Rita figurer och kroppar till prov och bildspel' }
  ] },
  { id: 'spel', namn: 'Spel', farg: 'rosa', verktyg: [
    { namn: 'Algebraloppet', kortnamn: 'Algebra\u00ADloppet', ikon: 'loppet', lank: 'algebraloppet/', kort: 'Spel för två: räkna ut uttryck och kom först i mål' },
    { namn: 'Närmast 1000', ikon: 'narmast', lank: 'narmast/', kort: 'Placera tärningens siffror och kom närmast målet' },
    { namn: 'Fyra i rad', ikon: 'fyra', lank: 'fyra/', kort: 'Hitta faktorerna som ger rutans produkt, två och två eller mot datorn' },
    { namn: 'Pricka talet', ikon: 'pricka', lank: 'pricka/', kort: 'Placera tal på tallinjen så nära du kan och slå ditt rekord' },
    { namn: 'Sänka skepp', ikon: 'skepp', lank: 'skepp/', kort: 'Skjut med koordinater mot en kompis på varsin dator, eller mot datorn' },
    { namn: 'Erövra ön', ikon: 'on', lank: 'on/', kort: 'Rita rektanglar, räkna ut arean och ta mest mark på ön' },
    { namn: 'Greedy Pig', ikon: 'gris', lank: 'gris/', kort: 'Kasta eller stanna? Tärningsspel för klassen eller två spelare' },
    { namn: 'Dragkampen', ikon: 'drag', lank: 'drag/', kort: 'Räkna med negativa tal och dra repet till din sida av tallinjen' },
    { namn: 'Bygg muren', ikon: 'mur', lank: 'mur/', kort: 'Lägg bråkstenar så att varje rad blir exakt en hel' }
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
  start: '<rect class="y" x="5" y="8" width="38" height="28" rx="4"/><path d="M24 8v28M5 22h38"/><path class="r" style="--till: scale(1.25)" d="M12 15h5M31 15h5M12 29h5M31 29h5"/><path d="M18 42h12"/>',
  kluring: '<path class="y" d="M24 5a13 13 0 0 0-7 24c1 1 2 3 2 5h10c0-2 1-4 2-5a13 13 0 0 0-7-24z"/><path d="M19 39h10M21 44h6"/><path class="r" style="--till: scale(1.2)" d="M20 15a4 4 0 1 1 5 4c-1 .4-1 1-1 2.5M24 26v.5"/>',
  exit: '<path class="y" d="M8 6h22v36H8z"/><path d="M14 15h10M14 23h6"/><path class="r" style="--till: translateX(5px)" d="M24 32h17M35 26l6 6-6 6"/>',
  blad: '<path class="y" d="M10 5h20l8 8v30H10z"/><path d="M30 5v8h8M16 14h7"/><path class="r" style="--till: translateX(3px)" d="M16 23h15M16 30h15M16 37h9"/>',
  vag: '<path d="M24 8v32M15 40h18M8 14h32"/><path class="y" d="M2 27l6-13 6 13a6 6 0 0 1-12 0zM34 27l6-13 6 13a6 6 0 0 1-12 0z"/>',
  figurer: '<path class="y" d="M5 41L19 11l14 30z"/><path d="M14.5 41v-4a5 5 0 0 0-7.4-.6"/><path class="r" style="--till: translate(-3px, 3px)" d="M30 24L41 9l4 3-11 15-5 2z"/>',
  uppstallning: '<rect class="y" x="8" y="5" width="32" height="38" rx="4"/><path d="M26 13v5M34 13v5M26 23v5M34 23v5M13 25.5h6M13 33h22"/><path class="r" style="--till: translateY(2px)" d="M26 37.5h1M34 37.5h1"/>',
  flerasatt: '<circle class="y" cx="9" cy="24" r="5"/><circle class="y" cx="39" cy="24" r="5"/><path d="M12 20C17 9 31 9 36 20M14 24h4M22 24h4M30 24h4"/><path class="r" style="--till: translateY(3px)" d="M12 28c5 11 19 11 24 0"/>',
  narmast: '<rect class="y" x="3" y="28" width="10" height="14" rx="2"/><rect class="y" x="19" y="28" width="10" height="14" rx="2"/><rect class="y" x="35" y="28" width="10" height="14" rx="2"/><g class="r" style="--till: translateY(4px)"><rect class="y" x="16" y="5" width="16" height="16" rx="4"/><path d="M21 10h.01M27 16h.01"/></g>',
  on: '<path d="M6 6h36v36H6z"/><path class="y" d="M6 24h18v18H6z"/><path class="r" style="--till: translate(-3px, 3px)" d="M24 6h18v12H24zM30 18v0M12 24v18M18 24v18M6 30h18M6 36h18" stroke-width="2.2"/>',
  gris: '<path class="y" d="M11 17L9 7l9 4a18 18 0 0 1 12 0l9-4-2 10a16 16 0 1 1-26 0z"/><rect class="r" style="--till: scale(1.1)" x="16" y="25" width="16" height="11" rx="5"/><path d="M21 30v1M27 30v1M17 20h.01M31 20h.01"/>',
  drag: '<path d="M4 38h40M14 34v8M34 34v8M24 32v10M4 20h40"/><path class="r y" style="--till: translateX(5px)" d="M20 12h8v16l-4 4-4-4z"/>',
  mur: '<path d="M6 42V8h7v6h7V8h8v6h7V8h7v34z"/><path class="y" d="M6 22h20v10H6z"/><path class="r y" style="--till: translateY(-3px)" d="M26 22h16v10H26z"/><path d="M18 32v10M6 32h36"/>',
  skepp: '<path d="M7 5v37h36"/><g class="r" style="--till: translateX(5px)"><path class="y" d="M12 26h27l-5 10H17z"/><path class="y" d="M24 22V8l10 14z"/></g>',
  pricka: '<path d="M4 34h40M6 28v12M42 28v12M24 30v8"/><g class="r" style="--till: translateX(5px)"><path class="y" d="M27 24l-8-10a8 8 0 1 1 16 0z"/><path d="M27 10h.01"/></g>',
  fyra: '<rect class="y" x="5" y="5" width="38" height="38" rx="6"/><path class="r" style="--till: scale(1.12)" stroke-width="7" d="M13 35h.01M20.500 27.500h.01M27.500 20.500h.01M35 13h.01"/><path d="M13 13h.01M35 35h.01M20.500 13h.01M35 27.500h.01"/>',
  loppet: '<path d="M6 42V6"/><path class="y" d="M6 8h20l-5 7 5 7H6z"/><path d="M14 42h28"/><path class="r" style="--till: translateX(4px)" d="M33 22a4.5 4.5 0 0 1 3 8c0 3 2 5 4 7H26c2-2 4-4 4-7a4.5 4.5 0 0 1 3-8z"/>',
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
