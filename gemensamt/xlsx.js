/* Skapar och läser Excel-filer (.xlsx) i webbläsaren, utan bibliotek. Inget skickas någonstans.

   Xlsx.skapa(blad)       blad = [{ namn, kolumner: [{ namn, bredd, typ, lista, las }], rader: [[värde]] }], ger en Blob
                          typ: 'text' (standard), 'tal' eller 'datum' (skrivs som ÅÅÅÅ-MM-DD). lista: val i en rullgardin. las: grå, räknas ut av verktyget
   await Xlsx.las(fil)    ger { blad: [{ namn, rader: [[text]] }], datum }. datum(text) gör om en cell till ÅÅÅÅ-MM-DD, eller null

   En xlsx-fil är en zip-fil med XML-filer i. Samma metod används för klasslistorna i repot lararverktyg. */
const Xlsx = (() => {
  const DAG = 864e5, dagnr = v => Math.round((Date.parse(v + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / DAG);      // Excel räknar datum som dagar

  /* ---------- Skapa en fil ---------- */
  const xml = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const HUVUD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = `xmlns="${NS}spreadsheetml/2006/main"`;
  const STIL = { text: 0, rubrik: 1, datum: 2, tal: 3, gra: 4, gradatum: 5 };
  const bokstav = i => String.fromCharCode(65 + i);                                 // högst 26 kolumner

  function cell(plats, v, k) {
    if (v === '' || v === null || v === undefined) return k.las ? `<c r="${plats}" s="${STIL.gra}"/>` : '';
    if (k.typ === 'datum') return `<c r="${plats}" s="${k.las ? STIL.gradatum : STIL.datum}"><v>${dagnr(v)}</v></c>`;
    if (k.typ === 'tal' && /^(0|[1-9]\d{0,8})$/.test(v)) return `<c r="${plats}" s="${k.las ? STIL.gra : STIL.tal}"><v>${v}</v></c>`;
    return `<c r="${plats}" t="inlineStr" s="${k.las ? STIL.gra : STIL.text}"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
  }
  function bladXml({ kolumner, rader }) {
    const slut = bokstav(kolumner.length - 1), listor = kolumner.map((k, i) => k.lista ? `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${bokstav(i)}2:${bokstav(i)}3000"><formula1>"${xml(k.lista.join(','))}"</formula1></dataValidation>` : '').filter(Boolean);
    return `${HUVUD}<worksheet ${M}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>${kolumner.map((k, i) => `<col min="${i + 1}" max="${i + 1}" width="${k.bredd || 14}" customWidth="1"/>`).join('')}</cols>
<sheetData><row r="1">${kolumner.map((k, i) => `<c r="${bokstav(i)}1" t="inlineStr" s="${STIL.rubrik}"><is><t>${xml(k.namn)}</t></is></c>`).join('')}</row>${rader.map((r, y) => `<row r="${y + 2}">${kolumner.map((k, x) => cell(bokstav(x) + (y + 2), r[x], k)).join('')}</row>`).join('')}</sheetData>
${rader.length ? `<autoFilter ref="A1:${slut}${rader.length + 1}"/>` : ''}${listor.length ? `<dataValidations count="${listor.length}">${listor.join('')}</dataValidations>` : ''}</worksheet>`;
  }
  function skapa(blad) {
    const typ = (del, t) => `<Override PartName="/xl/${del}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${t}+xml"/>`;
    const lank = (nr, t, mal) => `<Relationship Id="rId${nr}" Type="${NS}officeDocument/2006/relationships/${t}" Target="${mal}"/>`, lankar = l => `${HUVUD}<Relationships xmlns="${NS}package/2006/relationships">${l}</Relationships>`;
    const xf = (format, font, fyll) => `<xf numFmtId="${format}" fontId="${font}" fillId="${fyll}" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="top" horizontal="left" wrapText="1"/></xf>`;
    const filter = blad.map((b, i) => b.rader.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${xml(b.namn)}'!$A$1:$${bokstav(b.kolumner.length - 1)}$${b.rader.length + 1}</definedName>` : '').join('');
    return zip({
      '[Content_Types].xml': `${HUVUD}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${typ('workbook', 'sheet.main')}${blad.map((_, i) => typ(`worksheets/sheet${i + 1}`, 'worksheet')).join('')}${typ('styles', 'styles')}</Types>`,
      '_rels/.rels': lankar(lank(1, 'officeDocument', 'xl/workbook.xml')),
      'xl/_rels/workbook.xml.rels': lankar(blad.map((_, i) => lank(i + 1, 'worksheet', `worksheets/sheet${i + 1}.xml`)).join('') + lank(blad.length + 1, 'styles', 'styles.xml')),
      'xl/workbook.xml': `${HUVUD}<workbook ${M} xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${blad.map((b, i) => `<sheet name="${xml(b.namn)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${filter ? `<definedNames>${filter}</definedNames>` : ''}</workbook>`,
      'xl/styles.xml': `${HUVUD}<styleSheet ${M}><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FF6B6878"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF3D3A4B"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF4F3F7"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="6">${xf(49, 0, 0)}${xf(0, 1, 2)}${xf(164, 0, 0)}${xf(0, 0, 0)}${xf(0, 2, 3)}${xf(164, 2, 3)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
      ...Object.fromEntries(blad.map((b, i) => [`xl/worksheets/sheet${i + 1}.xml`, bladXml(b)]))
    });
  }

  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  function zip(filer) {                        // zip utan komprimering, filerna är små
    const delar = [], register = []; let plats = 0, antal = 0;
    for (const [namn, text] of Object.entries(filer)) {
      const n = new TextEncoder().encode(namn), d = new TextEncoder().encode(text);
      const info = new DataView(new ArrayBuffer(26)); info.setUint16(0, 20, true); info.setUint16(2, 0x800, true); info.setUint16(8, 0x21, true);
      info.setUint32(10, crc(d), true); info.setUint32(14, d.length, true); info.setUint32(18, d.length, true); info.setUint16(22, n.length, true);
      const post = new DataView(new ArrayBuffer(16)); post.setUint32(12, plats, true);
      delar.push(new Uint8Array([0x50, 0x4B, 3, 4]), info, n, d);
      register.push(new Uint8Array([0x50, 0x4B, 1, 2, 20, 0]), info, new Uint8Array(post.buffer, 2), n);
      plats += 30 + n.length + d.length; antal++;
    }
    const langd = register.reduce((s, x) => s + x.byteLength, 0), slut = new DataView(new ArrayBuffer(22));
    slut.setUint32(0, 0x06054B50, true); slut.setUint16(8, antal, true); slut.setUint16(10, antal, true); slut.setUint32(12, langd, true); slut.setUint32(16, plats, true);
    return new Blob([...delar, ...register, slut], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  /* ---------- Läsa en fil ---------- */
  const fel = text => Object.assign(new Error(text), { visa: true });
  const MAX = 20e6;                            // så stor får en uppackad del vara

  async function packaUpp(buffer) {            // ger en funktion som hämtar texten i en av filerna
    const v = new DataView(buffer); let s = buffer.byteLength - 22;
    if (s < 0 || v.getUint32(0, true) !== 0x04034B50) throw fel('Filen är inte en vanlig Excel-fil (.xlsx). Har den lösenord eller är den i ett äldre format? Öppna den i Excel och spara den som Excel-arbetsbok utan lösenord.');
    while (s >= 0 && v.getUint32(s, true) !== 0x06054B50) s--;
    if (s < 0) throw fel('Excel-filen verkar vara skadad.');
    const poster = {}; let p = v.getUint32(s + 16, true);
    for (let i = v.getUint16(s + 10, true); i > 0; i--) {
      const n = v.getUint16(p + 28, true), namn = new TextDecoder().decode(new Uint8Array(buffer, p + 46, n));
      poster[namn] = { metod: v.getUint16(p + 10, true), langd: v.getUint32(p + 20, true), start: v.getUint32(p + 42, true) };
      p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return async namn => {
      const q = poster[namn]; if (!q) return null;
      const data = new Uint8Array(buffer, q.start + 30 + v.getUint16(q.start + 26, true) + v.getUint16(q.start + 28, true), q.langd);
      if (q.metod === 0) return new TextDecoder().decode(data);
      const las = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), delar = []; let storlek = 0;
      for (let r; !(r = await las.read()).done;) { storlek += r.value.length; if (storlek > MAX) { las.cancel(); throw fel('Excel-filen är för stor.'); } delar.push(r.value); }
      return new Blob(delar).text();
    };
  }

  const dela = text => new DOMParser().parseFromString(text || '<x/>', 'text/xml'), alla = (nod, namn) => [...nod.getElementsByTagNameNS('*', namn)];
  const textI = nod => alla(nod, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  const kolumn = ref => [...ref.replace(/\d/g, '')].reduce((s, c) => s * 26 + c.charCodeAt(0) - 64, 0) - 1;

  async function lasBlad(buffer) {
    const hamta = await packaUpp(buffer), bok = await hamta('xl/workbook.xml');
    if (!bok) throw fel('Filen är inte en Excel-fil (.xlsx).');
    const bokXml = dela(bok), mal = Object.fromEntries(alla(dela(await hamta('xl/_rels/workbook.xml.rels')), 'Relationship').map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));
    const texter = alla(dela(await hamta('xl/sharedStrings.xml')), 'si').map(textI), blad = [];
    for (const b of alla(bokXml, 'sheet')) {
      const m = mal[[...b.attributes].find(a => a.localName === 'id' && a.prefix)?.value] || '', rader = [];
      alla(dela(await hamta(m[0] === '/' ? m.slice(1) : 'xl/' + m)), 'row').slice(0, 10000).forEach((r, y) => {
        const rad = [];
        alla(r, 'c').forEach((c, i) => {
          const typ = c.getAttribute('t'), ref = c.getAttribute('r'), varde = alla(c, 'v')[0]?.textContent ?? '', x = ref ? kolumn(ref) : i; if (x > 100) return;
          rad[x] = (typ === 's' ? texter[+varde] ?? '' : typ === 'inlineStr' ? textI(c) : varde).replace(/_x000D_|\r/g, '').trim();
        });
        const nr = +r.getAttribute('r') || y + 1; if (nr <= 100000) rader[nr - 1] = Array.from(rad, t => t || '');      // samma radnummer som i Excel
      });
      blad.push({ namn: b.getAttribute('name') || '', rader: Array.from(rader, r => r || []) });
    }
    const extra = ['1', 'true'].includes(alla(bokXml, 'workbookPr')[0]?.getAttribute('date1904')) ? 1462 : 0;      // äldre filer från Mac räknar från 1904
    return { blad, datum: t => datum(t, extra) };
  }
  function datum(t, extra = 0) {
    if (/^\d{4,6}(\.\d+)?$/.test(t)) { const n = Math.floor(+t) + extra; return n > 20000 && n < 80000 ? new Date(Date.UTC(1899, 11, 30) + n * DAG).toISOString().slice(0, 10) : null; }
    const m = t.match(/^(\d{4})[-/.](\d\d?)[-/.](\d\d?)$/); if (!m) return null;
    const s = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`, d = new Date(s + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : null;
  }
  async function las(fil) { if (fil.size > MAX) throw fel('Excel-filen är för stor.'); try { return await lasBlad(await fil.arrayBuffer()); } catch (e) { throw e.visa ? e : fel('Excel-filen går inte att läsa.'); } }
  return { skapa, las, datum };
})();
if (typeof module !== 'undefined') module.exports = Xlsx;
