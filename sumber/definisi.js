/* Mencetak definisi kolom dan contoh isian dari assets/mesin.js sebagai JSON untuk buat-template.py. */
const M = require('../assets/mesin.js'), I = require('../assets/instansi.js');
/* Contoh fiktif: satu tab bulan (Maret) dan tab BPA1/BPA2-nya, dihitung oleh mesin yang sama dengan halaman web */
function contoh(k) {
  const pns = k === 'A2', t = M.tahunBaru(), isi = (m, r) => t.bulan[m].push(Object.assign({}, r));
  const budi = Object.assign({ _nama:'Budi (contoh)', CounterpartTin:'3273011205900001', StatusTaxExemption:'K/1', Position:pns ? 'Analis' : 'Staf Keuangan', SalaryPensionJhtTht:pns ? '4500000' : '8000000', PensionContributionJhtThtFee:pns ? '215000' : '240000' }, pns ? { WifeBenefit:'450000', ChildBenefit:'90000', RiceBenefit:'217000' } : { OtherBenefit:'1000000', InsurancePaidByEmployer:'350000' });
  const sari = { _nama:'Sari (contoh)', CounterpartTin:'3273015708950002', StatusTaxExemption:'TK/0', Position:pns ? 'Pengelola Data' : 'Operator', SalaryPensionJhtTht:'5700000', PensionContributionJhtThtFee:'150000' };
  for (let m = 1; m <= 12; m++) { isi(m, m === 3 && !pns ? Object.assign({}, budi, { TantiemBonusThr:'8000000' }) : budi); if (m <= 3) isi(m, sari); }
  t.akhir.push({ CounterpartTin:sari.CounterpartTin, TaxPeriodMonthEnd:'3' }, { CounterpartTin:budi.CounterpartTin });
  const angka = (o, d) => Object.fromEntries(Object.keys(o).filter(x => d.f[x] && o[x] !== '' && o[x] !== null && o[x] !== undefined).map(x => { const f = d.f[x]; return [x, /^(uang|tarif|bulan|bulat)$/.test(f.t) ? +o[x] : f.t === 'pilih' && !f.kodeSaja ? f.e.find(e => e[0] === o[x])[1] : o[x]]; }));
  const bpmp = t.bulan[3].map((r, i) => { const g = M.jumlahkan(k, r), v = M.lengkapi('BPMP', Object.assign({}, r, { Gross:g }), {}), o = angka(Object.assign({}, r, { Gross:g }), M.TAHUNAN[k].bulan); return i ? o : Object.assign(o, { Rate:+v.Rate, _pph:M.pphBulan(v) }); });
  const akhir = [3, 12].map(m => {
    const o = M.turunkan({ [k]:t }, m).hasil[k][0], v = M.lengkapi(k, o, {}), h = M.pphSetahun(k, v, o._lalu), d = angka({ _nama:o._nama, CounterpartTin:o.CounterpartTin, TaxExemptOpt:o.TaxExemptOpt, CounterpartPosition:o.CounterpartPosition, TaxPeriodMonthStart:o.TaxPeriodMonthStart, _bruto:h.bruto, _biaya:h.biaya, _neto:h.neto, _ptkp:h.ptkp, _pkp:h.pkp, _setahun:h.setahun, _lalu:h.lalu, _kurang:h.kurang }, M.TAHUNAN[k].akhir);
    if (m < 12) d.TaxPeriodMonthEnd = m; M.TAHUNAN[k].komponen.concat(M.TAHUNAN[k].kurang).forEach(x => { d[x] = +o[x]; });
    for (let i = 1; i < m; i++) { const r = t.bulan[i].find(z => z.CounterpartTin === o.CounterpartTin); d['_p' + i] = M.pphBulan(M.lengkapi('BPMP', Object.assign({}, r, { Gross:M.jumlahkan(k, r) }), {})); } return d;
  });
  return { bpmp, akhir };
}
console.log(JSON.stringify({ VT:M.VERSI_TEMPLATE, J:M.JENIS, T:M.TAHUNAN, O:M.OBJEK21, B:M.BULAN, TAB:M.TAB_BULAN, TER:M.TER, PTKP:M.PTKP_RP, GOL:Object.fromEntries(Object.keys(M.PTKP_RP).map(p => [p, M.golTer(p)])), C:{ A1:contoh('A1'), A2:contoh('A2') }, IP:{ JENIS:I.JENIS, BAWAAN:Object.fromEntries(I.STATUS.map(s => [s, I.jenisBawaan(s)])), KOL:I.KOL, TAB:I.TAB, NON:I.NON, DTP:I.DTP, PETA:I.PETA, CATATAN:I.JUDUL_CATATAN } }));
