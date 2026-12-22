// Uji mesin tanpa browser: node uji/uji.js
const M = require('../assets/mesin.js'), assert = require('assert');
const P = { tin:'0012345678901000', tahun:'2026', tanggal:'2026-12-31' };
const a1 = o => Object.assign({ CounterpartTin:'3273011205900001', TaxExemptOpt:'K/1', CounterpartPosition:'Staf', TaxPeriodMonthStart:'1', TaxPeriodMonthEnd:'12', SalaryPensionJhtTht:'96000000' }, o);
const cek = (j, r, p) => M.periksaSemua(j, [r], p || P);
const ada = (c, f, lv) => c.hasil[0].some(q => q.f === f && q.lv === lv);
let n = 0; const uji = (nama, fn) => { try { fn(); n++; } catch (e) { console.error('GAGAL:', nama, '\n ', e.message); process.exitCode = 1; } };

uji('A1 benar tanpa temuan', () => { const c = cek('A1', a1()); assert.deepEqual(c.hasil[0], []); assert.equal(c.akhir[0].StatusOfWithholding, 'FullYear'); assert.equal(c.akhir[0].NumberOfMonths, '0'); assert.equal(c.akhir[0].IDPlaceOfBusinessActivity, '0012345678901000000000'); });
uji('A1 masuk Mei otomatis PartialYear', () => assert.equal(cek('A1', a1({ TaxPeriodMonthStart:'5' })).akhir[0].StatusOfWithholding, 'PartialYear'));
uji('A1 disetahunkan jumlah bulan otomatis', () => { const c = cek('A1', a1({ TaxPeriodMonthEnd:'6', StatusOfWithholding:'Annualized' })); assert.equal(c.akhir[0].NumberOfMonths, '6'); assert.equal(c.salah, 0); });
uji('FullYear dengan masa salah', () => assert(ada(cek('A1', a1({ TaxPeriodMonthEnd:'9', StatusOfWithholding:'FullYear' })), 'StatusOfWithholding', 'e')));
uji('Jumlah bulan 12 pada FullYear', () => assert(ada(cek('A1', a1({ NumberOfMonths:'12' })), 'NumberOfMonths', 'e')));
uji('PPh telah dipotong harus 0', () => assert(ada(cek('A1', a1({ Article21IncomeTax:'500000' })), 'Article21IncomeTax', 'e')));
uji('Tanggal sebelum masa', () => assert(ada(cek('A1', a1({ WithholdingDate:'2026-11-30' })), 'WithholdingDate', 'e')));
uji('A1 terbit Januari tahun berikut masih wajar', () => assert.equal(cek('A1', a1({ WithholdingDate:'2027-01-15' })).cek, 0));
uji('WNA tanpa paspor', () => assert(ada(cek('A1', a1({ CounterpartOpt:'Foreign' })), 'CounterpartPassport', 'e')));
uji('NIK 15 digit', () => assert(ada(cek('A1', a1({ CounterpartTin:'327301120590000' })), 'CounterpartTin', 'e')));
uji('NIK perempuan (tanggal + 40) diterima', () => assert.equal(cek('A1', a1({ CounterpartTin:'3273015708950002' })).cek, 0));
uji('Data ganda', () => assert.equal(M.periksaSemua('A1', [a1(), a1()], P).cek, 1));
uji('Batas TER', () => { [['TK/0', 5400000, 0], ['TK/0', 5400001, .25], ['K/3', 9000000, 1.25], ['K/1', 9000000, 1], ['HB/0', 40000000, 16], ['TK/2', 1405000001, 34]].forEach(([p, b, t]) => assert.equal(M.tarifTer(p, b), t, p + b)); });
uji('BPMP tarif salah punya perbaikan', () => { const c = cek('BPMP', { CounterpartTin:'3273011205900001', StatusTaxExemption:'K/1', Position:'Staf', Gross:'9000000', Rate:'2' }, Object.assign({ masa:'10' }, P, { tanggal:'2026-10-31' })); const q = c.hasil[0].find(z => z.f === 'Rate'); assert.equal(q.fix.Rate, '1'); });
uji('BP21 tenaga ahli', () => { const v = cek('BP21', { CounterpartTin:'3273011205900001', StatusTaxExemption:'TK/0', TaxObjectCode:'21-100-07', Gross:'10000000', Document:'Contract', DocumentNumber:'1', DocumentDate:'2026-10-01' }, { tin:P.tin, tahun:'2026', masa:'10', tanggal:'2026-10-31' }); assert.equal(v.akhir[0].Deemed, '50'); assert.equal(v.akhir[0].Rate, '5'); assert.equal(v.salah, 0); });
uji('Angka gaya Indonesia', () => { const f = { t:'uang' }; [['Rp 15.000.000', '15000000'], ['1.234.567,50', '1234567.5'], ['15.000', '15000'], ['1,500,000', '1500000'], [' - ', '0'], [12500000, '12500000'], ['abc', 'abc']].forEach(([a, b]) => assert.equal(M.normal(f, a), b)); assert.equal(M.normal({ t:'tarif' }, '0,25'), '0.25'); assert.equal(M.normal({ t:'tarif' }, '1.500'), '1.5'); });
uji('Tanggal beragam', () => { [['31/12/2026', '2026-12-31'], ['31 Desember 2026', '2026-12-31'], ['5 Agt 2026', '2026-08-05'], [46387, '2026-12-31'], ['2026-12-31T00:00:00', '2026-12-31']].forEach(([a, b]) => assert.equal(M.normal({ t:'tanggal' }, a), b)); assert(!M.isoSah('2026-02-30')); });
uji('Nama bulan', () => { [['Januari', '1'], ['Mei', '5'], ['mar', '3'], ['Des', '12'], ['07', '7'], ['Agustus', '8']].forEach(([a, b]) => assert.equal(M.normal({ t:'bulan' }, a), b, a)); });

const bp = o => cek('BPMP', Object.assign({ CounterpartTin:'3273011205900001', StatusTaxExemption:'TK/0', Position:'Staf', Gross:'5500000.12345' }, o), { tin:P.tin, tahun:'2026', masa:'9', tanggal:'2026-09-30' });
uji('BPMP dengan desimal tidak ditandai dan nilainya utuh', () => { const c = bp(); assert.deepEqual(c.hasil[0], []); assert.equal(c.akhir[0].Rate, '0.25'); assert(M.buatXml('BPMP', P.tin, c.akhir).includes('<Gross>5500000.12345</Gross>')); });
uji('A1 dengan desimal hanya catatan', () => { const c = cek('A1', a1({ OtherBenefit:'1000.5' })); assert.equal(c.salah + c.cek, 0); assert.equal(c.catatan, 1); });
uji('Susunan NIK tidak lazim perlu dicek, tidak menghalangi unduhan', () => { const c = bp({ CounterpartTin:'3273016524700001' }); assert.equal(c.salah, 0); assert.equal(c.cek, 1); });

const rows = [a1({ CounterpartPosition:'Staf R&D <IT>' }), a1({ CounterpartTin:'3273015708950002' })], c2 = M.periksaSemua('A1', rows, P), xml = M.buatXml('A1', P.tin, c2.akhir);
uji('XML dibaca ulang sama persis', () => { const d = M.bacaXml(xml); assert.equal(d.jenis, 'A1'); assert.equal(d.rows.length, 2); assert.equal(d.rows[0].CounterpartPosition, 'Staf R&D <IT>'); assert.equal(d.masalah.filter(q => q.lv === 'e').length, 0); });
uji('Nomor baris cocok dengan file', () => { const L = xml.split('\r\n'); ['CounterpartTin', 'WithholdingDate'].forEach(x => assert(L[M.barisXml('A1', 1, x) - 1].includes('<' + x + '>'))); });
uji('Error (baris, posisi) menunjuk pegawai benar', () => { const b = M.barisXml('A1', 1, 'TaxExemptOpt'), r = M.bacaError(`There is an error in XML document (${b}, 5).`, M.bacaXml(xml)); assert.equal(r.temuan[0].i, 1); assert.equal(r.temuan[0].f, 'TaxExemptOpt'); });
uji('Error pada XML satu baris', () => { const s = xml.replace(/\r\n\t*/g, ''), p = s.lastIndexOf('<TaxExemptOpt>') + 16, r = M.bacaError(`Line 1, position ${p}`, M.bacaXml(s)); assert.equal(r.temuan[0].i, 1); assert.equal(r.temuan[0].f, 'TaxExemptOpt'); });
uji('Error "baris 2" menunjuk data ke-2', () => { const r = M.bacaError('Kode Objek Pajak baris 2 tidak valid pada masa pajak', M.bacaXml(xml)); assert.equal(r.temuan[0].i, 1); assert.equal(r.temuan[0].f, 'TaxObjectCode'); });
uji('Error menyebut NIK', () => { const r = M.bacaError('Alamat Utama tidak ditemukan: Wajib Pajak dengan NPWP 3273015708950002 tidak ditemukan', M.bacaXml(xml)); assert.equal(r.temuan[0].i, 1); assert(/NITKU/.test(r.arti[0].j)); });
const rusak = (a, b) => M.bacaXml(xml.replace(a, b)).masalah.filter(q => q.lv === 'e');
uji('Tag hilang', () => assert(rusak(/\t*<Natura>0<\/Natura>\r\n/, '').some(q => /Natura/.test(q.m) && q.i === 0)));
uji('Tag salah huruf', () => assert(rusak('<Zakat>0</Zakat>', '<zakat>0</zakat>').some(q => /<Zakat>/.test(q.s))));
uji('Tag tidak ditutup, baris tepat', () => { const e = rusak('</Honorarium>', '</Honorariun>'); assert.equal(e.length, 1); assert.equal(e[0].b, M.barisXml('A1', 0, 'Honorarium')); });
uji('Tanda & mentah', () => assert(rusak('R&amp;D', 'R&D').some(q => /&/.test(q.m))));
uji('File terpotong', () => assert(M.bacaXml(xml.slice(0, 900)).masalah.some(q => /terpotong|tidak ditutup/.test(q.m))));
uji('Urutan salah', () => assert(rusak(/(<Zakat>0<\/Zakat>)(\s*)(<PrevWhTaxSlip[^>]*>)/, '$3$2$1').some(q => /Urutan/.test(q.m))));
uji('Bukan bupot', () => assert(/bukan format/.test(M.bacaXml('<?xml version="1.0"?><TaxInvoiceBulk/>').masalah[0].m)));

/* ---------- Excel: export SPT Masa, simpan dua versi, posisi baris (semua data fiktif) ---------- */
const X = require('../assets/xlsx.mini.min.js'), T = require('../assets/excel.js'); global.self = {}; ['A1', 'A2', 'BPMP', 'BP21', 'templat'].forEach(k => require('../assets/cetakan/' + k + '.js')); const C = self.CETAKAN;
const buku = b => M.bacaExcel(X, X.read(b, { type:'array' })), POKOK = { tin:P.tin, nitku:'', tahun:'2026', masa:'10', tanggal:'2026-10-31' };
const sama = (k, asal, h) => { assert.equal(h.hasil[k].length, asal.length); asal.forEach((r, i) => { const a = M.lengkapi(k, r, POKOK), b = M.lengkapi(k, h.hasil[k][i], h.p); delete a._nama; delete b._nama; assert.deepEqual(b, a, k + ' baris ' + i); }); };
const spt = isi => { const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['NO.', 'NIK/NPWP', 'NAMA', 'NOMOR BUKTI POTONG', 'TANGGAL BUKTI PEMOTONGAN (dd-mm-yyyy)', 'KODE OBJEK PAJAK', 'PENGHASILAN BRUTO (Rp)', 'TARIF PAJAK (%)', 'PAJAK PENGHASILAN (Rp)', 'FASILITAS PERPAJAKAN', 'Negara', 'ID TEMPAT KEGIATAN USAHA', 'KAP-KJS', 'STATUS']].concat(isi)), 'data'); return M.bacaExcel(X, wb); };
const barisSpt = (nik, kode, bruto, tarif, status) => [1, nik, 'Contoh', '2600X', '2026-10-31T00:00:00+07:00', kode, bruto, tarif, 0, 'Tanpa Fasilitas', '', P.tin + '000000', '411121-100', status || 'Normal'];
uji('Export SPT Masa dipilah menurut kode objek', () => { const h = spt([barisSpt('3273011205900001', '21-100-01', 9000000, 1.75), barisSpt('3273011205900002', '21-100-07', 1e7, 5), barisSpt('3273011205900003', '21-100-01', 1e7, 5, 'Batal')]); assert.equal(h.hasil.BPMP.length, 1); assert.equal(h.hasil.BP21.length, 1); assert.equal(h.info[0].batal, 1); assert.deepEqual(h.p, { tin:P.tin, nitku:'', tanggal:'2026-10-31', tahun:'2026' }); assert.equal(h.hasil.BPMP[0].StatusTaxExemption, undefined); assert.equal(h.hasil.BPMP[0]._asal.kolom.Gross, 'G'); });
uji('PTKP dicocokkan dengan tarif SPT Masa', () => { const r = spt([barisSpt('3273011205900001', '21-100-01', 9000000, 1.75)]).hasil.BPMP[0]; Object.assign(r, { Position:'Staf' }); assert(/kemungkinannya: TK\/0/.test(cek('BPMP', r, POKOK).hasil[0].find(q => q.f === 'StatusTaxExemption').s)); r.StatusTaxExemption = 'K/1'; assert(ada(cek('BPMP', r, POKOK), 'StatusTaxExemption', 'w')); r.StatusTaxExemption = 'TK/0'; assert.equal(cek('BPMP', r, POKOK).cek, 0); });
uji('Tarif mengikuti bruto dan PTKP, kecuali fasilitas lainnya', () => { const r = { Rate:'2', Gross:'1' }; M.lepasTarif('BPMP', r, 'Gross'); assert.equal(r.Rate, ''); r.Rate = '3'; r.TaxCertificate = 'ETC'; M.lepasTarif('BPMP', r, 'Gross'); assert.equal(r.Rate, '3'); assert.equal(M.lepasTarif('BPMP', r, 'Position'), false); });
uji('Letak kolom converter DJP', () => ['A1', 'A2', 'BPMP', 'BP21'].forEach(k => { assert.deepEqual(M.LETAK_DJP[k].kolom, C[k].kolom); assert.equal(M.LETAK_DJP[k].awal, C[k].awal); }));
const DATA = {
  A1:[a1({ _nama:'A & <B>', WithholdingDate:'2026-12-31' }), a1({ CounterpartTin:'3273015708950002', CounterpartOpt:'Foreign', CounterpartPassport:'X123' })], A2:[a1({ CounterpartNipNrp:'199005122015031001' })],
  BPMP:Array.from({ length:1100 }, (_, i) => ({ CounterpartTin:'32730112059' + (10000 + i), StatusTaxExemption:['TK/0', 'K/1', 'K/3'][i % 3], Position:'Staf', Gross:String(5e6 + i * 12345.5), TaxCertificate:i === 9 ? 'ETC' : '', Rate:i === 9 ? '3' : '' })),
  BP21:M.OBJEK21.map((o, i) => ({ CounterpartTin:'32730112059' + (10000 + i), StatusTaxExemption:'TK/0', TaxObjectCode:o[0], Gross:'2000000', Document:'Contract', DocumentNumber:'001', DocumentDate:'2026-10-01' })) };
uji('Simpan ke template kita lalu dibaca lagi', () => { const o = T.templat(X, C.templat, DATA, POKOK), h = buku(o.isi); Object.keys(DATA).forEach(k => { sama(k, DATA[k], h); assert.equal(h.hasil[k][0]._asal.baris, o.letak[k].awal); assert.equal(h.hasil[k][0]._asal.kolom.CounterpartTin, o.letak[k].kolom.CounterpartTin); }); });
uji('Simpan ke converter DJP lalu dibaca lagi', () => Object.keys(DATA).forEach(k => { const h = buku(T.djp(X, C[k], k, DATA[k], POKOK).isi); sama(k, DATA[k], h); assert.equal(h.hasil[k][0]._asal.baris, C[k].awal); }));
uji('Data XML dipasangkan dengan baris Excel', () => { const d = { rows:[{ CounterpartTin:'2' }, { CounterpartTin:'1', Gross:'5' }, { CounterpartTin:'1', Gross:'7' }] }, e = [{ CounterpartTin:'1', Gross:'7' }, { CounterpartTin:'1', Gross:'5' }, { CounterpartTin:'2' }, { CounterpartTin:'9' }]; assert.deepEqual(M.pasangExcel(d, e), [e[2], e[1], e[0]]); });
uji('Kata baris pada error juga dicari sebagai baris XML', () => { const d = M.bacaXml(M.buatXml('BPMP', P.tin, DATA.BPMP.slice(0, 3).map(r => M.lengkapi('BPMP', r, POKOK)))), t = M.bacaError('Kode objek pajak baris 25 tidak valid', d).temuan; assert.equal(t.length, 1); assert.equal(t[0].alasan, 'mungkin'); assert.equal(t[0].i, 1); });
console.log(n + ' uji lulus');
