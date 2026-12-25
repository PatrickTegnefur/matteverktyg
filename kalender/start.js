/* Exemplet som finns första gången. Klassernas schema är påhittat. Allt går att ändra på sidan. */
const Start = (() => {
  const omrade = (id, ak, kod, namn, rader) => ({ id, ak, kod, namn, poster: rader.map(([typ, nr, text, antal], i) => ({ id: `${id}-${i + 1}`, typ, nr, text, antal })) });
  const klass = (id, namn, tider) => ({ id, namn, ak: '8', larare: '', farg: '', halvRaknas: false, schema: tider.map(([dag, tid, typ], i) => ({ id: 's' + (i + 1), dag, tid, typ, vecka: '' })) });
  function data() {
    return { typ: 'matteverktyg-kalender', version: 1, exempel: true, fran: '2027-01-11', till: '2027-06-11',
      klasser: [klass('k8a', '8A', [[1, '08:20', 'hel'], [2, '10:10', 'h1'], [3, '09:30', 'hel'], [4, '10:10', 'h2'], [5, '12:40', 'hel']]),
        klass('k8b', '8B', [[1, '12:40', 'hel'], [2, '08:20', 'hel'], [3, '13:00', 'h1'], [4, '08:20', 'hel'], [5, '09:30', 'h2']])],
      brott: [], installda: {}, noter: {}, kort: {}, lektplan: {}, jag: '', mina: [], reflektioner: [], utfall: [], grund: null,
      omraden: [
        omrade('alg', '8', 'ALG', 'Algebra', [['mal', '1', 'Teckna, tolka och beräkna uttryck', 1], ['mal', '2', 'Förenkla uttryck med parenteser', 1], ['mal', '3', 'Multiplicera parenteser', 1], ['buffert', '', '', 1], ['mal', '4', 'Ekvationer med x i båda led', 2], ['mal', '5', 'Problem med ekvationer', 1], ['prov', 'PROV', 'Prov i algebra', 1]]),
        omrade('sam', '8', 'SAM', 'Samband', [['mal', '1', 'Värdetabell och graf', 2], ['mal', '2', 'Skriva formel', 3], ['mal', '3', 'Hitta x när y är känt', 2], ['buffert', '', '', 1], ['mal', '4', 'Proportionella samband', 2], ['mal', '5', 'Jämföra samband', 2], ['prov', 'PROV', 'Prov i samband', 1]])],
      avvik: { 'k8a|alg-7': { datum: '2027-01-29' }, 'k8b|alg-7': { datum: '2027-01-28' } } };
  }
  return { data };
})();
if (typeof module !== 'undefined') module.exports = Start;
