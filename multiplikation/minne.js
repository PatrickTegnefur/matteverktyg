/* Det som sparas, bara i webbläsaren (pm-multiplikation): nivån för varje par, gånger (g) och baklänges (d) för sig, och de senaste valen. */
const Minne = (() => {
  const NYCKEL = 'pm-multiplikation';
  const val = { g: {}, d: {}, form: 'g', storlek: 10, spegla: true, ratta: 'direkt', fyllurval: 'hela' };
  try { Object.assign(val, JSON.parse(Demo.minne.getItem(NYCKEL))); } catch (e) { /* första gången */ }
  const spara = () => { try { Demo.minne.setItem(NYCKEL, JSON.stringify(val)); } catch (e) { /* privat fönster */ } };
  /* Blandat: det sämsta av de två avgör vad som behöver övas */
  const fakta = form => form !== 'b' ? val[form] : Object.fromEntries(Tal.ALLA.map(p => [p, (val.g[p]?.n || 0) <= (val.d[p]?.n || 0) ? val.g[p] : val.d[p]]));
  return { val, spara, fakta, tom() { val.g = {}; val.d = {}; spara(); } };
})();
