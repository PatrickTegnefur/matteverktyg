/* Vilka mål som hör ihop med vilka metoder i flera-satt/: talområdet först, sedan räknesätten.
   Används av arbetsblad/ (länkar till metoderna) och flera-satt/ (textuppgifter och länk till målen). */
const MALMETODER = { 't7-dec': ['dec', 'add', 'sub'], 't8-decmul': ['dec', 'mul', 'div'], 't8-neg': ['neg', 'add', 'sub', 'mul', 'div'], 't7-brak': ['brak', 'add', 'sub'], 't8-brak': ['brak', 'mul', 'div'] };
if (typeof module !== 'undefined') module.exports = MALMETODER;
