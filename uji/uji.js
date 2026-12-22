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
console.log(n + ' uji lulus');
