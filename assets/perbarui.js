/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Mengenali versi template Excel kita dan memindahkan isinya ke template terbaru.
   Setiap kali template berubah:
   1. naikkan M.VERSI_TEMPLATE untuk template itu (mesin.js) dan tambah satu baris di RIWAYAT di bawah;
   2. bila judul kolom diganti, simpan judul lamanya di properti dulu pada definisi kolomnya, supaya pembaca tetap mengenalinya;
   3. tambahkan template sebelumnya ke daftar LAMA di uji/uji-versi.js. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mesin.js'), require('./instansi.js'), require('./excel.js'));
  else root.Perbarui = factory(root.Mesin, root.Instansi, root.TulisExcel);
})(typeof self !== 'undefined' ? self : this, function (M, N, T) {
  'use strict';
  const { kunci, kosong } = M, KINI = M.VERSI_TEMPLATE, NAMA = { tetap:'Pegawai tetap', instansi:'Pegawai pada Instansi Pemerintah', lain:'Selain Pegawai Tetap (BP21)' }, BERKAS = { tetap:'Pegawai-Tetap', instansi:'Pegawai-pada-Instansi-Pemerintah', lain:'Selain-Pegawai-Tetap' };
  const RIWAYAT = [
    ['2.9', 'Nomor versi ditulis di sheet Mulai. Kolom Status Bukti Potong diberi keterangan Full Year, Partial, dan Annualized. Di template instansi, kolom itu menggantikan "Disetahunkan?" dan bisa diisi di tab Jumlah setahun.'],
    ['2.8', 'Instansi: satu pegawai boleh punya dua baris BPMP di bulan yang sama.'],
    ['2.7', 'Instansi: BPA1 dan BPA2 terisi dari tab Jumlah setahun saja.'],
    ['2.5', 'Template PNS, TNI, Polri diganti template Pegawai pada Instansi Pemerintah. Masa pajak dan tanggal dihapus dari sheet Mulai.'],
    ['1.6', 'Satu tab untuk setiap bulan, dengan rincian penghasilan dan PPh.'],
    ['1.5', 'Satu baris satu pegawai, dengan bruto Januari sampai Desember.'],
    ['1.0', 'Satu file untuk BPMP, A1, A2, dan BP21.']
  ];
  const TAB_KITA = new Set(['Mulai', 'A1 Pegawai Swasta', 'A2 PNS TNI Polri', 'BPMP Bulanan', M.JENIS.BP21.sheet, 'Pegawai Tetap Swasta', 'PNS TNI Polri', 'BPA1', 'BPA2', 'Catatan', N.TAB.setahun, N.TAB.akhir].concat(M.TAB_BULAN));
  const banding = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
  const teksSheet = (XLSX, ws, akhir) => { const o = []; if (!ws || !ws['!ref']) return o; const g = XLSX.utils.decode_range(ws['!ref']); for (let r = 0; r <= Math.min(g.e.r, akhir); r++) for (let c = 0; c <= g.e.c; c++) { const q = ws[XLSX.utils.encode_cell({ r, c })]; if (q && !kosong(q.v)) o.push({ r, c, v:q.v, t:q.t }); } return o; };

  /* { bentuk, untuk, versi, kira, usang }. versi = nomor yang tertulis di sheet Mulai; kira = perkiraan dari susunannya bila belum ada nomor. null = bukan template kita. */
  function versi(XLSX, wb) {
    const n = wb.SheetNames, ada = s => n.includes(s), mulai = teksSheet(XLSX, wb.Sheets.Mulai, 40), punya = t => mulai.some(q => kunci(q.v) === kunci(t)); if (!ada('Mulai') || !punya('NPWP Pemotong')) return null;
    const label = mulai.find(q => q.t === 's' && kunci(q.v) === 'versitemplate'), sebelah = label && mulai.find(q => q.r === label.r && q.c > label.c), nomor = sebelah && /^\s*v?(\d+(?:\.\d+)*)\s*$/i.exec(String(sebelah.v)), bulanan = M.TAB_BULAN.some(ada);
    const bentuk = ada(N.TAB.akhir) ? 'instansi' : bulanan && ada('BPA1') ? 'tetap' : bulanan && ada('BPA2') ? 'pns' : ada('Pegawai Tetap Swasta') || ada('PNS TNI Polri') ? 'baris' : ada('A1 Pegawai Swasta') || ada('A2 PNS TNI Polri') || ada('BPMP Bulanan') ? 'campur' : ada(M.JENIS.BP21.sheet) ? 'lain' : null; if (!bentuk) return null;
    const untuk = { instansi:'instansi', tetap:'tetap', pns:'instansi', lain:'lain' }[bentuk] || null, o = { bentuk, untuk, versi:nomor ? nomor[1] : null };
    if (!o.versi) {
      const judul = s => teksSheet(XLSX, wb.Sheets[s], 5).filter(q => q.r === 4).map(q => kunci(q.v)), urut = s => { const j = judul(s); return j.indexOf('bulanmulai') < j.indexOf('bulanterakhir'); };
      o.kira = bentuk === 'campur' ? '1.0 sampai 1.4' : bentuk === 'baris' ? '1.5' : bentuk === 'lain' ? '1.5 sampai 2.8' : bentuk === 'instansi' ? (!judul(N.TAB.setahun).includes('bulanterakhir') ? '2.5 atau 2.6' : punya('Punya 2 BPMP atau lebih') ? '2.8' : '2.7') : !urut(bentuk === 'pns' ? 'BPA2' : 'BPA1') ? '1.6 sampai 2.1' : punya('Masa Pajak (bulan)') ? '2.2 sampai 2.4' : bentuk === 'pns' ? '2.2 atau sesudahnya' : '2.5 sampai 2.8';
    }
    o.usang = !untuk || bentuk === 'pns' || !o.versi || banding(o.versi, KINI[untuk]) < 0; o.lebihBaru = !!(o.versi && untuk && banding(o.versi, KINI[untuk]) > 0); return o;
  }

  /* ---------- Membaca bentuk lama yang sudah tidak dibaca tab lain ---------- */
  const bagi2 = q => +q.toFixed(2);
  /* v1.5: satu baris per pegawai dengan bruto Januari sampai Desember dan rincian setahun */
  function bacaBaris(XLSX, wb, catat) {
    const hasil = {};
    [['A1', 'Pegawai Tetap Swasta'], ['A2', 'PNS TNI Polri']].forEach(([k, sn]) => {
      const ws = wb.Sheets[sn]; if (!ws || !ws['!ref']) return; const g = XLSX.utils.decode_range(ws['!ref']), judul = {}; for (let c = 0; c <= g.e.c; c++) { const q = ws[XLSX.utils.encode_cell({ r:4, c })]; if (q && !(kunci(q.v) in judul)) judul[kunci(q.v)] = c; }
      const T0 = M.TAHUNAN[k], J = M.JENIS[k], gaji = kunci(k === 'A1' ? 'Gaji / Pensiun setahun' : 'Gaji Pokok / Pensiun setahun'), khusus = { TaxPeriodMonthEnd:'Bulan Berhenti', SalaryPensionJhtTht:gaji, WithholdingDate:'Tanggal Pemotongan ' + k }, tarif = M.JENIS.BPMP.f.Rate, uang = J.f.SalaryPensionJhtTht;
      const kolom = J.fields.map(f => [f, judul[kunci(khusus[f.x] || f.l)]]).concat(M.BULAN.map((b, i) => [Object.assign({}, uang, { x:'b' + (i + 1) }), judul[kunci('Bruto ' + b)]]), [[Object.assign({}, tarif, { x:'_tarif' }), judul[kunci('Tarif Khusus BPMP (%)')]]]).filter(z => z[1] !== undefined), t = M.tahunBaru();
      for (let r = 5; r <= g.e.r; r++) {
        const o = {}, hilang = {}; kolom.forEach(([f, c]) => { const q = ws[XLSX.utils.encode_cell({ r, c })]; if (!q || kosong(q.v)) return; if (q.t === 'e') o[f.x] = q.w || '#ERROR'; else M.ambilSel(o, hilang, f, q); }); if (!Object.keys(o).length) continue;
        const nik = hilang.CounterpartTin ? { _hilang:{ CounterpartTin:true } } : {}, salin = (x, ke) => { const z = {}; x.forEach(a => { if (!kosong(o[a])) z[(ke || {})[a] || a] = o[a]; }); return z; }, isi = [];
        for (let m = 1; m <= 12; m++) { const v = o['b' + m]; if (kosong(v)) continue; if (+v !== 0) isi.push(m); t.bulan[m].push(Object.assign(salin(['_nama', 'CounterpartTin', 'TaxExemptOpt', 'CounterpartPosition', 'CounterpartOpt', 'CounterpartPassport', 'TaxObjectCode', 'TaxCertificate', 'IDPlaceOfBusinessActivity'], { TaxExemptOpt:'StatusTaxExemption', CounterpartPosition:'Position' }), { SalaryPensionJhtTht:v }, o.TaxCertificate === 'ETC' && !kosong(o._tarif) ? { Rate:o._tarif } : {}, nik)); }
        // Gaji setahun di v1.5 = jumlah bruto bulanan dikurangi rincian lain. Ditulis hanya bila rinciannya diisi; selain itu rumus template baru menjumlahkannya sendiri.
        const a = Object.assign(salin(J.fields.map(f => f.x)), nik), rinci = T0.komponen.filter(x => x !== 'SalaryPensionJhtTht' && !kosong(o[x])), awal = +o.TaxPeriodMonthStart || isi[0] || 1, akhir = +o.TaxPeriodMonthEnd || 12, sah = m => m >= awal && m <= akhir;
        if (rinci.length && kosong(o.SalaryPensionJhtTht) && isi.length) a.SalaryPensionJhtTht = String(bagi2(isi.filter(sah).reduce((z, m) => z + (+o['b' + m] || 0), 0) - rinci.filter(x => !(x === 'IncomeTaxBenefit' && o.GrossUpOpt === 'Yes')).reduce((z, x) => z + (+o[x] || 0), 0)));
        t.akhir.push(a);
      }
      if (t.akhir.length) { hasil[k] = t; catat.add('Bruto setiap bulan ditulis ke kolom Gaji di tab bulannya, karena versi 1.5 belum merinci penghasilan per bulan. Rincian setahunnya tetap ada di tab ' + (k === 'A1' ? 'BPA1.' : N.TAB.setahun + '.')); }
    });
    return hasil;
  }
  const salah = teks => Object.assign(new Error('teks'), { teks });
  /* v1.0 sampai 1.4: daftar BPMP, A1, dan A2 terpisah */
  function dariCampur(d, catat) {
    const bp = d.hasil.BPMP || [], a1 = d.hasil.A1 || [], a2 = d.hasil.A2 || [], semua = bp.concat(a1, a2); if (!semua.length) return {};
    const th = new Set(semua.map(r => r.TaxPeriodYear || d.p.tahun).filter(Boolean)); if (th.size > 1) throw salah(`File ini berisi beberapa tahun pajak (${[...th].sort().join(', ')}), sedangkan satu template baru hanya untuk satu tahun. Pisahkan dulu per tahun.`); if (th.size) d.p.tahun = [...th][0];
    const tanpa = bp.filter(r => !(+(r.TaxPeriodMonth || d.p.masa) >= 1 && +(r.TaxPeriodMonth || d.p.masa) <= 12)).length; if (tanpa) throw salah(`Masa Pajak ${tanpa} data BPMP belum diisi atau salah, jadi tab bulannya tidak diketahui. Isi dulu di sheet Mulai, lalu masukkan lagi.`);
    const pns = new Set(a2.map(r => r.CounterpartTin)), o = {}; [['A1', bp.filter(r => !pns.has(r.CounterpartTin)), a1], ['A2', bp.filter(r => pns.has(r.CounterpartTin)), a2]].forEach(([k, b, a]) => { if (b.length || a.length) o[k] = M.keSetahun({ BPMP:b, [k]:a }, d.p, k).data; });
    if (bp.length) catat.add('Bruto BPMP ditulis ke kolom Gaji di tab bulannya, karena versi lama belum merincinya.'); return o;
  }

  /* ---------- Menyusun template baru ---------- */
  const PAKAI_PNS = new Set(['_nama', 'CounterpartTin', 'TaxPeriodMonthStart', 'TaxPeriodMonthEnd', 'CounterpartNipNrp', 'CounterpartRank', 'PrevWhTaxSlip', 'IDPlaceOfBusinessActivity', 'WithholdingDate', 'StatusOfWithholding', 'NumberOfMonths', 'TaxObjectCode', 'TaxExemptOpt', 'CounterpartPosition', 'StatusTaxExemption', 'Position', '_pph', '_lalu', 'Gross', 'Rate', 'TaxPeriodYear', 'TaxPeriodMonth'].concat(M.TAHUNAN.A2.komponen, M.TAHUNAN.A2.kurang));
  function keInstansi(t, p, catat) {
    const buang = new Map(); [['bulan', Object.values(t.bulan).flat()], ['akhir', t.akhir]].forEach(([j, a]) => a.forEach(r => { M.TAHUNAN.A2[j].fields.forEach(f => { if (!kosong(r[f.x]) && !PAKAI_PNS.has(f.x) && !(f.x === 'WorkForSecondEmployer' && r[f.x] === 'No') && !(f.x === 'Article21IncomeTax' && +r[f.x] === 0) && !(f.x === 'TaxCertificate' && r[f.x] === 'N/A')) buang.set(f.l, (buang.get(f.l) || 0) + 1); }); }));
    if (buang.size) catat.add('Tidak ada tempatnya di template instansi, jadi tidak ikut: ' + [...buang].map(([l, n]) => `${l} (${n} isian)`).join(', ') + '.');
    catat.add('Semua pegawai ditulis berstatus PNS dan penghasilannya masuk bagian DTP. Ganti di kolom Status Kepegawaian bila ada yang TNI, Polri, atau pejabat negara.'); return N.dariPns(t, p);
  }
  const lembarnya = (k, d, p) => k === 'instansi' ? N.lembar(d, 0, '') : k === 'lain' ? [{ kode:'BP21', sheet:M.JENIS.BP21.sheet, kolom:M.JENIS.BP21.fields, rows:d }] : T.lembarSetahun('A1', d);
  /* Tanggal pemotongan di sheet Mulai versi lama berlaku untuk satu masa; di template baru tanggal ada di baris pegawainya */
  function sebarTanggal(k, d, p, catat) {
    if (k === 'lain' || !p.masa || !p.tanggal || !M.isoSah(p.tanggal) || (p.tahun && p.tanggal === M.akhirBulan(p.tahun, p.masa))) return; let n = 0;
    d.bulan[+p.masa].concat(d.akhir.filter(r => (+r.TaxPeriodMonthEnd || 12) === +p.masa)).forEach(r => { if (kosong(r.WithholdingDate)) { r.WithholdingDate = p.tanggal; n++; } }); if (n) catat.add(`Tanggal pemotongan ${p.tanggal.split('-').reverse().join('/')} dari sheet Mulai dipindah ke baris pegawai masa ${M.BULAN[p.masa - 1]}.`);
  }
  function bacaIsi(XLSX, wb, v, catat) {
    if (v.bentuk === 'instansi') { const d = N.bacaTemplate(XLSX, wb).ip; return { p:d.p, isi:{ instansi:d } }; }
    const d = M.bacaExcel(XLSX, wb), t = v.bentuk === 'baris' ? bacaBaris(XLSX, wb, catat) : v.bentuk === 'campur' ? dariCampur(d, catat) : d.tahunan || {}, isi = {};
    if (t.A1) isi.tetap = t.A1; if (t.A2) isi.instansi = keInstansi(t.A2, d.p, catat); if ((d.hasil.BP21 || []).length) isi.lain = d.hasil.BP21; return { p:d.p, isi };
  }
  const orang = (k, L) => new Set(L.filter(l => l.kode !== 'Catatan').flatMap(l => l.rows.map(r => r.CounterpartTin)).filter(Boolean)).size;
  /* Isi yang ditulis dibandingkan dengan isi yang terbaca lagi dari file baru */
  function selisih(A, B) {
    let n = 0, beda = 0; const sama = (a, b) => a === b || (!kosong(a) && !kosong(b) && !isNaN(+a) && +a === +b), berisi = l => l.rows.map(r => l.kolom.filter(f => !f.hitung && !kosong(r[f.x])).map(f => [f.x, String(r[f.x])])).filter(a => a.length);
    A.forEach(l => { const b = B.find(z => z.kode === l.kode), x = berisi(l), y = b ? berisi(b) : []; if (x.length !== y.length) beda += Math.abs(x.length - y.length); x.forEach((r, i) => { const o = Object.fromEntries(y[i] || []); r.forEach(([k, v]) => { n++; if (!sama(v, o[k])) beda++; }); }); }); return { n, beda };
  }
  /* cetakan(nama) mengembalikan template kosong terbaru. Hasil: { versi, berkas:[{ jenis, nama, isi, orang, bulan, isian, beda }], catatan } */
  async function ubah(XLSX, wb, cetakan) {
    const v = versi(XLSX, wb); if (!v) throw salah('Ini bukan template taxyapper, atau sheet Mulai-nya sudah dihapus. Converter DJP dan hasil export Coretax tidak perlu diupdate di sini, langsung impor di tab pembuat XML.');
    if (v.lebihBaru) throw salah(`Excel ini versi ${v.versi}, lebih baru dari halaman yang sedang terbuka. Muat ulang halaman ini (Ctrl + F5), lalu coba lagi.`);
    if (!v.usang) return { versi:v, berkas:[], catatan:[] };
    const catat = new Set(), { p, isi } = bacaIsi(XLSX, wb, v, catat), berkas = []; if (!Object.keys(isi).length) isi[v.untuk || 'tetap'] = v.untuk === 'lain' ? [] : v.untuk === 'instansi' ? Object.assign(N.baru(), { p }) : M.tahunBaru();
    for (const k of Object.keys(isi)) {
      sebarTanggal(k, isi[k], p, catat); const L = lembarnya(k, isi[k], p), o = T.templat(XLSX, await cetakan(k), L, Object.assign(k === 'instansi' ? { selMulai:N.selMulai(isi[k].p) } : {}, p)).isi;
      const w2 = XLSX.read(o, { type:'array' }), d2 = bacaIsi(XLSX, w2, versi(XLSX, w2), new Set()).isi[k], cek = d2 ? selisih(L, lembarnya(k, d2, p)) : { n:0, beda:orang(k, L) };
      berkas.push({ jenis:k, nama:`${BERKAS[k]}_${p.tin || 'draf'}${p.tahun ? '_' + p.tahun : ''}_v${KINI[k]}.xlsx`, judul:NAMA[k], versi:KINI[k], isi:o, orang:orang(k, L), bulan:L.filter(l => /^b\d/.test(l.kode) && l.rows.length).length, isian:cek.n, beda:cek.beda });
    }
    const tambahan = wb.SheetNames.filter(s => !TAB_KITA.has(s) && !/^(contoh|kamus|keterangan)/i.test(s)); if (tambahan.length) catat.add('Tab buatan sendiri tidak ikut: ' + tambahan.join(', ') + '. Salin sendiri bila masih perlu.');
    const kenal = new Set(['cek', 'dibuat', 'dibuatuntukmasaini', 'totalbruto', 'tarifkhususbpmp', 'bulanberhenti', 'tanggalpemotongana1', 'tanggalpemotongana2', 'gajipensiunsetahun', 'gajipokokpensiunsetahun'].concat(M.BULAN.map(b => kunci('Bruto ' + b)), N.JUDUL_CATATAN.map(kunci), Object.values(M.JENIS).flatMap(j => j.fields), Object.values(M.TAHUNAN).flatMap(j => j.bulan.kolom.concat(j.akhir.kolom)), Object.values(N.KOL).flatMap(j => j.kolom)).flatMap(f => typeof f === 'string' ? [f] : [kunci(f.l)].concat(f.dulu ? [kunci(f.dulu)] : [])));
    // Kolom bantu template hanya berisi rumus; yang dilaporkan hanya kolom yang benar-benar diketik pengguna
    const diketik = (s, c) => { const ws = wb.Sheets[s], g = XLSX.utils.decode_range(ws['!ref']); for (let r = 5; r <= g.e.r; r++) { const q = ws[XLSX.utils.encode_cell({ r, c })]; if (q && !q.f && !kosong(q.v)) return true; } return false; }, asing = new Map(); wb.SheetNames.filter(s => TAB_KITA.has(s) && s !== 'Mulai').forEach(s => teksSheet(XLSX, wb.Sheets[s], 4).filter(q => q.r === 4 && q.t === 's' && !kenal.has(kunci(q.v)) && diketik(s, q.c)).forEach(q => asing.set(String(q.v).trim(), s))); if (asing.size) catat.add('Kolom yang tidak dikenali tidak ikut: ' + [...asing].map(([j, s]) => `${j} (tab ${s})`).join(', ') + '.');
    return { versi:v, berkas, catatan:[...catat], tahun:p.tahun, tin:p.tin };
  }
  return { versi, ubah, banding, RIWAYAT, KINI, NAMA };
});
