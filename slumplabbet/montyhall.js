/* Monty Hall: räknar och vet inget om sidan. Muggarna numreras från 0.
   Spelledaren vet var bollen ligger och lyfter alla tomma muggar utom en, aldrig den som är vald. */
const Monty = (() => {
  const heltal = (n, slump = Math.random) => Math.floor(slump() * n);
  /* Vilken mugg som står kvar bredvid den valda. Har man valt rätt från början är det en slumpvis tom mugg. */
  function kvar(antal, boll, val, slump) {
    if (val !== boll) return boll;
    const k = heltal(antal - 1, slump);
    return k < val ? k : k + 1;
  }
  /* En hel omgång. Ger true vid vinst. */
  function omgang(antal, byt, slump) {
    const boll = heltal(antal, slump), val = heltal(antal, slump), andra = kvar(antal, boll, val, slump);
    return (byt ? andra : val) === boll;
  }
  const spela = (antal, byt, ganger) => { let v = 0; for (let i = 0; i < ganger; i++) if (omgang(antal, byt)) v++; return v; };
  return { heltal, kvar, omgang, spela };
})();
if (typeof module !== 'undefined') module.exports = Monty;
