/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Rekap BPMP setahun: menyatukan export eBupot dan converter DJP per NIK dan per bulan,
   mencari bulan yang terlewat, dan mencocokkan PPh dengan kelompok TER. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./mesin.js'));
  else root.Rekap = factory(root.Mesin);
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';
  const GOL = ['A', 'B', 'C'], pend = m => M.BULAN[m - 1].slice(0, 3), rp = n => 'Rp' + Number(n).toLocaleString('id-ID', { maximumFractionDigits:2 }), jml = n => +n.toFixed(2);
  const PTKP = M.JENIS.BPMP.f.StatusTaxExemption.e.map(e => e[0]);

  /* [1,2,3,7] menjadi "Jan-Mar, Jul" */
  function rentang(a) {
    const r = []; a.forEach(m => { const z = r[r.length - 1]; if (z && z[1] === m - 1) z[1] = m; else r.push([m, m]); });
    return r.map(([x, y]) => x === y ? pend(x) : pend(x) + (y === x + 1 ? ', ' : '-') + pend(y)).join(', ');
  }
  const pphTer = (g, bruto) => { const t = M.TER[g].find(r => r[0] === null || bruto <= r[0])[1]; return { tarif:t, pph:Math.round(+(bruto * t / 100).toFixed(4)) }; };
  /* Kelompok TER yang menghasilkan PPh ini. Selisih Rp1 dianggap pembulatan. */
  const golPph = (bruto, pph) => GOL.filter(g => Math.abs(pphTer(g, bruto).pph - pph) <= 1);
  const tanpaFasilitas = r => M.kosong(r.TaxCertificate) || r.TaxCertificate === 'N/A' || r.TaxCertificate === 'DTP';

  /* Nama file dari situs ini memuat bagiannya, misalnya Converter-DJP-BPMP_non-DTP */
  const tandaNama = n => /non[\s_-]*dtp/i.test(n) ? 'non' : /dtp/i.test(n) ? 'dtp' : '';

  /* berkas = [{ nama, d, bagian }], d = hasil Mesin.bacaExcel. ip = pemotongnya instansi pemerintah, jadi satu pegawai boleh punya BPMP non-DTP dan BPMP DTP di bulan yang sama.
     Mengembalikan { salah } atau rekapnya. */
  function susun(berkas, ip) {
    const semua = [], tin = new Set(), nitku = new Set(), abai = [], info = { batal:0, ganda:0, bukanTetap:0, tanpaMasa:0 };
    for (const { nama, d, bagian } of berkas) {
      if (d.info.some(q => q.instansi)) return { salah:nama + ' adalah template taxyapper. Buka file itu lewat Impor file Excel di tab XML Instansi Pemerintah. Di sini cukup export eBupot atau converter BPMP dari DJP.' };
      if (d.tahunan) return { salah:nama + ' adalah template taxyapper. Buka file itu lewat Impor file Excel di tab XML Swasta dan BP21. Di sini cukup export eBupot atau converter BPMP dari DJP.' };
      if (d.info.some(q => q.spt)) return { salah:nama + ' adalah export dari SPT Masa, yang tidak memuat bulan pajaknya. Pakai export dari menu eBupot, BPMP, Sudah Terbit.' };
      const ebupot = d.info.some(q => q.ebupot), bp = d.hasil.BPMP || []; d.info.forEach(q => { info.batal += q.batal || 0; info.bukanTetap += q.bukanTetap || 0; });
      if (!bp.length) { abai.push(nama); continue; }
      if (d.p.tin) tin.add(d.p.tin);
      bp.forEach((r, i) => {
        const m = +(r.TaxPeriodMonth || d.p.masa), nik = r.CounterpartTin || ''; if (!(m >= 1 && m <= 12)) { info.tanpaMasa++; return; }
        nitku.add(r.IDPlaceOfBusinessActivity || d.p.nitku || '');
        semua.push({ m, tahun:String(r.TaxPeriodYear || d.p.tahun || ''), nik, r, ebupot, berkas:nama, urut:i, bruto:+r.Gross || 0, pph:ebupot && !M.kosong(r._pph) && !isNaN(+r._pph) ? +r._pph : null, slip:r._slip || '', tanda:ip ? r.TaxCertificate === 'DTP' ? 'dtp' : bagian || '' : '', koreksi:/betul|pengganti|amend/i.test(r._status || '') });
      });
    }
    if (tin.size > 1) return { salah:'NPWP pemotongnya berbeda. Impor file dari satu pemotong saja.' };
    const tahun = new Set(semua.map(z => z.tahun).filter(Boolean)); if (tahun.size > 1) return { salah:`Tahun pajaknya bercampur (${[...tahun].sort().join(' dan ')}). Cek satu tahun saja dalam sekali impor.` };
    if (!semua.length) return { salah:info.tanpaMasa ? 'Masa pajak di file ini kosong, sehingga bulannya tidak diketahui.' : 'Tidak ada data BPMP di file yang dipilih.' };

    const per = new Map(), adaFile = new Set(), jumlah = {};
    semua.forEach(z => { adaFile.add(z.m); const k = z.nik || 'kosong|' + z.berkas + z.urut; if (!per.has(k)) per.set(k, []); per.get(k).push(z); });
    const bulan = [...adaFile].sort((a, b) => a - b);
    const orang = [...per.values()].map(a => satuOrang(a, bulan, info, ip));
    orang.forEach(o => Object.keys(o.sel).forEach(m => { const j = jumlah[m] = jumlah[m] || { n:0, bruto:0, pph:0 }; j.n += o.sel[m].n; j.bruto = jml(j.bruto + o.sel[m].bruto); j.pph += o.sel[m].pph || 0; }));
    orang.sort((a, b) => a.tingkat - b.tingkat || (a.nama || a.nik).localeCompare(b.nama || b.nik));
    const satuNitku = nitku.size === 1 ? [...nitku][0] : '', t = [...tin][0] || '';
    return { ip:!!ip, orang, bulan, jumlah, info, abai, p:{ tin:t, tahun:[...tahun][0] || '', nitku:satuNitku && satuNitku !== t + '000000' ? satuNitku : '' } };
  }

  function satuOrang(a, bulan, info, ip) {
    const o = { ip:!!ip, nik:a[0].nik, nama:'', jabatan:'', sel:{}, catatan:[] }, add = (lv, t) => o.catatan.push({ lv, t }), ptkp = new Set();
    a.forEach(z => { if (z.r._nama) o.nama = z.r._nama; if (!z.ebupot) { if (z.r.Position) o.jabatan = z.r.Position; } });
    bulan.forEach(m => {
      const isi = a.filter(z => z.m === m); if (!isi.length) return;
      // Nomor bukti potong yang sama cukup dihitung sekali; pembetulan mengalahkan aslinya
      const E = [], D = []; isi.forEach(z => {
        const L = z.ebupot ? E : D, i = L.findIndex(y => z.ebupot ? z.slip && y.slip === z.slip : y.berkas !== z.berkas && y.bruto === z.bruto && (!ip || (y.tanda && y.tanda === z.tanda)));
        if (i < 0) L.push(z); else { info.ganda++; if (z.koreksi || !L[i].koreksi) L[i] = z; }
      });
      // Export tidak menandai DTP; bila converter bulan itu bertanda dan brutonya sama, tandanya dipakai
      if (ip) { const sisa = D.filter(z => z.tanda); E.forEach(z => { const i = z.tanda ? -1 : sisa.findIndex(y => Math.abs(y.bruto - z.bruto) < 1); if (i >= 0) z.tanda = sisa.splice(i, 1)[0].tanda; }); }
      const pakai = E.length ? E : D, total = L => jml(L.reduce((t, z) => t + z.bruto, 0));
      const pph = pakai.map(z => z.pph !== null ? z.pph : M.pphBulan(M.lengkapi('BPMP', z.r, {}), ''));
      const s = o.sel[m] = { n:pakai.length, bruto:total(pakai), pph:pph.some(x => x === null) ? null : pph.reduce((t, x) => t + x, 0), terbit:!!E.length, isi:pakai, ptkp:(D[0] || { r:{} }).r.StatusTaxExemption || '' }; if (s.ptkp) ptkp.add(s.ptkp);
      if (E.length && D.length && Math.abs(total(D) - s.bruto) >= 1) add('w', `${M.BULAN[m - 1]}: bruto di Coretax ${rp(s.bruto)}, di converter DJP ${rp(total(D))}.`);
    });
    const ada = Object.keys(o.sel).map(Number), awal = ada[0], akhir = ada[ada.length - 1], kosong = bulan.filter(m => !o.sel[m]);
    o.n = ada.reduce((t, m) => t + o.sel[m].n, 0); o.bruto = jml(ada.reduce((t, m) => t + o.sel[m].bruto, 0)); o.pph = ada.reduce((t, m) => t + (o.sel[m].pph || 0), 0);
    o.lewat = kosong.filter(m => m > awal && m < akhir); o.sebelum = kosong.filter(m => m < awal); o.sesudah = kosong.filter(m => m > akhir && m < 12); o.ganda = ada.filter(m => o.sel[m].n > 1);
    if (!o.nik) add('e', 'NIK kosong, sehingga tidak bisa dicocokkan dengan bulan lain.');
    if (o.lewat.length) add('e', `Tidak ada BPMP ${rentang(o.lewat)}, padahal bulan sebelum dan sesudahnya ada. Kemungkinan terlewat.`);
    if (o.sebelum.length) add('w', `BPMP pertama di ${M.BULAN[awal - 1]}. Wajar bila baru masuk ${M.BULAN[awal - 1]}. Bila sudah bekerja sebelumnya, BPMP ${rentang(o.sebelum)} terlewat.`);
    if (o.sesudah.length) add('w', `BPMP terakhir di ${M.BULAN[akhir - 1]}. Wajar bila sudah berhenti, karena bulan terakhirnya memakai BPA1/BPA2. Bila masih bekerja, BPMP ${rentang(o.sesudah)} terlewat.`);
    const koreksi = o.ganda.filter(m => o.sel[m].isi.some(z => z.koreksi) && o.sel[m].isi.some(z => !z.koreksi)), dobel = o.ganda.filter(m => !koreksi.includes(m));
    if (koreksi.length) add('w', `Di ${rentang(koreksi)} ada BPMP Normal dan BPMP Pembetulan dengan nomor berbeda, dan keduanya terhitung. Cek di Coretax apakah yang Normal masih berlaku.`);
    if (dobel.length && !ip) add('w', `Ada lebih dari satu BPMP di ${rentang(dobel)}. Pastikan bukan bukti potong ganda. Bila pemotongnya instansi pemerintah, pilih Instansi pemerintah di atas: BPMP DTP dan BPMP non-DTP memang terpisah.`);
    if (o.sel[12]) add('w', 'Ada BPMP Desember. Masa terakhir seharusnya memakai BPA1/BPA2.');
    tebakTer(o, ada, [...ptkp], add);
    o.tingkat = o.catatan.some(c => c.lv === 'e') ? 0 : o.catatan.length ? 1 : 2; return o;
  }

  /* Hanya PPh yang benar-benar terbit dan tanpa fasilitas yang bisa dicocokkan dengan TER */
  const bisaDicek = z => z.ebupot && z.pph !== null && z.bruto > 0 && tanpaFasilitas(z.r) && z.r.TaxObjectCode !== '21-100-32';
  /* Di instansi pemerintah TER dicari sendiri-sendiri untuk BPMP DTP dan non-DTP, jadi keduanya bisa dicocokkan */
  const dicek = (o, m) => { const s = o.sel[m]; return s.n === 1 || o.ip ? s.isi.filter(bisaDicek) : []; };
  /* Uji satu status PTKP terhadap PPh semua bulan */
  function cocokkan(o, ptkp) {
    const h = { cocok:[], beda:[] }, g = M.golTer(ptkp); if (g) Object.keys(o.sel).map(Number).forEach(m => { const a = dicek(o, m); if (a.length) h[a.every(z => golPph(z.bruto, z.pph).includes(g)) ? 'cocok' : 'beda'].push(m); }); return h;
  }

  /* PPh hanya menunjukkan kelompok TER. Beberapa status PTKP memakai kelompok yang sama, jadi hasilnya daftar kemungkinan. */
  function tebakTer(o, ada, ptkp, add) {
    const cocok = {}, beda = []; let sisa = GOL.slice();
    ada.forEach(m => {
      dicek(o, m).forEach(z => { const g = golPph(z.bruto, z.pph); if (!g.length) { beda.push([m, z]); return; } const c = (cocok[m] || g).filter(x => g.includes(x)); cocok[m] = c.length ? c : g; sisa = sisa.filter(x => g.includes(x)); });
    });
    const bl = Object.keys(cocok).map(Number); o.dasar = bl.length; o.campur = bl.length > 0 && !sisa.length; o.gol = bl.length && sisa.length < 3 ? sisa : [];
    // PTKP memakai keadaan Januari atau awal kerja, jadi bila kelompoknya berubah yang dipakai adalah bulan-bulan pertamanya
    if (o.campur) { let awal = GOL.slice(); for (const m of bl) { const g = awal.filter(x => cocok[m].includes(x)); if (!g.length) break; awal = g; } if (awal.length < 3) o.gol = awal; }
    beda.slice(0, 3).forEach(([m, s]) => { add('w', `${M.BULAN[m - 1]}: PPh ${rp(s.pph)} dari bruto ${rp(s.bruto)} tidak cocok dengan TER mana pun. Seharusnya ${GOL.map(g => `TER ${g} ${rp(pphTer(g, s.bruto).pph)}`).join(', ')}.`); });
    if (beda.length > 3) add('w', `PPh yang tidak cocok dengan TER juga ada di ${rentang([...new Set(beda.slice(3).map(q => q[0]))])}.`);
    if (o.campur) { const k = {}; bl.forEach(m => { if (cocok[m].length < 3) { const n = cocok[m].join('/'); (k[n] = k[n] || []).push(m); } }); add('w', `Kelompok TER-nya berubah: ${Object.keys(k).map(n => `TER ${n} di ${rentang(k[n])}`).join(', ')}. PTKP memakai keadaan awal tahun, jadi seharusnya tetap setahun.`); }
    o.ptkpTahu = PTKP.includes(ptkp[0]) ? ptkp[0] : '';
    if (ptkp.length > 1) add('w', `Status PTKP di converter DJP berbeda antarbulan: ${ptkp.join(', ')}. Yang dipakai adalah bulan paling awal.`);
    if (o.ptkpTahu && o.gol.length && !o.campur && !o.gol.includes(M.golTer(o.ptkpTahu))) add('w', `PTKP di converter DJP ${o.ptkpTahu} (TER ${M.golTer(o.ptkpTahu)}), tetapi PPh yang terbit cocok dengan TER ${o.gol.join(' atau ')}.`);
    const g = o.gol.length ? o.gol : GOL; o.pilihan = PTKP.filter(p => g.includes(M.golTer(p)));
    o.ptkp = o.ptkpTahu || (o.pilihan.length === 1 ? o.pilihan[0] : '');
  }

  /* ---------- Instansi pemerintah: bagian DTP dan non-DTP ---------- */
  const lawan = b => b === 'non' ? 'dtp' : 'non', kunciBp = (o, m, z) => [o.nik, m, z.slip || z.berkas + '#' + z.urut].join('|');
  /* Menentukan bagian setiap BPMP. bawaan(o) = bagian utama menurut status pegawai ('non', 'dtp', atau '' bila statusnya belum dipilih); pilihan = { kunciBp: bagian } dari pengguna.
     Urutan kekuatannya: pilihan pengguna, tanda file, lalu perkiraan. Di bulan yang berisi dua BPMP, yang brutonya paling dekat dengan bulan biasa dianggap bagian utama. */
  function bagi(rekap, bawaan, pilihan) {
    rekap.orang.forEach(o => {
      const utama = bawaan(o), ada = Object.keys(o.sel).map(Number), dekat = { non:null, dtp:null }; o.dua = []; o.dugaan = []; o.catatanBagian = [];
      ada.forEach(m => o.sel[m].isi.forEach(z => { z.kunci = kunciBp(o, m, z); z.hitung = z.pph !== null ? z.pph : M.pphBulan(M.lengkapi('BPMP', z.r, {}), ''); z.bagian = pilihan[z.kunci] || z.tanda || (o.sel[m].n === 1 ? utama : ''); }));
      const biasa = ada.filter(m => o.sel[m].n === 1 && o.sel[m].isi[0].bagian === utama).map(m => o.sel[m].isi[0].bruto).sort((a, b) => a - b); if (utama && biasa.length) dekat[utama] = biasa[biasa.length >> 1];
      ada.filter(m => o.sel[m].n > 1).forEach(m => {
        const isi = o.sel[m].isi, belum = isi.filter(z => !z.bagian);
        if (belum.length) {
          o.dugaan.push(m); const tahu = [...new Set(isi.map(z => z.bagian).filter(Boolean))];
          if (tahu.length === 1) belum.forEach(z => { z.bagian = lawan(tahu[0]); }); else if (tahu.length) belum.forEach(z => { z.bagian = utama || 'non'; });
          else { // pilih pembagian yang paling mirip dengan bulan lain; bila belum ada pembanding, yang brutonya terbesar dianggap bagian utama
            const jarak = i => isi.reduce((t, z, k) => { const b = k === i ? 'non' : 'dtp', d = dekat[b]; return t + (d === null ? 0 : Math.abs(z.bruto - d) * (b === utama ? 2 : 1)); }, 0); let i = 0; if (dekat.non === null && dekat.dtp === null) { isi.forEach((z, k) => { if (utama === 'dtp' ? z.bruto < isi[i].bruto : z.bruto > isi[i].bruto) i = k; }); } else isi.forEach((z, k) => { if (jarak(k) < jarak(i)) i = k; }); isi.forEach((z, k) => { z.bagian = k === i ? 'non' : 'dtp'; });
          }
        }
        ['non', 'dtp'].forEach(b => { const z = isi.filter(q => q.bagian === b); if (z.length === 1 && (dekat[b] === null || b !== utama || !biasa.length)) dekat[b] = z[0].bruto; });
      });
      const punya = (m, b) => o.sel[m] && o.sel[m].isi.some(z => z.bagian === b), nama = { non:'non-DTP', dtp:'DTP' };
      o.dua = ada.filter(m => punya(m, 'non') && punya(m, 'dtp')); o.pphBagian = { non:0, dtp:0 }; ada.forEach(m => o.sel[m].isi.forEach(z => { if (z.bagian) o.pphBagian[z.bagian] += z.hitung || 0; }));
      ['non', 'dtp'].forEach(b => {
        const lebih = ada.filter(m => o.sel[m].isi.filter(z => z.bagian === b).length > 1), hilang = ada.filter(m => !punya(m, b) && punya(m - 1, b) && punya(m + 1, b));
        if (lebih.length) o.catatanBagian.push({ lv:'w', t:`Ada lebih dari satu BPMP ${nama[b]} di ${rentang(lebih)}. Pastikan bukan bukti potong ganda.` });
        if (hilang.length) o.catatanBagian.push({ lv:'w', t:`Tidak ada BPMP ${nama[b]} di ${rentang(hilang)}, padahal bulan sebelum dan sesudahnya ada. Periksa apakah terlewat.` });
      });
    });
    return rekap;
  }

  /* Isi template taxyapper. k = A1 (swasta) atau A2 (PNS). Bruto masuk ke kolom Gaji karena BPMP tidak merincinya. */
  function keTemplate(rekap, k, jabatan) {
    const rows = []; rekap.orang.forEach(o => Object.keys(o.sel).forEach(m => o.sel[m].isi.forEach(z => {
      const r = Object.assign({}, z.r, { TaxPeriodMonth:String(m), Gross:String(z.bruto), StatusTaxExemption:o.ptkp || o.sel[m].ptkp, Position:z.r.Position || o.jabatan || jabatan || '', _nama:o.nama }); delete r._pph;
      if (r.TaxCertificate === 'N/A') delete r.TaxCertificate; if (r.IDPlaceOfBusinessActivity === (rekap.p.nitku || rekap.p.tin + '000000')) delete r.IDPlaceOfBusinessActivity;
      if (r.TaxCertificate === 'ETC' && M.kosong(r.Rate) && z.pph !== null && z.bruto) r.Rate = String(+(z.pph / z.bruto * 100).toFixed(2));
      // PPh yang terbit ditulis hanya bila rumus template tidak menghasilkan angka yang sama
      if (z.pph !== null && M.pphBulan(M.lengkapi('BPMP', r, rekap.p), '') !== z.pph) r._pph = String(z.pph);
      rows.push(r);
    })));
    return M.keSetahun({ BPMP:rows }, {}, k).data;
  }
  return { susun, bagi, lawan, tandaNama, keTemplate, cocokkan, PTKP, golPph, pphTer, rentang };
});
