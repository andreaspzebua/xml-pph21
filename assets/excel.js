/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Menulis data ke file Excel yang sudah jadi (template kita atau converter DJP).
   SheetJS versi gratis membuang warna, pilihan, dan peta XML, jadi isi sel ditulis langsung ke berkas asalnya. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mesin.js'));
  else root.TulisExcel = factory(root.Mesin);
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';
  const J = M.JENIS, AWAL = 6, JANGKAU = 2005; // baris data pertama, dan batas baris yang dijumlahkan rumus BPA1/BPA2 (lihat buat-template.py)
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const nomorKolom = s => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
  const serial = iso => Math.round((Date.parse(iso + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 864e5);
  const berangka = v => /^-?\d+(\.\d+)?$/.test(v);
  const geser = (rumus, dari, ke) => rumus.replace(/(^|[^A-Za-z$\d])(\$?[A-Z]{1,2})(\d+)(?!\d)/g, (a, p, k, b) => +b === dari ? p + k + ke : a);

  const sel = (alamat, gaya, isi, rumus) => {
    const s = `<c r="${alamat}"${gaya ? ` s="${gaya}"` : ''}`;
    if (rumus) return `${s}>${rumus}${isi === undefined ? '' : `<v>${isi}</v>`}</c>`;
    if (isi === '' || isi === null || isi === undefined) return gaya ? s + '/>' : '';
    return typeof isi === 'number' ? `${s}><v>${isi}</v></c>` : `${s} t="inlineStr"><is><t xml:space="preserve">${esc(isi)}</t></is></c>`;
  };
  /* Nilai teks menjadi angka atau tanggal Excel sesuai jenis kolomnya; yang salah ditulis apa adanya */
  function nilaiSel(f, v, rusak) {
    if (M.kosong(v)) return '';
    v = String(v);
    if (f.t === 'tanggal') return M.isoSah(v) ? serial(v) : v;
    if (/^(uang|tarif|bulan|tahun|bulat)$/.test(f.t) || rusak) return berangka(v) ? +v : v;
    return v;
  }
  const teksPilihan = (f, v) => { const e = f.t === 'pilih' && f.e.find(q => q[0] === v); return !e ? v : f.kodeSaja ? `${e[0]} - ${e[1]}`.slice(0, 200) : e[1]; };

  function buka(XLSX, b64) {
    const zip = XLSX.CFB.read(b64, { type:'base64' }), cari = n => zip.FileIndex[zip.FullPaths.findIndex(p => p.replace(/^Root Entry\//, '') === n)];
    return {
      baca:n => new TextDecoder().decode(Uint8Array.from(cari(n).content)),
      tulis:(n, t) => { const e = cari(n); e.content = new TextEncoder().encode(t); e.size = e.content.length; },
      simpan:() => new Uint8Array(XLSX.CFB.write(zip, { fileType:'zip', type:'array', compression:true }))
    };
  }
  const isiSel = (xml, alamat, isi) => xml.replace(new RegExp(`<c r="${alamat}"(?: s="(\\d+)")?[^>]*?(?:/>|>.*?</c>)`), (a, g) => sel(alamat, g, isi));

  const lepas = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  /* Template kita. lembar = [{ kode, sheet, kolom, rows }]. Isian kosong tetap kosong, atau tetap berisi rumus templatenya. */
  function templat(XLSX, cetakan, lembar, p) {
    const z = buka(XLSX, cetakan.b64), jalur = n => `xl/worksheets/sheet${cetakan.lembar.indexOf(n) + 1}.xml`, letak = {};
    let m = z.baca(jalur('Mulai')); const angka = v => berangka(String(v || '')) ? +v : v;
    const bermasa = />Masa Pajak \(bulan\)</.test(m); // template instansi pemerintah tidak punya baris masa dan tanggal
    [['C5', p.hilangTin ? angka(p.tin) : p.tin], ['C6', p.nitku], ['C7', angka(p.tahun)]].concat(bermasa ? [['C8', angka(p.masa)], ['C9', M.isoSah(p.tanggal || '') ? serial(p.tanggal) : p.tanggal]] : [], p.selMulai || []).forEach(([a, v]) => { m = isiSel(m, a, v); });
    z.tulis(jalur('Mulai'), m);
    lembar.forEach(({ kode, sheet, kolom:fields, rows }) => {
      if (!rows.length) return;
      let x = z.baca(jalur(sheet)); const gaya = {}, rumus = {}, kolom = {}, akhir = AWAL + rows.length - 1, satu = n => new RegExp(`<row r="${n}".*?</row>`).exec(x)[0];
      x.replace(/<col [^>]*>/g, c => { const g = /style="(\d+)"/.exec(c), a = +/min="(\d+)"/.exec(c)[1], b = +/max="(\d+)"/.exec(c)[1]; if (g) for (let i = a; i <= b; i++) gaya[M.hurufKolom(i)] = g[1]; });
      satu(AWAL).replace(/<c r="([A-Z]+)6"([^>]*)><f>(.*?)<\/f>/g, (a, k, at, f) => { rumus[k] = [(/ s="(\d+)"/.exec(at) || [])[1], f]; });
      satu(AWAL - 1).replace(/<c r="([A-Z]+)5"[^>]*><is><t[^>]*>(.*?)<\/t>/g, (a, k, t) => { const f = fields.find(q => q.l === lepas(t)); if (f) kolom[f.x] = k; });
      const batas = +(/<conditionalFormatting sqref="A\d+:A(\d+)"/.exec(x) || [0, akhir])[1];
      const isian = fields.filter(f => !f.hitung && kolom[f.x]), terisi = new Set(isian.map(f => kolom[f.x])), urut = Object.keys(rumus).filter(k => !terisi.has(k)).map(k => [k]).concat(isian.map(f => [kolom[f.x], f])).sort((a, b) => nomorKolom(a[0]) - nomorKolom(b[0]));
      const baris = rows.map((r, i) => { const b = AWAL + i; return `<row r="${b}">${urut.map(([k, f]) => f && !(rumus[k] && M.kosong(r[f.x])) ? sel(k + b, gaya[k], nilaiSel(f, teksPilihan(f, r[f.x]), r._hilang && r._hilang[f.x])) : sel(k + b, rumus[k][0], undefined, `<f>${geser(rumus[k][1], AWAL, b)}</f>`)).join('')}</row>`; }).join('');
      let taruh = false; x = x.replace(/<row r="(\d+)".*?<\/row>/g, (a, b) => { if (+b < AWAL || +b > akhir) return a; if (taruh) return ''; taruh = true; return baris; });
      if (akhir > batas) x = x.replace(/<conditionalFormatting sqref="[^"]*"/g, a => a.split(String(batas)).join(akhir)).replace(/(<dimension ref="A1:[A-Z]+)\d+/, '$1' + akhir);
      z.tulis(jalur(sheet), x); letak[kode] = { sheet, awal:AWAL, kolom };
    });
    const terjauh = AWAL + Math.max(0, ...lembar.map(l => l.rows.length)) - 1;
    if (terjauh > JANGKAU) cetakan.lembar.forEach(n => { const x = z.baca(jalur(n)); if (x.includes('$' + JANGKAU)) z.tulis(jalur(n), x.split('$' + JANGKAU).join('$' + terjauh)); });
    const w = z.baca('xl/workbook.xml'); z.tulis('xl/workbook.xml', /<calcPr/.test(w) ? w.replace(/<calcPr[^>]*\/>/, '<calcPr calcId="191029" fullCalcOnLoad="1"/>') : w.replace('</workbook>', '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'));
    return { isi:z.simpan(), letak };
  }

  /* Data setahun satu jenis (A1 atau A2) menjadi daftar lembar: dua belas tab bulan dan tab BPA */
  const lembarSetahun = (k, t) => { const T = M.TAHUNAN[k]; return M.TAB_BULAN.map((sheet, i) => ({ kode:'b' + (i + 1), sheet, kolom:T.bulan.kolom, rows:t.bulan[i + 1] })).concat({ kode:'akhir', sheet:T.nama, kolom:T.akhir.kolom, rows:t.akhir }); };

  /* Converter DJP: satu file per jenis, berisi nilai akhir persis seperti yang masuk ke XML. */
  function djp(XLSX, cetakan, jenis, rows, p) {
    const polos = !rows.length; if (polos) rows = [{}]; // converter kosong: satu baris siap isi, rumus tarifnya tetap ada
    const z = buka(XLSX, cetakan.b64), jalur = 'xl/worksheets/sheet1.xml', a0 = cetakan.awal, akhir = a0 + rows.length - 1, f = J[jenis].f;
    let x = z.baca(jalur); const pola = {}, dari = {};
    new RegExp(`<row r="${a0}".*?</row>`).exec(x)[0].replace(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/g, (a, k, at, isi) => { pola[k] = { s:(/ s="(\d+)"/.exec(at) || [])[1], f:(/<f>(.*?)<\/f>/.exec(isi || '') || [])[1] }; return a; });
    Object.keys(cetakan.kolom).forEach(k => { dari[cetakan.kolom[k]] = k; if (!pola[cetakan.kolom[k]]) pola[cetakan.kolom[k]] = {}; });
    const urut = Object.keys(pola).sort((a, b) => nomorKolom(a) - nomorKolom(b)), bersama = {}; let si = 0;
    // Rumus TER converter panjangnya ribuan karakter; ditulis sekali lalu dirujuk baris berikutnya
    const rumus = (k, b) => { const t = pola[k].f; if (t.length < 150) return `<f>${geser(t, a0, b)}</f>`; if (k in bersama) return `<f t="shared" si="${bersama[k]}"/>`; bersama[k] = si++; return `<f t="shared" ref="${k}${b}:${k}${akhir}" si="${bersama[k]}">${geser(t, a0, b)}</f>`; };
    const baris = rows.map((r, i) => {
      const b = a0 + i, v = polos ? {} : M.lengkapi(jenis, r, p), t = polos ? null : M.tarifRumus(jenis, v);
      return `<row r="${b}">${urut.map(k => {
        const c = dari[k], q = pola[k];
        if (!c) return q.f ? sel(k + b, q.s, undefined, rumus(k, b)) : sel(k + b, q.s);
        if (polos) return q.f ? sel(k + b, q.s, undefined, rumus(k, b)) : sel(k + b, q.s);
        const isi = nilaiSel(f[c], v[c], r._hilang && r._hilang[c]);
        return c === 'Rate' && q.f && t !== null && isi === t ? sel(k + b, q.s, isi, rumus(k, b)) : sel(k + b, q.s, isi);
      }).join('')}</row>`;
    }).join('');
    x = x.replace(new RegExp(`<row r="${a0}".*?</row>`), () => baris);
    x = isiSel(x, cetakan.tin, p.hilangTin && berangka(p.tin) ? +p.tin : p.tin);
    x = x.replace(/(<dimension ref="A1:[A-Z]+)\d+/, '$1' + akhir);
    const panjang = s => s.replace(new RegExp(`\\b([A-Z]+)${a0}:([A-Z]+)\\d+`, 'g'), `$1${a0}:$2${akhir}`);
    x = x.replace(/ sqref="[^"]*"/g, a => / sqref="[A-Z]+\d+"/.test(a) ? a : panjang(a)).replace(/<xm:sqref>[^<]*/g, panjang);
    x = x.replace(/<selection [^>]*\/>/, '').replace(/ topLeftCell="[^"]*"/, '');
    z.tulis(jalur, x);
    z.tulis('xl/tables/table1.xml', z.baca('xl/tables/table1.xml').replace(/( ref="[A-Z]+\d+:[A-Z]+)\d+/g, '$1' + akhir));
    return { isi:z.simpan(), letak:{ [jenis]:{ sheet:'DATA', awal:a0, kolom:cetakan.kolom } } };
  }
  return { templat, lembarSetahun, djp };
});
