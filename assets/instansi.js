/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Aturan dan data tab Instansi Pemerintah: penghasilan DTP dan non-DTP dalam satu pegawai.
   Dasar: Lampiran PER-11/PJ/2025 Contoh Kasus 7 dan 8, PMK 168/2023 Pasal 18 (dua instansi) serta Pasal 21 dan 22 (lebih bayar).
   DTP di sini berarti PPh ditanggung instansi (SP2D atau UP), jadi bukti potongnya tetap tanpa fasilitas. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mesin.js'));
  else root.Instansi = factory(root.Mesin);
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';
  const J = M.JENIS, kosong = M.kosong, angka = v => +v || 0, BULAN = M.BULAN, NON = ['n1', 'n2', 'n3', 'n4'], DTP = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9'], KOMP = NON.concat(DTP), KURANG = ['PensionContributionJhtThtFee', 'Zakat'];
  const STATUS = ['PPPK', 'PNS', 'TNI', 'Polri', 'Pejabat negara', 'Pegawai tetap lain'], formulir = s => s === 'PPPK' || s === 'Pegawai tetap lain' ? 'A1' : s ? 'A2' : '';
  /* Jenis penghasilan dipilih per pegawai. Bila tidak dipilih, mengikuti status kepegawaiannya. */
  const JENIS = [['campur', 'Campur'], ['dtp', 'DTP'], ['non', 'Non-DTP']], jenisBawaan = s => s === 'PPPK' ? 'campur' : s === 'Pegawai tetap lain' ? 'non' : STATUS.includes(s) ? 'dtp' : '';
  const jenis = r => kosong(r._jenis) ? jenisBawaan(r._status) : r._jenis, tertutup = r => ({ dtp:NON.concat('_np'), non:DTP.concat('_dp') })[jenis(r)] || [], lebih = r => tertutup(r).filter(x => angka(r[x]) > 0);
  const namaJenis = r => (JENIS.find(z => z[0] === jenis(r)) || [])[1] || '', pesanJenis = r => `Jenis penghasilannya ${namaJenis(r)}, tetapi bagian ${jenis(r) === 'dtp' ? 'non-DTP' : 'DTP'} terisi`, saranJenis = 'Kosongkan bagian itu, atau pilih Campur di Jenis Penghasilan.';
  const cocokkanJenis = r => { if (lebih(r).length) r._jenis = 'campur'; };
  const rp = n => 'Rp' + Number(n).toLocaleString('id-ID', { maximumFractionDigits:2 });

  /* ---------- 1. KOLOM TEMPLATE ---------- */
  const MERAH = 'C2603F', HIJAU = '4E8C76', ambil = (k, x, o) => Object.assign({}, J[k].f[x], o || {});
  const F = (x, l, t, g, h, o) => Object.assign({ x, l, t, g, h, fmt:{ uang:'Angka tanpa Rp', bulan:'Angka 1-12', tarif:'Persen', teks:'Teks', pilih:'Pilih dari daftar' }[t], eg:t === 'uang' ? '1000000' : t === 'bulan' ? '3' : '' }, o || {});
  const PG = 'Pegawai', GN = 'NON-DTP: PPh dipotong dari pegawai', GD = 'DTP: PPh ditanggung pemerintah', LL = 'Lainnya', otomatis = { hitung:1 };
  const RINCI = {
    n1:['Gaji Pokok (non-DTP)', 'Gaji pokok yang PPh-nya dipotong dari pegawai, misalnya gaji PPPK.'], n2:['Tunjangan (non-DTP)', 'Tunjangan keluarga, jabatan, pangan, dan tunjangan lain yang PPh-nya dipotong dari pegawai.'], n3:['Tukin / TPP (non-DTP)', 'Tunjangan kinerja atau TPP yang PPh-nya dipotong dari pegawai.'], n4:['Honorarium (non-DTP)', 'Honorarium yang ikut dihitung sebagai penghasilan pegawai tetap. Honorarium PNS, TNI, Polri, dan pejabat negara yang PPh-nya final dibuatkan BP21, tidak diisi di sini.'],
    d1:['Gaji Pokok (DTP)', 'Gaji pokok PNS, TNI, Polri, dan pejabat negara.'], d2:['Tunjangan Istri / Suami (DTP)', ''], d3:['Tunjangan Anak (DTP)', ''], d4:['Tunjangan Perbaikan Penghasilan (DTP)', ''], d5:['Tunjangan Struktural / Fungsional (DTP)', ''], d6:['Tunjangan Beras (DTP)', ''], d7:['Tunjangan Lain-lain (DTP)', ''], d8:['Tukin / TPP (DTP)', 'Tunjangan kinerja atau TPP yang PPh-nya ditanggung pemerintah.'], d9:['THR / Gaji Ketiga Belas (DTP)', 'Termasuk THR dan gaji ketiga belas PPPK, serta insentif lain yang PPh-nya ditanggung pemerintah.']
  };
  const komp = (a, g, w, th) => a.map(x => F(x, RINCI[x][0], 'uang', g, (RINCI[x][1] ? RINCI[x][1] + ' ' : '') + (th ? 'Jumlah setahun.' : 'Jumlah bulan ini saja.') + ' Kosong = 0.', { w }));
  const status = F('_status', 'Status Kepegawaian', 'pilih', PG, 'PPPK dan pegawai tetap lain mendapat BPA1. PNS, TNI, Polri, dan pejabat negara mendapat BPA2.', { r:1, e:STATUS.map(s => [s, s]), eg:'PPPK' });
  const orang = [ambil('BPMP', '_nama'), ambil('BPMP', 'CounterpartTin'), status, ambil('BPMP', 'StatusTaxExemption', { l:'Status PTKP' }), ambil('BPMP', 'Position')];
  const pilihJenis = F('_jenis', 'Jenis Penghasilan', 'pilih', PG, 'Otomatis menurut status: PPPK Campur; PNS, TNI, Polri, dan pejabat negara DTP; pegawai tetap lain Non-DTP. Pilih sendiri bila berbeda. DTP: bagian non-DTP harus kosong. Non-DTP: bagian DTP harus kosong.', { rumus:1, e:JENIS, eg:'Campur' });
  const kurang = th => KURANG.map(x => ambil('A1', x, { g:th ? 'Pengurang setahun' : 'Pengurang bulan ini', r:0, h:(th ? 'Jumlah setahun' : 'Jumlah bulan ini saja') + ', yang dipotong dari gaji pegawai. Bila pegawai punya bagian DTP dan non-DTP, seluruhnya mengurangi bagian non-DTP.' }));
  const kode = ambil('A1', 'TaxObjectCode', { g:LL, r:0, h:'Kosong = 21-100-01 (pegawai tetap). Pilih 21-100-02 untuk pensiunan: pengurangnya biaya pensiun, paling banyak Rp200.000 sebulan.' }), nitku = ambil('BPMP', 'IDPlaceOfBusinessActivity', { g:LL }), tanggal = ambil('BPMP', 'WithholdingDate', { g:LL });
  const bulan = [...orang, pilihJenis, ...komp(NON, GN, MERAH), F('_nb', 'Bruto Non-DTP', 'uang', GN, 'Jumlah komponen non-DTP. Menjadi satu BPMP.', { hitung:1, w:MERAH }), F('_nt', 'TER Non-DTP (%)', 'tarif', GN, 'TER untuk bruto non-DTP saja.', { hitung:1, w:MERAH }), F('_np', 'PPh Dipotong dari Pegawai', 'uang', GN, 'Bruto non-DTP dikali TER. Ketik sendiri bila PPh di BPMP yang sudah terbit berbeda.', { rumus:1, w:MERAH }),
    ...komp(DTP, GD, HIJAU), F('_db', 'Bruto DTP', 'uang', GD, 'Jumlah komponen DTP. Menjadi satu BPMP tersendiri.', { hitung:1, w:HIJAU }), F('_dt', 'TER DTP (%)', 'tarif', GD, 'TER untuk bruto DTP saja.', { hitung:1, w:HIJAU }), F('_dp', 'PPh DTP', 'uang', GD, 'Bruto DTP dikali TER, ditanggung pemerintah. Ketik sendiri bila PPh di BPMP yang sudah terbit berbeda.', { rumus:1, w:HIJAU }), ...kurang(), kode, nitku, tanggal];
  const setahun = [...orang, ambil('A2', 'CounterpartNipNrp', { g:PG }), ambil('A2', 'CounterpartRank', { g:PG }), ambil('A1', 'TaxPeriodMonthStart', { r:0, auto:1, h:'Bulan pertama bekerja di tahun ini. Kosong = Januari.' }), ambil('A1', 'TaxPeriodMonthEnd', { l:'Bulan Terakhir', g:PG, r:0, auto:1, h:'Kosong = Desember. Isi bila pegawai berhenti, pensiun, atau pindah: 3 berarti terakhir digaji bulan Maret.', eg:'3 = berhenti Maret' }), ambil('A1', 'StatusOfWithholding', { g:PG }), pilihJenis, ...komp(NON, GN, MERAH, 1), F('_nb', 'Bruto Non-DTP', 'uang', GN, 'Jumlah komponen non-DTP setahun.', { hitung:1, w:MERAH }), F('_np', 'PPh Non-DTP di BPMP Sebelumnya', 'uang', GN, 'Jumlah PPh non-DTP dari semua BPMP sebelum masa pajak terakhir. Boleh kosong: dijumlahkan dari tab bulanan, atau dilihat di Coretax dari BPMP yang sudah terbit. Hanya untuk menghitung KB/LB di file ini, tidak masuk XML.', { w:MERAH }),
    ...komp(DTP, GD, HIJAU, 1), F('_db', 'Bruto DTP', 'uang', GD, 'Jumlah komponen DTP setahun.', { hitung:1, w:HIJAU }), F('_dp', 'PPh DTP di BPMP Sebelumnya', 'uang', GD, 'Jumlah PPh DTP dari semua BPMP sebelum masa pajak terakhir. Boleh kosong: dijumlahkan dari tab bulanan, atau dilihat di Coretax dari BPMP yang sudah terbit. Hanya untuk menghitung KB/LB di file ini, tidak masuk XML.', { w:HIJAU }), ...kurang(1), kode];
  const G2 = 'Bekerja di dua instansi (isi bila Anda pembayar kedua)', GA = 'Semua penghasilan (A)', GB = 'Non-DTP saja (B)', GP = 'Bagian pegawai (non-DTP)', GG = 'Bagian pemerintah (DTP)', H = (x, l, g, h, w, t) => F(x, l, t || 'uang', g, h, { hitung:1, w });
  const akhir = [ambil('A1', 'CounterpartTin', { g:PG, rumus:1, h:'Otomatis dari tab Jumlah setahun. Bila memakai tab bulanan, salin NIK-nya ke sini.' }), ambil('A1', 'TaxPeriodMonthEnd', { l:'Bulan Terakhir', g:PG, r:0, auto:1, rumus:1, h:'Otomatis dari tab Jumlah setahun. Kosong = Desember. Isi bila pegawai berhenti, pensiun, atau pindah: 3 berarti terakhir digaji bulan Maret.', eg:'3 = berhenti Maret' }),
    ambil('A1', 'StatusOfWithholding', { g:PG, rumus:1, dulu:'Disetahunkan?' }), ambil('A2', 'CounterpartNipNrp', { g:PG, rumus:1 }), ambil('A2', 'CounterpartRank', { g:PG, rumus:1 }),
    ambil('A2', 'PrevWhTaxSlip', { g:G2, l:'Nomor BPA2 Instansi Pembayar Gaji Pokok', h:'Nomor BPA2 dari instansi yang membayar gaji pokok. Pegawai menyerahkannya bersama surat pernyataan (PMK 168/2023 Pasal 18).' }), F('_neto1', 'Penghasilan Neto di BPA2 Itu', 'uang', G2, 'Penghasilan neto di BPA2 instansi pembayar gaji pokok.', { eg:'90000000' }), F('_pph1', 'PPh Terutang di BPA2 Itu', 'uang', G2, 'PPh Pasal 21 terutang di BPA2 instansi pembayar gaji pokok. Isi 0 bila nihil.', { eg:'1350000' }),
    H('_nama', 'Nama', 'Terisi otomatis', 'Dari tab bulan terakhir.', '', 'teks'), H('_status', 'Status', 'Terisi otomatis', 'Dari tab bulan terakhir.', '', 'teks'), H('_ptkp', 'PTKP', 'Terisi otomatis', 'Dari tab bulan pertama.', '', 'teks'), H('_mulai', 'Bulan Mulai', 'Terisi otomatis', 'Bulan pertama pegawai ini muncul.', '', 'bulan'), H('_form', 'Formulir', 'Terisi otomatis', 'BPA1 atau BPA2 menurut status kepegawaian.', '', 'teks'),
    H('_ab', 'Bruto Setahun', GA, 'DTP dan non-DTP.'), H('_aj', 'Biaya Jabatan (A)', GA, '5%, paling banyak Rp500.000 sebulan. Pensiunan Rp200.000 sebulan.'), H('_iz', 'Iuran dan Zakat', GA, 'Jumlah setahun.'), H('_an', 'Neto Gabungan', GA, 'Termasuk neto dari instansi pembayar gaji pokok.'), H('_ak', 'PKP (A)', GA, 'Dibulatkan ke bawah sampai ribuan.'), H('_ap', 'PPh Terutang (A)', GA, 'Catatan A6. Sudah dikurangi PPh di BPA2 instansi pembayar gaji pokok.'),
    H('_bb', 'Bruto Non-DTP Setahun', GB, 'Hanya penghasilan non-DTP.'), H('_bj', 'Biaya Jabatan (B)', GB, ''), H('_bk', 'PKP (B)', GB, 'PTKP penuh.'), H('_bp', 'PPh Terutang Non-DTP', GP, 'Catatan A12.', MERAH), H('_bs', 'PPh Non-DTP Sebelumnya', GP, 'Catatan A13.', MERAH), H('_bl', 'KB / (LB) Pegawai', GP, 'Catatan A14. Plus: dipotong dari pegawai. Minus: dikembalikan ke pegawai.', MERAH),
    H('_dp', 'PPh Terutang DTP', GG, 'Catatan A9 = A6 dikurangi A12.', HIJAU), H('_ds', 'PPh DTP Sebelumnya', GG, 'Catatan A10.', HIJAU), H('_dl', 'KB / (LB) DTP', GG, 'Catatan A11. Minus tidak dikembalikan ke pegawai.', HIJAU), H('_jum', 'KB / (LB) Masa Terakhir', 'Hasil', 'Catatan A8.'), H('_t1', 'Tindak Lanjut ke Pegawai', 'Hasil', '', '', 'teks'), H('_t2', 'Tindak Lanjut DTP', 'Hasil', '', '', 'teks'), nitku, tanggal];
  const TAB = { setahun:'Jumlah setahun', akhir:'Hitung DTP' }, KOL = {}; Object.entries({ bulan, setahun, akhir }).forEach(([k, kolom]) => { KOL[k] = { kolom, fields:kolom.filter(f => !f.hitung), f:Object.fromEntries(kolom.map(f => [f.x, f])) }; });
  /* Isi kolom penghasilan BPA1 dan BPA2 dari komponen di atas */
  const PETA = { A1:{ SalaryPensionJhtTht:['n1', 'd1'], OtherBenefit:['n2', 'n3', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'], Honorarium:['n4'], TantiemBonusThr:['d9'] }, A2:{ SalaryPensionJhtTht:['n1', 'd1'], WifeBenefit:['d2'], ChildBenefit:['d3'], IncomeImprovementBenefit:['d4'], StructuralFunctionalBenefit:['d5'], RiceBenefit:['d6'], OtherBenefit:['n2', 'd7'], OtherRegularIncome:['n3', 'n4', 'd8', 'd9'] } };

  /* ---------- 2. DATA DAN HITUNGAN ---------- */
  const baru = () => ({ p:{ tin:'', nitku:'', tahun:'', masa:'', tanggal:'', ket:{} }, bulan:Object.fromEntries(BULAN.map((_, i) => [i + 1, []])), setahun:[], akhir:[], nomor:{} });
  const adaIsi = ip => ip.setahun.length + ip.akhir.length + Object.values(ip.bulan).reduce((n, a) => n + a.length, 0) > 0;
  const jumlah = (r, a) => +a.reduce((t, x) => t + angka(r[x]), 0).toFixed(2);
  const bulanan = (r, dtp, dipakai) => { const g = jumlah(r, dtp ? DTP : NON), t = g > 0 ? M.tarifTer(r.StatusTaxExemption, g) : null, k = r[dtp ? '_dp' : '_np']; return { bruto:g, tarif:t, pph:dipakai === false ? null : !kosong(k) && !isNaN(+k) ? +k : g ? t === null ? null : Math.round(+(g * t / 100).toFixed(4)) : 0 }; };
  /* Masa pajak terakhir. o: nb, db, kurang, mulai, akhir, ptkp, kode, disetahunkan, neto1, pph1, ns, ds */
  function hitung(o) {
    const pt = M.PTKP_RP[o.ptkp], n = o.akhir - o.mulai + 1; if (pt === undefined || !(n > 0)) return null;
    const f = o.disetahunkan ? 12 / n : 1, batas = n * (o.kode === '21-100-02' ? 2e5 : 5e5), biaya = b => Math.round(Math.min(b * 0.05, batas)), pkp = net => Math.floor(+(Math.max(0, net * f - pt) / 1000).toFixed(6)) * 1000, pph = k => Math.round(M.pasal17(k) / f);
    const ab = +(o.nb + o.db).toFixed(2), aj = biaya(ab), an = ab - aj - o.kurang + (o.neto1 || 0), ak = pkp(an), kotor = pph(ak), ap = kotor - (o.pph1 || 0), bj = biaya(o.nb), bk = pkp(o.nb - bj - o.kurang), bp = pph(bk);
    const ada = v => v !== null && v !== undefined, bl = ada(o.ns) ? bp - o.ns : null, dp = ap - bp, dl = ada(o.ds) ? dp - o.ds : null;
    return { ab, aj, iz:o.kurang, neto1:o.neto1 || 0, an, ptkp:pt, ak, kotor, pph1:o.pph1 || 0, ap, bb:o.nb, bj, bk, bp, bs:o.ns, bl, dp, ds:o.ds, dl, jum:bl === null || dl === null ? null : bl + dl };
  }
  const bulanTerakhir = r => !r || kosong(r.TaxPeriodMonthEnd) ? 12 : /^\d+$/.test(r.TaxPeriodMonthEnd) && +r.TaxPeriodMonthEnd >= 1 && +r.TaxPeriodMonthEnd <= 12 ? +r.TaxPeriodMonthEnd : 0;
  const namaBulan = a => a.map(i => BULAN[i - 1]).join(', ');
  /* Semua NIK beserta barisnya di setiap tab. Di tab bulanan satu NIK boleh beberapa baris (satu baris per BPMP): bulan = baris pertama, rinci = semua barisnya. */
  function peta(ip) {
    const P = new Map(), dari = n => { if (!P.has(n)) P.set(n, { nik:n, bulan:{}, rinci:{}, setahun:null, akhir:null, ganda:[] }); return P.get(n); };
    for (let m = 1; m <= 12; m++) ip.bulan[m].forEach(r => { if (!r.CounterpartTin) return; const q = dari(r.CounterpartTin); if (!q.bulan[m]) { q.bulan[m] = r; q.rinci[m] = []; } q.rinci[m].push(r); });
    ip.setahun.forEach(r => { if (r.CounterpartTin) { const q = dari(r.CounterpartTin); if (q.setahun) q.ganda.push(r); else q.setahun = r; } }); ip.akhir.forEach(r => { if (r.CounterpartTin) { const q = dari(r.CounterpartTin); if (q.akhir) q.ganda.push(r); else q.akhir = r; } });
    return P;
  }
  const temuan = (lv, f, m, s) => ({ lv, f, m, s:s || '', fix:null }), selBaris = (r, f, x) => r && r._asal ? Object.assign({}, r._asal, { kolom:Object.assign({}, r._asal.kolom, f && x ? { [f]:r._asal.kolom[x] } : {}) }) : undefined;
  /* Daftar bukti potong satu masa pajak. bulanan = satu entri per pegawai; bpmp dan A1/A2 = satu entri per bukti potong. */
  function turunkan(ip, m) {
    const P = peta(ip), h = { bulanan:[], akhir:[], BPMP:[], A1:[], A2:[], belum:[] };
    ip.bulan[m].forEach(r => {
      const q = P.get(r.CounterpartTin), e = q ? bulanTerakhir(q.akhir) : 12, terakhir = m === 12 ? !(e && e < 12) : e === m; if (terakhir && q) return;
      const cek = [], n = bulanan(r), d = bulanan(r, true), jadi = [];
      const xs = lebih(r); if (xs.length) cek.push(temuan('e', xs[0], pesanJenis(r) + '.', saranJenis)); if (!kosong(r._jenis) && !JENIS.some(z => z[0] === r._jenis)) cek.push(temuan('e', '_jenis', `Jenis Penghasilan "${r._jenis}" tidak dikenal.`, 'Pilih Campur, DTP, atau Non-DTP.'));
      if (!r._status) cek.push(temuan('e', '_status', 'Status kepegawaian belum diisi.', 'Status menentukan BPA1 atau BPA2 di masa terakhirnya.')); else if (!STATUS.includes(r._status)) cek.push(temuan('e', '_status', `Status kepegawaian "${r._status}" tidak dikenal.`, 'Pilih dari daftar.'));
      if (r._status === 'PPPK' && r._jenis !== 'dtp' && angka(r.d1) > 0) cek.push(temuan('w', 'd1', 'Gaji pokok PPPK diisi di bagian DTP.', 'PPh atas gaji PPPK umumnya dipotong dari pegawai (PMK 202/PMK.05/2020), jadi biasanya masuk non-DTP.'));
      if (e && e < m) cek.push(temuan('w', 'CounterpartTin', 'Bulan Terakhirnya ' + BULAN[e - 1] + ', tetapi masih ada penghasilan di ' + BULAN[m - 1] + '.', 'Perbaiki Bulan Terakhir di tab Hitung DTP, atau hapus pegawai ini dari ' + BULAN[m - 1] + '.'));
      const buruk = KOMP.concat('_np', '_dp', KURANG).find(x => !kosong(r[x]) && !(+r[x] >= 0)); if (buruk) cek.push(temuan('e', buruk, `${KOL.bulan.f[buruk].l} "${r[buruk]}" bukan angka yang sah.`, 'Isi angka 0 atau lebih, tanpa Rp.'));
      const buat = (b, z, x) => { const o = { _nama:r._nama, CounterpartTin:r.CounterpartTin, StatusTaxExemption:r.StatusTaxExemption, Position:r.Position, TaxObjectCode:r.TaxObjectCode, IDPlaceOfBusinessActivity:r.IDPlaceOfBusinessActivity, WithholdingDate:r.WithholdingDate, TaxPeriodMonth:String(m), Gross:String(z.bruto || ''), _bagian:b, _sumber:r, _cek:cek, _hilang:r._hilang, _asal:selBaris(r, 'Gross', x) }; jadi.push(o); h.BPMP.push(o); };
      if (n.bruto || (!d.bruto && jenis(r) !== 'dtp')) buat('non', n, 'n1'); if (d.bruto || !jadi.length) buat('dtp', d, 'd1');
      h.bulanan.push({ r, non:n, dtp:d, jadi });
    });
    P.forEach((q, nik) => {
      const e = bulanTerakhir(q.akhir), w = q.akhir || {}, s = q.setahun; if (e ? e !== m || (!q.akhir && !q.bulan[12] && !s) : m !== 12) return;
      const ak = e || 12, bl = Object.keys(q.bulan).map(Number), pakai = s && jumlah(s, KOMP) > 0, mulai = s && +s.TaxPeriodMonthStart >= 1 ? +s.TaxPeriodMonthStart : pakai ? 1 : bl[0] || 1, dalam = bl.filter(i => i >= mulai && i <= ak), baris = dalam.flatMap(i => q.rinci[i]), semua = baris.concat(s ? [s] : []), balik = semua.slice().reverse(), awal = x => (semua.find(r => !kosong(r[x])) || {})[x] || '', ujung = x => (balik.find(r => !kosong(r[x])) || {})[x] || '';
      const T = {}; KOMP.concat(KURANG).forEach(x => { T[x] = +(pakai ? angka(s[x]) : baris.reduce((t, r) => t + angka(r[x]), 0)).toFixed(2); });
      const lalu = dtp => { const k = s && s[dtp ? '_dp' : '_np']; if (!kosong(k)) return +k; if (!jumlah(T, dtp ? DTP : NON)) return 0; const a = dalam.filter(i => i < ak); if (pakai && a.length < ak - mulai) return null; return a.flatMap(i => q.rinci[i]).reduce((t, r) => { const z = bulanan(r, dtp).pph; return t === null || z === null ? null : t + z; }, 0); };
      const st = ujung('_status'), k = formulir(st) || 'A2', disetahunkan = w.StatusOfWithholding === 'Annualized', dua = !kosong(w._neto1) || !kosong(w._pph1), nb = jumlah(T, NON), db = jumlah(T, DTP), kd = ujung('TaxObjectCode'), cek = [];
      const H = hitung({ nb, db, kurang:T.PensionContributionJhtThtFee + T.Zakat, mulai, akhir:ak, ptkp:awal('StatusTaxExemption'), kode:kd, disetahunkan, neto1:angka(w._neto1), pph1:angka(w._pph1), ns:lalu(false), ds:lalu(true) });
      const tambah = (...a) => cek.push(temuan(...a));
      if (q.ganda.length) tambah('e', 'CounterpartTin', 'NIK ini ada lebih dari sekali di tab yang sama.', 'Di tab Jumlah setahun dan Hitung DTP, satu pegawai cukup satu baris.');
      if (!formulir(st)) tambah('e', '_status', 'Status kepegawaian belum diisi.', 'Status menentukan BPA1 atau BPA2.');
      const salahJenis = Object.keys(q.bulan).map(Number).filter(i => q.rinci[i].some(r => lebih(r).length)), diSetahun = s && lebih(s).length; if (salahJenis.length || diSetahun) tambah('e', 'SalaryPensionJhtTht', `${pesanJenis(salahJenis.length ? q.rinci[salahJenis[0]].find(r => lebih(r).length) : s)} di ${[salahJenis.length && namaBulan(salahJenis), diSetahun && 'Jumlah setahun'].filter(Boolean).join(' dan ')}.`, saranJenis);
      const bolong = []; for (let i = mulai; i <= ak; i++) if (!q.bulan[i]) bolong.push(i);
      if (!semua.length) tambah('e', 'SalaryPensionJhtTht', 'NIK ini tidak ada di tab bulanan.', 'Isi penghasilannya di tab bulanan, atau di tab Jumlah setahun.'); else if (semua.every(r => KOMP.every(x => kosong(r[x])))) tambah('e', 'SalaryPensionJhtTht', 'Penghasilannya belum diisi.', 'Isi jumlah setahunnya di tab Jumlah setahun, atau rinciannya di tab bulanan.'); else if (!pakai && bolong.length) tambah('w', 'SalaryPensionJhtTht', 'Pegawai ini tidak ada di ' + namaBulan(bolong) + '.', 'Bila bulan itu ada penghasilannya, isi dulu tab bulannya, atau isi tab Jumlah setahun.');
      if (pakai && baris.length) { const a = +baris.reduce((t, r) => t + jumlah(r, NON), 0).toFixed(2), b = +baris.reduce((t, r) => t + jumlah(r, DTP), 0).toFixed(2), beda = (x, y) => bolong.length ? x < y - 1 : Math.abs(x - y) >= 1; if (beda(nb, a) || beda(db, b)) tambah('w', 'SalaryPensionJhtTht', `Jumlah setahun tidak cocok dengan tab bulanan. Non-DTP ${rp(nb)} dan ${rp(a)}, DTP ${rp(db)} dan ${rp(b)}.`, 'Periksa pembagian DTP dan non-DTP di Jumlah setahun.'); }
      const luar = bl.filter(i => i < mulai || i > ak); if (luar.length) tambah('w', 'TaxPeriodMonthEnd', 'Ada penghasilan di ' + namaBulan(luar) + ', di luar masa kerjanya.', 'Angka itu tidak ikut dihitung.');
      if (pakai && kosong(s.TaxPeriodMonthStart) && bl[0] > 1) tambah('w', 'TaxPeriodMonthStart', `Bulan Mulai kosong, jadi dihitung sejak Januari, padahal tab bulanannya baru terisi mulai ${BULAN[bl[0] - 1]}.`, 'Bila pegawai baru masuk di tengah tahun, isi Bulan Mulai di tab Jumlah setahun.');
      if (dua) { if (k !== 'A2') tambah('e', 'PrevWhTaxSlip', 'Penggabungan dua instansi hanya untuk PNS, TNI, Polri, dan pejabat negara.', 'Dasarnya PMK 168/2023 Pasal 18. Kosongkan kolom dua instansi.'); if (nb > 0) tambah('e', 'PrevWhTaxSlip', 'Penggabungan dua instansi hanya berlaku bila seluruh PPh-nya DTP, sedangkan pegawai ini punya penghasilan non-DTP.', 'Dasarnya PMK 168/2023 Pasal 18. Periksa pembagian penghasilannya.'); if (kosong(w.PrevWhTaxSlip)) tambah('e', 'PrevWhTaxSlip', 'Nomor BPA2 instansi pembayar gaji pokok belum diisi.', 'Coretax memakai nomor itu untuk mengambil penghasilan netonya.'); if (disetahunkan) tambah('e', 'StatusOfWithholding', 'Dua instansi dan Disetahunkan belum bisa dihitung bersamaan.', 'Hitung pegawai ini secara manual.'); if (kosong(w._neto1) || kosong(w._pph1)) tambah('e', 'PrevWhTaxSlip', 'Neto atau PPh terutang di BPA2 instansi pembayar gaji pokok belum diisi.', 'Isi keduanya. PPh nihil ditulis 0.'); }
      else if (!kosong(w.PrevWhTaxSlip)) tambah('w', 'PrevWhTaxSlip', 'Nomor BPA2 lain terisi, tetapi neto dan PPh-nya kosong, jadi belum ikut dihitung di sini.', 'Isi neto dan PPh terutang dari BPA2 itu.');
      const o = { _nama:ujung('_nama'), CounterpartTin:nik, TaxExemptOpt:awal('StatusTaxExemption'), CounterpartPosition:ujung('Position'), TaxObjectCode:kd, TaxPeriodMonthStart:String(mulai), TaxPeriodMonthEnd:String(ak), StatusOfWithholding:w.StatusOfWithholding || '', PrevWhTaxSlip:w.PrevWhTaxSlip || '', WorkForSecondEmployer:dua ? 'Yes' : '', IDPlaceOfBusinessActivity:w.IDPlaceOfBusinessActivity || ujung('IDPlaceOfBusinessActivity'), WithholdingDate:w.WithholdingDate || (q.bulan[ak] || {}).WithholdingDate || '', ...Object.fromEntries(KURANG.map(x => [x, String(T[x])])) };
      if (k === 'A2') { o.CounterpartNipNrp = w.CounterpartNipNrp || ''; o.CounterpartRank = w.CounterpartRank || ''; } Object.keys(PETA[k]).forEach(x => { o[x] = String(jumlah(T, PETA[k][x])); });
      const as = q.akhir || q.bulan[ak] || s; o._asal = as && as._asal && Object.assign({}, as._asal); o._hilang = Object.assign({}, w._hilang, (semua.find(r => r._hilang && r._hilang.CounterpartTin) || {})._hilang ? { CounterpartTin:true } : {}); if (!Object.keys(o._hilang).length) delete o._hilang;
      o._cek = cek; o._cekUntuk = o.SalaryPensionJhtTht + '|' + o.TaxPeriodMonthStart + '|' + o.TaxPeriodMonthEnd; h[k].push(o); h.akhir.push({ nik, k, o, q, T, H, status:st, dua });
    });
    const kini = new Set(ip.bulan[m].map(r => r.CounterpartTin)); if (m > 1) h.belum = ip.bulan[m - 1].filter(r => r.CounterpartTin && P.get(r.CounterpartTin).bulan[m - 1] === r && !kini.has(r.CounterpartTin) && !(P.get(r.CounterpartTin).akhir && bulanTerakhir(P.get(r.CounterpartTin).akhir) <= m));
    return h;
  }
  const jumlahMasa = (ip, m) => { const h = turunkan(ip, m); return { BPMP:h.BPMP.length, A1:h.A1.length, A2:h.A2.length }; };
  /* Catatan pemotongan DTP dan non-DTP, format Lampiran PER-11/PJ/2025 (A1 sampai A14) */
  const JUDUL_CATATAN = ['A1 No', 'A2 NIK/NPWP', 'A3 Nama', 'A4 Nomor Bukti Potong', 'A5 Tanggal', 'A6 PPh Terutang Setahun', 'A7 Kredit Pajak s.d. Masa Sebelumnya', 'A8 KB/(LB) Masa Pajak Terakhir', 'A9 PPh Terutang DTP', 'A10 Kredit Pajak DTP', 'A11 KB/(LB) DTP', 'A12 PPh Terutang Non-DTP', 'A13 Kredit Pajak Non-DTP', 'A14 KB/(LB) Non-DTP'];
  const catatan = (z, i) => { const H = z.H || {}, j = H.bs === null || H.ds === null ? null : H.bs + H.ds; return [i + 1, z.nik, z.o._nama, '', z.o.WithholdingDate, H.ap, j, H.jum, H.dp, H.ds, H.dl, H.bp, H.bs, H.bl]; };

  /* ---------- 3. MASUK DARI EXCEL ---------- */
  /* Kolom ini ada di Jumlah setahun dan di Hitung DTP. Di halaman web disimpan di satu tempat (akhir); yang diketik di Hitung DTP menang. */
  const BERSAMA = ['TaxPeriodMonthEnd', 'StatusOfWithholding', 'CounterpartNipNrp', 'CounterpartRank'], adaLain = r => Object.keys(r).some(x => x !== 'CounterpartTin' && x !== '_asal' && x !== '_hilang' && !kosong(r[x]));
  const pindahBersama = (dari, ke) => { BERSAMA.forEach(x => { if (kosong(dari[x]) || !kosong(ke[x])) return; ke[x] = dari[x]; if (dari._hilang && dari._hilang[x]) ke._hilang = Object.assign({}, ke._hilang, { [x]:true }); }); return ke; };
  function satukanAkhir(ip) {
    ip.setahun.forEach(s => { if (!s.CounterpartTin || BERSAMA.every(x => kosong(s[x]))) return; let w = ip.akhir.find(r => r.CounterpartTin === s.CounterpartTin); if (!w) { w = bawa(s, Object.assign({ CounterpartTin:s.CounterpartTin }, asalBaru(s))); ip.akhir.push(w); } pindahBersama(s, w); BERSAMA.forEach(x => { delete s[x]; if (s._hilang) delete s._hilang[x]; }); });
  }
  const RUMUS = /^IF\(\$?[A-Z]+\d+="","",/;
  /* Nomor bukti potong dan tanggal yang diketik di tab Catatan, disimpan per NIK supaya tidak hilang saat Excel disimpan lagi.
     File yang belum pernah dibuka di Excel tidak punya nilai rumus, jadi NIK-nya dilihat dari baris yang sama di tab sumbernya (nikDi). */
  const KC = [{ x:'c3', l:JUDUL_CATATAN[3], t:'teks' }, { x:'c4', l:JUDUL_CATATAN[4], t:'tanggal' }];
  function bacaCatatan(XLSX, ws, nomor, nikDi) {
    if (!ws || !ws['!ref']) return; const g = XLSX.utils.decode_range(ws['!ref']), sel = (r, c) => ws[XLSX.utils.encode_cell({ r, c })], judul = {}; for (let c = 0; c <= g.e.c; c++) { const q = sel(4, c); if (q) judul[M.kunci(q.v)] = c; }
    const n = judul[M.kunci(JUDUL_CATATAN[1])]; if (n === undefined) return;
    for (let r = 5; r <= g.e.r; r++) { const z = sel(r, n), k = z && !kosong(z.v) ? M.normal({ t:'nik' }, z.v) : nikDi[r + 1], o = {}; if (!k) continue; KC.forEach(f => { const q = sel(r, judul[M.kunci(f.l)]); if (q && !q.f && !kosong(q.v) && q.t !== 'e') M.ambilSel(o, {}, f, q); }); if (Object.keys(o).length) nomor[k] = o; }
  }
  function bacaTemplate(XLSX, wb) {
    const ip = baru(), info = [], kepala = { npwppemotong:['tin', 'nik'], idtkupemotong:['nitku', 'nitku'], tahunpajak:['tahun', 'tahun'], masapajakbulan:['masa', 'bulan'], tanggalpemotongan:['tanggal', 'tanggal'] };
    const isi = (ws, sn, j, tuju) => {
      const rg = XLSX.utils.decode_range(ws['!ref']), sel = (r, c) => ws[XLSX.utils.encode_cell({ r, c })]; let r0 = -1, judul = {};
      for (let r = 0; r <= Math.min(rg.e.r, 15) && r0 < 0; r++) { const g = {}; for (let c = 0; c <= rg.e.c; c++) { const q = sel(r, c); if (q && q.t === 's') { const n = M.kunci(q.v); if (!(n in g)) g[n] = c; } } if (j.fields.filter(f => M.kunci(f.l) in g).length >= Math.min(5, j.fields.length)) { r0 = r; judul = g; } }
      if (r0 < 0) { info.push({ sheet:sn, takAda:['semua judul kolom'] }); return; }
      const kolom = {}, letak = {}; j.kolom.forEach(f => { const c = judul[M.kunci(f.l)] !== undefined ? judul[M.kunci(f.l)] : f.dulu && judul[M.kunci(f.dulu)]; if (c !== undefined) { letak[f.x] = c; kolom[f.x] = M.hurufKolom(c + 1); } }); let n = 0;
      for (let r = r0 + 1; r <= rg.e.r; r++) {
        const row = {}, hilang = {}; let ada = 0;
        j.fields.forEach(f => { if (!(f.x in letak)) return; const q = sel(r, letak[f.x]); if (!q || kosong(q.v) || (f.rumus && q.f && RUMUS.test(q.f)) || (q.f && +q.v === 0)) return; if (q.t === 'e') row[f.x] = q.w || '#ERROR'; else M.ambilSel(row, hilang, f, q); ada++; });
        if (!ada) continue; if (Object.keys(hilang).length) row._hilang = hilang; row._asal = { sheet:sn, baris:r + 1, kolom }; tuju.push(row); n++;
      }
      info.push({ sheet:sn, jumlah:n, takAda:j.fields.filter(f => !(f.x in letak) && !(j === KOL.setahun && BERSAMA.includes(f.x))).map(f => f.l) }); // template sebelum v2.7 belum punya kolom BERSAMA di Jumlah setahun
    };
    const mulai = wb.Sheets.Mulai; if (mulai && mulai['!ref']) { const rg = XLSX.utils.decode_range(mulai['!ref']); for (let r = 0; r <= Math.min(rg.e.r, 40); r++) for (let c = 0; c < rg.e.c; c++) { const q = mulai[XLSX.utils.encode_cell({ r, c })], k = q && q.t === 's' && kepala[M.kunci(q.v)], v = k && mulai[XLSX.utils.encode_cell({ r, c:c + 1 })]; if (!k || !v || kosong(v.v)) continue; if (k[0] === 'nitku' && v.t === 'n') continue; ip.p[k[0]] = M.normal({ t:k[1] }, v.v); if (k[0] === 'tin' && v.t === 'n' && /^\d{15}0$/.test(ip.p.tin)) ip.p.hilangTin = true; } }
    if (mulai && mulai['!ref']) { const rg = XLSX.utils.decode_range(mulai['!ref']); for (let r = 0; r <= Math.min(rg.e.r, 40); r++) { const s = c => mulai[XLSX.utils.encode_cell({ r, c })], i = M.TAB_BULAN.indexOf((s(1) || {}).v), k = s(7); if (i >= 0 && k && !kosong(k.v)) ip.p.ket[i + 1] = String(k.v).trim(); } }
    M.TAB_BULAN.forEach((sn, i) => { if (wb.Sheets[sn] && wb.Sheets[sn]['!ref']) isi(wb.Sheets[sn], sn, KOL.bulan, ip.bulan[i + 1]); else info.push({ sheet:sn, hilang:true }); });
    ['setahun', 'akhir'].forEach(k => { const sn = TAB[k]; if (wb.Sheets[sn] && wb.Sheets[sn]['!ref']) isi(wb.Sheets[sn], sn, KOL[k], ip[k]); });
    const nikDi = {}; ip.setahun.concat(ip.akhir).forEach(r => { if (r.CounterpartTin) nikDi[r._asal.baris] = r.CounterpartTin; });
    // NIK yang ditarik rumus dari Jumlah setahun dilepas bila tidak ada isian lain di barisnya, atau sudah diketik di baris lain
    const oto = r => { const q = wb.Sheets[TAB.akhir][r._asal.kolom.CounterpartTin + r._asal.baris]; return !!(q && q.f); }, ketik = new Set(ip.akhir.filter(r => !oto(r)).map(r => r.CounterpartTin)); ip.akhir = ip.akhir.filter(r => !oto(r) || (adaLain(r) && !ketik.has(r.CounterpartTin)));
    satukanAkhir(ip); bacaCatatan(XLSX, wb.Sheets.Catatan, ip.nomor, nikDi);
    return { ip, info };
  }
  const bawa = (r, o) => { if (r._hilang && r._hilang.CounterpartTin) o._hilang = { CounterpartTin:true }; return o; }, asalBaru = (r, t) => r._asal && { _asal:Object.assign({}, r._asal, { kolom:Object.assign({}, r._asal.kolom, t) }) };
  /* Template PNS, TNI, Polri: semua penghasilannya DTP */
  const DARI_A2 = { SalaryPensionJhtTht:'d1', WifeBenefit:'d2', ChildBenefit:'d3', IncomeImprovementBenefit:'d4', StructuralFunctionalBenefit:'d5', RiceBenefit:'d6', OtherBenefit:'d7', OtherRegularIncome:'d8' }, DARI_A1 = { SalaryPensionJhtTht:'n1', OtherBenefit:'n2', IncomeTaxBenefit:'n2', InsurancePaidByEmployer:'n2', Natura:'n2', Honorarium:'n4', TantiemBonusThr:'d9' };
  const pindah = (r, peta, o) => { Object.keys(peta).forEach(x => { if (kosong(r[x])) return; const y = peta[x]; o[y] = kosong(o[y]) || isNaN(+o[y]) ? r[x] : String(+(+o[y] + angka(r[x])).toFixed(2)); }); return o; }, salin = (r, xs, o) => { xs.forEach(x => { if (!kosong(r[x])) o[x] = r[x]; }); return o; };
  function dariPns(t, p) {
    const ip = baru(); Object.assign(ip.p, p);
    for (let m = 1; m <= 12; m++) ip.bulan[m] = t.bulan[m].map(r => bawa(r, Object.assign(pindah(r, DARI_A2, salin(r, ['_nama', 'CounterpartTin', 'StatusTaxExemption', 'Position', 'TaxObjectCode', 'IDPlaceOfBusinessActivity', 'WithholdingDate', ...KURANG], { _status:'PNS' })), kosong(r._pph) ? {} : { _dp:r._pph }, asalBaru(r, { d1:r._asal && r._asal.kolom.SalaryPensionJhtTht }))));
    t.akhir.forEach(r => {
      ip.akhir.push(bawa(r, Object.assign(salin(r, ['CounterpartTin', 'TaxPeriodMonthEnd', 'CounterpartNipNrp', 'CounterpartRank', 'PrevWhTaxSlip', 'IDPlaceOfBusinessActivity', 'WithholdingDate'], /^(Annualized|PartialYear)$/.test(r.StatusOfWithholding) ? { StatusOfWithholding:r.StatusOfWithholding } : {}), asalBaru(r))));
      const lalu = !kosong(r._lalu) ? r._lalu : '', diketik = Object.keys(DARI_A2).some(x => !kosong(r[x])); if (!diketik && !lalu && kosong(r.TaxPeriodMonthStart)) return;
      ip.setahun.push(bawa(r, Object.assign(pindah(r, DARI_A2, salin(r, ['_nama', 'CounterpartTin', 'TaxPeriodMonthStart', 'TaxObjectCode', ...KURANG], { _status:'PNS', StatusTaxExemption:r.TaxExemptOpt || '', Position:r.CounterpartPosition || '' })), lalu ? { _dp:lalu, _np:'0' } : {})));
    });
    return ip;
  }
  /* Converter DJP tidak memuat status kepegawaian maupun tanda DTP, jadi keduanya dipilih pengguna.
     bagian: 'non', 'dtp', atau 'urut' (NIK yang muncul dua kali: baris pertama non-DTP, baris kedua DTP) */
  function tebak(nama, hasil) {
    const n = {}, b = (hasil.BPMP || []), k = kd => kd + '|'; b.forEach(r => { const i = k(r.TaxPeriodMonth) + r.CounterpartTin; n[i] = (n[i] || 0) + 1; });
    const s = nama.toLowerCase(), pns = (hasil.A2 || []).length > 0; return { status:pns ? 'PNS' : 'PPPK', bagian:Object.values(n).some(q => q > 1) ? 'urut' : /non[\s_-]*dtp/.test(s) ? 'non' : /dtp/.test(s) ? 'dtp' : '' };
  }
  function dariDjp(ip, hasil, p, pilih, catat) {
    const dtp0 = pilih.bagian || (formulir(pilih.status) === 'A2' ? 'dtp' : 'non'), kenal = {}, lihat = {}; peta(ip).forEach((q, n) => { const r = Object.values(q.bulan)[0] || q.setahun; if (r && r._status) kenal[n] = r._status; });
    (hasil.A1 || []).forEach(r => { kenal[r.CounterpartTin] = formulir(kenal[r.CounterpartTin]) === 'A1' ? kenal[r.CounterpartTin] : formulir(pilih.status) === 'A1' ? pilih.status : 'PPPK'; }); (hasil.A2 || []).forEach(r => { kenal[r.CounterpartTin] = formulir(kenal[r.CounterpartTin]) === 'A2' ? kenal[r.CounterpartTin] : formulir(pilih.status) === 'A2' ? pilih.status : 'PNS'; });
    const lepas = (x, t) => { catat[t] = (catat[t] || 0) + 1; }; let n = 0;
    const periksaLain = r => { if (r.CounterpartOpt === 'Foreign') lepas(r, 'Kewarganegaraan asing dan nomor paspor tidak ikut dibaca'); if (!kosong(r.TaxCertificate) && r.TaxCertificate !== 'N/A') lepas(r, 'Fasilitas pajak diganti menjadi tanpa fasilitas'); if (r.GrossUpOpt === 'Yes') lepas(r, 'Opsi gross-up tidak ikut dibaca'); if (['IncomeTaxBenefit', 'InsurancePaidByEmployer', 'Natura'].some(x => angka(r[x]) > 0)) lepas(r, 'Tunjangan PPh, premi asuransi, dan natura digabung ke Tunjangan (non-DTP)'); if (angka(r.Article21IncomeTax) > 0) lepas(r, 'Kolom PPh telah dipotong tidak ikut dibaca, karena dihitung ulang dari BPMP'); };
    (hasil.BPMP || []).forEach(r => {
      const m = +(r.TaxPeriodMonth || p.masa), nik = r.CounterpartTin || ''; if (!ip.bulan[m]) { lepas(r, 'BPMP tanpa masa pajak tidak ikut dibaca'); return; }
      const i = m + '|' + nik; lihat[i] = (lihat[i] || 0) + 1; const st = kenal[nik] || pilih.status, dtp = dtp0 === 'urut' ? lihat[i] === 2 : dtp0 === 'dtp', x = dtp ? st === 'PPPK' ? 'd9' : 'd1' : 'n1', isiB = o => jumlah(o, dtp ? DTP : NON) > 0;
      let o = lihat[i] > 1 ? null : ip.bulan[m].find(q => nik && q.CounterpartTin === nik && !isiB(q)); if (!o) { o = Object.assign(salin(r, ['CounterpartTin', 'StatusTaxExemption', 'Position', 'TaxObjectCode', 'WithholdingDate'], { _status:st }), asalBaru(r, { n1:r._asal && r._asal.kolom.Gross, d1:r._asal && r._asal.kolom.Gross })); if (!o.WithholdingDate && p.tanggal) o.WithholdingDate = p.tanggal; if (r.IDPlaceOfBusinessActivity && r.IDPlaceOfBusinessActivity !== p.tin + '000000') o.IDPlaceOfBusinessActivity = r.IDPlaceOfBusinessActivity; ip.bulan[m].push(bawa(r, o)); }
      o[x] = r.Gross || ''; periksaLain(r); n++;
    });
    ['A1', 'A2'].forEach(k => (hasil[k] || []).forEach(r => {
      const o = pindah(r, k === 'A1' ? DARI_A1 : DARI_A2, salin(r, ['CounterpartTin', 'TaxPeriodMonthStart', 'TaxObjectCode', ...KURANG], { _status:kenal[r.CounterpartTin] || pilih.status, StatusTaxExemption:r.TaxExemptOpt || '', Position:r.CounterpartPosition || '' }));
      ip.setahun.push(bawa(r, Object.assign(o, asalBaru(r)))); const a = Object.assign(salin(r, ['CounterpartTin', 'CounterpartNipNrp', 'CounterpartRank', 'PrevWhTaxSlip', 'WithholdingDate'], /^(Annualized|PartialYear)$/.test(r.StatusOfWithholding) ? { StatusOfWithholding:r.StatusOfWithholding } : {}), asalBaru(r)); if (+r.TaxPeriodMonthEnd !== 12) a.TaxPeriodMonthEnd = r.TaxPeriodMonthEnd || ''; if (r.IDPlaceOfBusinessActivity && r.IDPlaceOfBusinessActivity !== p.tin + '000000') a.IDPlaceOfBusinessActivity = r.IDPlaceOfBusinessActivity; ip.akhir.push(bawa(r, a)); periksaLain(r); n++;
    }));
    // Bagian yang dipilih pengguna untuk file ini lebih kuat daripada bawaan status
    Object.values(ip.bulan).concat([ip.setahun]).forEach(a => a.forEach(cocokkanJenis)); return n;
  }

  /* Rekap dari tab Cek BPMP Setahun (rekap.js) yang bagiannya sudah ditentukan. Satu baris per BPMP, jadi NIK yang punya dua BPMP di bulan yang sama tetap dua baris.
     Bruto masuk ke Gaji Pokok, kecuali DTP PPPK ke kolom THR, karena BPMP tidak merincinya. PPh terbit ditulis hanya bila berbeda dari hitungan TER. */
  function dariRekap(rekap, jabatan) {
    const ip = baru(), t = rekap.p.nitku || rekap.p.tin + '000000'; Object.assign(ip.p, rekap.p);
    rekap.orang.forEach(o => Object.keys(o.sel).forEach(m => o.sel[m].isi.forEach(z0 => {
      const s = o.sel[m], r = Object.assign(salin(z0.r, ['CounterpartTin', 'TaxObjectCode', 'WithholdingDate'], { _nama:o.nama, _status:o.status, StatusTaxExemption:o.ptkp || s.ptkp, Position:z0.r.Position || (s.isi.find(z => z.r.Position) || { r:{} }).r.Position || o.jabatan || jabatan || '' }), asalBaru(z0.r, { n1:z0.r._asal && z0.r._asal.kolom.Gross, d1:z0.r._asal && z0.r._asal.kolom.Gross }));
      if (!kosong(z0.r.IDPlaceOfBusinessActivity) && z0.r.IDPlaceOfBusinessActivity !== t) r.IDPlaceOfBusinessActivity = z0.r.IDPlaceOfBusinessActivity;
      const dtp = z0.bagian === 'dtp'; r[!dtp ? 'n1' : o.status === 'PPPK' ? 'd9' : 'd1'] = String(z0.bruto);
      if (z0.pph !== null && bulanan(r, dtp).pph !== z0.pph) r[dtp ? '_dp' : '_np'] = String(z0.pph);
      cocokkanJenis(r); ip.bulan[m].push(bawa(z0.r, r));
    }))); return ip;
  }

  /* ---------- 4. KELUAR ---------- */
  /* Daftar lembar untuk TulisExcel.templat. Semua pegawai ikut ditulis di tab Hitung DTP. */
  /* Keterangan per bulan di sheet Mulai: baris pertama tabelnya baris 11, kolom H */
  const selMulai = p => Object.entries(p.ket || {}).map(([m, t]) => ['H' + (10 + +m), t]);
  /* tanggal: tanggal pemotongan yang diubah pengguna untuk masa m, ditulis di baris pegawainya karena sheet Mulai tidak memuatnya */
  function lembar(ip, m, tanggal) {
    if (tanggal) { const h = turunkan(ip, m), isi = r => kosong(r.WithholdingDate) ? Object.assign({}, r, { WithholdingDate:tanggal, _asli:r }) : r, B = new Set(h.bulanan.map(b => b.r)), A = new Set(h.akhir.map(z => z.nik)), baru = h.akhir.filter(z => !z.q.akhir).map(z => ({ CounterpartTin:z.nik })); ip = Object.assign({}, ip, { bulan:Object.assign({}, ip.bulan, { [m]:ip.bulan[m].map(r => B.has(r) ? isi(r) : r) }), akhir:ip.akhir.concat(baru).map(r => A.has(r.CounterpartTin) ? isi(r) : r) }); }
    // Baris Hitung DTP sejajar dengan Jumlah setahun, supaya rumus NIK-nya tetap bekerja; pegawai yang hanya ada di tab bulanan menyusul di bawahnya
    const ada = new Set(), setahun = ip.setahun.map(r => { const w = ip.akhir.find(a => a.CounterpartTin === r.CounterpartTin); return w ? pindahBersama(w, Object.assign({}, r)) : r; });
    const akhir = ip.setahun.map(r => { const n = r.CounterpartTin, w = n && !ada.has(n) && ip.akhir.find(a => a.CounterpartTin === n); if (n) ada.add(n); if (!w) return {}; const o = Object.assign({}, w); BERSAMA.forEach(x => delete o[x]); return adaLain(o) ? o : {}; });
    ip.akhir.forEach(r => { if (!ada.has(r.CounterpartTin)) akhir.push(r); }); ip.akhir.forEach(r => ada.add(r.CounterpartTin)); peta(ip).forEach((q, n) => { if (!ada.has(n)) akhir.push({ CounterpartTin:n }); });
    const L = M.TAB_BULAN.map((sheet, i) => ({ kode:'b' + (i + 1), sheet, kolom:KOL.bulan.kolom, rows:ip.bulan[i + 1] })).concat({ kode:'setahun', sheet:TAB.setahun, kolom:KOL.setahun.kolom, rows:setahun }, { kode:'akhir', sheet:TAB.akhir, kolom:KOL.akhir.kolom, rows:akhir });
    const nomor = ip.nomor || {}, nikBaris = akhir.map((r, i) => r.CounterpartTin || (setahun[i] || {}).CounterpartTin); if (nikBaris.some(n => nomor[n]) && akhir.length <= 200) L.push({ kode:'Catatan', sheet:'Catatan', kolom:KC, rows:nikBaris.map(n => nomor[n] || {}) });
    // Tab hasil hanya berisi rumus; ditulis ulang bila pegawainya melebihi baris rumus di template
    if (akhir.length > 200) ['BPA1', 'BPA2', 'Catatan'].forEach(sheet => L.push(sheet === 'Catatan' ? { kode:sheet, sheet, kolom:KC, rows:nikBaris.map(n => nomor[n] || {}) } : { kode:sheet, sheet, kolom:[], rows:akhir.map(() => ({})) })); return L;
  }
  function salinBulan(ip, dari, ke) {
    const P = peta(ip); let n = 0; ip.bulan[dari].forEach(r => { const q = P.get(r.CounterpartTin); if (q && q.akhir && bulanTerakhir(q.akhir) < ke) return; const o = {}; KOL.bulan.fields.forEach(f => { if (!kosong(r[f.x]) && !['_np', '_dp', 'd9', 'WithholdingDate'].includes(f.x)) o[f.x] = r[f.x]; }); ip.bulan[ke].push(bawa(r, o)); n++; }); return n;
  }
  return { BERSAMA, JENIS, jenis, jenisBawaan, namaJenis, tertutup, selMulai, KOL, TAB, STATUS, NON, DTP, KOMP, KURANG, PETA, formulir, baru, adaIsi, jumlah, bulanan, hitung, peta, turunkan, jumlahMasa, JUDUL_CATATAN, catatan, bacaTemplate, dariPns, dariDjp, dariRekap, tebak, lembar, salinBulan };
});
