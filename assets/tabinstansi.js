/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Tampilan tab Instansi Pemerintah. Aturan dan hitungannya ada di instansi.js. */
(function () {
  'use strict';
  const M = window.Mesin, J = M.JENIS, N = window.Instansi, A = window.Alat, { $, h, angka, kolom, labelFix, bacaBuku, bacaBerkas, muatCetakan, unduhBlob, daftarBerkas, catatXml, XLS } = A, BULAN = M.BULAN, PER = 50;
  const S = { ip:N.baru(), masa:new Date().getMonth() || 12, jenis:'BPMP', impor:false, semuaTemuan:false, hasil:null, cek:{}, tunggu:[], ubah:false, hal:{ bulan:0, akhir:0 }, form:null };
  const dlg = $('dlg-ip'), pMasa = m => m === S.masa ? isiP() : Object.assign({}, S.ip.p, { masa:String(m), tanggal:/^\d{4}$/.test(S.ip.p.tahun) ? M.akhirBulan(S.ip.p.tahun, m) : '' });
  const BAGIAN = { non:'non-DTP', dtp:'DTP' }, isiP = () => Object.assign({}, S.ip.p, { masa:String(S.masa), tanggal:/^\d{4}$/.test(S.ip.p.tahun) ? (S.ip.p.masa === String(S.masa) && S.ip.p.tanggal) || M.akhirBulan(S.ip.p.tahun, S.masa) : '' });
  const info = (lv, t) => `<div class="info ${lv}"><p>${t}</p></div>`, uang = v => v === null || v === undefined ? '-' : angka(v), kblb = v => v === null || v === undefined ? '-' : v < 0 ? `(${angka(-v)})` : angka(v), CAP = { e:'Salah', w:'Perlu dicek' };

  /* ---------- Data pemotong ---------- */
  const FP = [{ x:'tin', l:'NPWP Pemotong', t:'nik', r:1, h:'16 digit, sama dengan NPWP login Coretax.' }, { x:'nitku', l:'ID TKU Pemotong', t:'nitku', h:'Kosongkan bila kantor pusat.' }, { x:'tahun', l:'Tahun Pajak', t:'tahun', r:1 }, { x:'tanggal', l:'Tanggal Pemotongan', t:'tanggal', h:'Untuk masa yang sedang dibuka.' }];
  function gambarPemotong() { const p = isiP(); $('ip-pemotong').innerHTML = FP.map(f => kolom(f, p[f.x] || '', 'ipm-' + f.x, f.x === 'nitku' && /^\d{16}$/.test(p.tin) ? p.tin + '000000' : undefined)).join(''); }
  $('ip-pemotong').addEventListener('change', e => { const x = e.target.dataset.x; if (!x) return; S.ip.p[x] = M.normal(FP.find(f => f.x === x), e.target.value); if (x === 'tin') delete S.ip.p.hilangTin; if (x === 'tanggal') S.ip.p.masa = String(S.masa); S.ubah = true; gambarPemotong(); segar(); });

  /* ---------- Hitung ulang ---------- */
  function segar() {
    const p = isiP(), t = S.hasil = N.turunkan(S.ip, S.masa); ['BPMP', 'A1', 'A2'].forEach(k => { S.cek[k] = M.periksaSemua(k, t[k], p); });
    const ambil = (k, o) => S.cek[k].hasil[t[k].indexOf(o)].filter(q => q.lv !== 'i').map(q => Object.assign({ jenis:k, o }, q));
    t.bulanan.forEach(b => { const lihat = new Set(); b.temuan = b.jadi.flatMap(o => ambil('BPMP', o)).filter(q => { const i = q.f + q.m; if (lihat.has(i)) return false; lihat.add(i); return true; }).sort((a, c) => a.lv < c.lv ? -1 : 1); });
    t.akhir.forEach(z => { z.temuan = ambil(z.k, z.o).filter(q => !(z.dua && q.m === 'Gaji 0.')).sort((a, c) => a.lv < c.lv ? -1 : 1); });
    if (S.geser || !['BPMP', 'A1', 'A2'].includes(S.jenis)) { S.geser = false; if (!adaMasa(S.jenis)) S.jenis = ['BPMP', 'A1', 'A2'].find(adaMasa) || (S.masa === 12 && S.jenis === 'BPMP' ? 'A1' : S.jenis); }
    gambarMasa(); gambarJenis(); gambarBulan(); gambarAkhir(); gambarKeluaran(); if (!dlg.open) gambarCek();
  }
  const adaMasa = k => S.hasil[k].length;
  const KET = { BPMP:'Setiap bulan selain masa pajak terakhir', A1:'PPPK dan pegawai tetap lain, masa pajak terakhir', A2:'PNS, TNI, Polri, dan pejabat negara, masa pajak terakhir' }, JUDUL = { BPMP:J.BPMP.judul, A1:J.A1.judul, A2:J.A2.judul };
  function gambarJenis() { $('ip-jenis').innerHTML = ['BPMP', 'A1', 'A2'].map(k => `<button type="button" data-j="${k}" aria-pressed="${k === S.jenis}"><b>${h(JUDUL[k])}</b><span>${KET[k]}</span>${adaMasa(k) ? `<em title="Jumlah bukti potong">${adaMasa(k)}</em>` : ''}</button>`).join(''); }
  $('ip-jenis').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; S.jenis = b.dataset.j; if (S.jenis !== 'BPMP' && S.masa !== 12 && !N.adaIsi(S.ip)) keMasa(12, true); else segar(); $('ip-jenis').querySelector(`[data-j="${S.jenis}"]`).focus(); };
  /* Setelah impor: temuan dari semua bulan, supaya bulan yang tidak dibuka pun terlihat */
  function gambarCek() {
    const K = $('ip-cek'); K.hidden = !S.impor || !N.adaIsi(S.ip); if (K.hidden) { K.innerHTML = ''; return; }
    const G = new Map(); let n = 0, umum = [];
    for (let m = 1; m <= 12; m++) { const t = N.turunkan(S.ip, m), p = pMasa(m), dua = new Set(t.akhir.filter(z => z.dua).map(z => z.o)); ['BPMP', 'A1', 'A2'].forEach(k => { const c = M.periksaSemua(k, t[k], p); n += t[k].length; if (t[k].length) umum = c.umum.filter(q => q.f === 'TIN' && q.lv === 'e'); c.hasil.forEach((a, i) => a.forEach(q => { const o = t[k][i]; if (q.lv === 'i' || (dua.has(o) && q.m === 'Gaji 0.')) return; const id = [k, o.CounterpartTin || i + '-' + m, q.f, q.m].join('|'); if (!G.has(id)) G.set(id, { k, m, o, q, bulan:[] }); if (!G.get(id).bulan.includes(m)) G.get(id).bulan.push(m); })); }); }
    const a = S.temuan = [...G.values()].sort((x, y) => (x.q.lv === 'e' ? 0 : 1) - (y.q.lv === 'e' ? 0 : 1)), e = a.filter(z => z.q.lv === 'e').length, batas = S.semuaTemuan ? 200 : 6;
    K.innerHTML = `<h3>Hasil pengecekan</h3>${umum.map(q => info('e', `<b>${h(q.m)}</b> ${h(q.s)}`)).join('')}${!a.length ? `<p class="beres"><span class="cap ok">${n} data diperiksa</span> ${umum.length ? 'Data pegawainya sudah benar.' : 'Tidak ada yang salah. Silakan pilih hasilnya di bawah.'}</p>` : `<div class="status">${e ? `<span class="cap e">${e} salah</span>` : ''}${a.length - e ? `<span class="cap w">${a.length - e} perlu dicek</span>` : ''}<span class="cap ok">${n} data diperiksa</span></div><ul class="temuan-impor">${a.slice(0, batas).map((z, i) => { const as = z.o._asal; return `<li class="${z.q.lv}"><div><b>${h(z.o._nama || z.o.CounterpartTin || 'Tanpa nama')}</b> <small>${J[z.k].nama} ${BULAN[z.m - 1]}${z.bulan.length > 1 ? ` dan ${z.bulan.length - 1} bulan lain (${z.bulan.slice(1).map(m => BULAN[m - 1].slice(0, 3)).join(', ')})` : ''}${as && as.sheet ? `, tab ${h(as.sheet)} ${as.kolom && as.kolom[z.q.f] ? 'sel ' + as.kolom[z.q.f] : 'baris '}${as.baris}` : ''}</small><p>${h(z.q.m)} ${h(z.q.s)}</p></div><div class="aksi"><button type="button" class="btn mini sekunder" data-ke="${i}">Perbaiki</button></div></li>`; }).join('')}</ul>${a.length > batas ? S.semuaTemuan ? `<p>Baru ${batas} dari ${a.length} yang tampil. Sisanya muncul setelah yang ini diperbaiki.</p>` : `<button type="button" class="btn mini sekunder" id="ip-semua-temuan">Tampilkan semua (${a.length})</button>` : ''}`}`;
  }
  $('ip-cek').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'ip-semua-temuan') { S.semuaTemuan = true; gambarCek(); return; } const z = S.temuan[b.dataset.ke]; if (!z) return; S.jenis = z.k; if (S.masa !== z.m) keMasa(z.m); else segar(); bukaForm(z.k === 'BPMP' ? { tipe:'bulan', r:z.o._sumber } : { tipe:'akhir', nik:z.o.CounterpartTin }); });

  function gambarMasa() {
    const t = S.hasil, nm = BULAN[S.masa - 1], K = $('ip-masa'), kos = t.belum, lalu = S.masa > 1 && S.ip.bulan[S.masa - 1].length, sepi = !S.ip.bulan[S.masa].length;
    K.innerHTML = `<h3>Pilih masa pajak</h3><p>Setiap bulan menghasilkan BPMP. Di masa terakhirnya, pegawai mendapat BPA1 atau BPA2, bukan BPMP.</p><div class="bulan">${BULAN.map((b, i) => { const n = N.jumlahMasa(S.ip, i + 1), a = ['BPMP', 'A1', 'A2'].filter(k => n[k]).map(k => `${n[k]} ${J[k].nama}`); return `<button type="button" data-m="${i + 1}" aria-pressed="${i + 1 === S.masa}"${a.length ? '' : ' class="sepi"'}><b>${b.slice(0, 3)}</b>${(a.length ? a : ['belum ada']).map(z => `<span>${z}</span>`).join('')}</button>`; }).join('')}</div>
      ${(S.ip.p.ket || {})[S.masa] ? `<p><b>Keterangan ${nm}:</b> ${h(S.ip.p.ket[S.masa])}</p>` : ''}${kos.length && !sepi ? info('w', `<b>${kos.length} pegawai ada di ${BULAN[S.masa - 2]}, tetapi tidak ada di ${nm}:</b> ${kos.slice(0, 5).map(r => h(r._nama || r.CounterpartTin)).join(', ')}${kos.length > 5 ? `, dan ${kos.length - 5} lainnya` : ''}. Bila sudah berhenti, isi Bulan Terakhirnya.`) : ''}${sepi && lalu && !t.akhir.length ? `<div class="aksi"><button type="button" class="btn sekunder" data-salin>Salin pegawai dari ${BULAN[S.masa - 2]}</button></div>` : ''}`;
  }
  $('ip-masa').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { keMasa(+b.dataset.m); $('ip-masa').querySelector(`[data-m="${S.masa}"]`).focus(); } else if ('salin' in b.dataset) { const n = N.salinBulan(S.ip, S.masa - 1, S.masa); S.ubah = true; segar(); $('ip-pesan').innerHTML = info('ok', `${n} pegawai disalin dari ${BULAN[S.masa - 2]}. THR dan gaji ketiga belas tidak ikut disalin.`); } });
  function keMasa(m, tetap) { S.masa = m; S.geser = !tetap; S.hal = { bulan:0, akhir:0 }; $('ip-berkas').innerHTML = ''; gambarPemotong(); segar(); }

  /* ---------- Daftar ---------- */
  const berat = a => a.some(q => q.lv === 'e') ? 'e' : a.length ? 'w' : 'ok', capStatus = a => { const b = berat(a); return `<span class="cap ${b}">${b === 'ok' ? 'Siap' : CAP[b]}</span>`; }, ketTemuan = a => a.length ? h(a[0].m) + (a.length > 1 ? ` <b>+${a.length - 1} lagi</b>` : '') : '';
  const siapa = (nama, nik, st) => `<td><button type="button" class="buka" data-edit>${h(nama || nik || 'Belum diisi')}</button>${nama ? `<div class="kode">${h(nik)}</div>` : ''}<small>${h(st || '')}</small></td>`;
  const halaman = (k, n) => { const j = Math.max(1, Math.ceil(n / PER)); S.hal[k] = Math.min(S.hal[k], j - 1); return j > 1 ? `<div class="halaman"><button type="button" class="btn mini sekunder" data-hal="-1"${S.hal[k] ? '' : ' disabled'}>Sebelumnya</button> Halaman ${S.hal[k] + 1} dari ${j} <button type="button" class="btn mini sekunder" data-hal="1"${S.hal[k] < j - 1 ? '' : ' disabled'}>Berikutnya</button></div>` : ''; };
  const potong = (k, a) => { const kaki = halaman(k, a.length); return [a.map((z, i) => [z, i]).slice(S.hal[k] * PER, S.hal[k] * PER + PER), kaki]; }, ringkas = a => { const e = a.filter(z => berat(z.temuan) === 'e').length, w = a.filter(z => berat(z.temuan) === 'w').length; return `<div class="status"><span class="cap ok">${a.length - e} dari ${a.length} siap</span>${e ? `<span class="cap e">${e} pegawai ada yang salah</span>` : ''}${w ? `<span class="cap w">${w} perlu dicek</span>` : ''}</div>`; };
  function gambarBulan() {
    const a = S.hasil.bulanan, K = $('ip-bulanan'), nm = BULAN[S.masa - 1]; K.innerHTML = ''; if (S.jenis !== 'BPMP') return;
    if (!a.length) { K.innerHTML = `<div class="kosong"><p>Belum ada BPMP di masa ${nm}. Tambah satu per satu, atau impor file Excel di atas.</p></div>`; return; }
    const punya = {}; a.forEach(b => { const n = b.r.CounterpartTin || ''; if (n) punya[n] = (punya[n] || 0) + b.jadi.length; }); const dua = Object.values(punya).filter(n => n > 1).length, [isi, kaki] = potong('bulan', a), sel = z => z.bruto ? `<td class="angka">${angka(z.bruto)}</td><td class="angka">${z.tarif === null ? '-' : String(z.tarif).replace('.', ',') + '%'}</td><td class="angka">${uang(z.pph)}</td>` : '<td class="angka">-</td><td class="angka">-</td><td class="angka">-</td>';
    K.innerHTML = `${ringkas(a)}${dua ? info('', `<b>${dua} pegawai mendapat lebih dari satu BPMP</b> di masa ini, misalnya satu untuk non-DTP dan satu untuk DTP. TER dicari terpisah, dan semuanya tanpa fasilitas.`) : ''}<div class="gulir"><table class="tbl data ip"><thead><tr><th colspan="2"></th><th colspan="3" class="non">Non-DTP, dipotong dari pegawai</th><th colspan="3" class="dtp">DTP, ditanggung pemerintah</th><th colspan="4"></th></tr><tr><th>No</th><th>Pegawai</th><th class="angka">Bruto</th><th class="angka">TER</th><th class="angka">PPh</th><th class="angka">Bruto</th><th class="angka">TER</th><th class="angka">PPh</th><th>BPMP</th><th>Status</th><th>Temuan</th><th>Aksi</th></tr></thead><tbody>${isi.map(([b, i]) => `<tr data-i="${i}"><td>${i + 1}</td>${siapa(b.r._nama, b.r.CounterpartTin, [b.r._status, N.namaJenis(b.r)].filter(Boolean).join(', '))}${sel(b.non)}${sel(b.dtp)}<td>${b.jadi.length}</td><td>${capStatus(b.temuan)}</td><td class="ket">${ketTemuan(b.temuan)}</td><td class="aksi-baris"><button type="button" class="btn mini sekunder" data-edit>Edit</button> <button type="button" class="btn mini hapus" data-hapus>Hapus</button></td></tr>`).join('')}</tbody></table></div>${kaki}`;
  }
  function gambarAkhir() {
    const a = S.hasil.akhir.filter(z => z.k === S.jenis), K = $('ip-akhir'), nm = BULAN[S.masa - 1]; K.innerHTML = ''; if (S.jenis === 'BPMP') return;
    if (!a.length) { K.innerHTML = `<div class="kosong"><p>Belum ada ${J[S.jenis].nama} di masa ${nm}.${S.masa < 12 ? ` ${J[S.jenis].nama} dibuat di masa pajak terakhir pegawai, biasanya Desember.` : ''} Tambah satu per satu, atau impor file Excel di atas.</p></div>`; return; }
    const [isi, kaki] = potong('akhir', a), kb = a.reduce((t, z) => t + Math.max(0, z.H && z.H.bl || 0), 0), lb = a.reduce((t, z) => t + Math.max(0, -(z.H && z.H.bl || 0)), 0), tiga = (x, y, z) => `<td class="angka">${uang(x)}</td><td class="angka">${uang(y)}</td><td class="angka ${z < 0 ? 'lb' : z > 0 ? 'kb' : ''}"><b>${kblb(z)}</b></td>`;
    const tanpa = a.filter(z => z.H && z.H.jum === null).length;
    K.innerHTML = `${ringkas(a)}${tanpa ? info('', `<b>KB/LB ${tanpa} pegawai ditulis "-"</b> karena PPh di BPMP sebelumnya tidak ada di file ini. XML tetap bisa dibuat, karena PPh itu tidak masuk XML. Cocokkan KB/LB di Coretax, atau isi PPh-nya lewat Edit.`) : ''}<div class="angka-bpmp ip3"><div><b>${angka(kb)}</b>KB, dipotong dari pegawai</div><div><b>${angka(lb)}</b>LB, dikembalikan ke pegawai</div><div><b>${kblb(a.reduce((t, z) => t + (z.H && z.H.dl || 0), 0))}</b>KB atau (LB) DTP. LB DTP tidak dikembalikan</div></div>
      <div class="gulir"><table class="tbl data ip"><thead><tr><th colspan="2"></th><th colspan="3" class="non">Bagian pegawai (non-DTP)</th><th colspan="3" class="dtp">Bagian pemerintah (DTP)</th><th colspan="3"></th></tr><tr><th>No</th><th>Pegawai</th><th class="angka">PPh setahun</th><th class="angka">Sudah dipotong</th><th class="angka">KB / (LB)</th><th class="angka">PPh setahun</th><th class="angka">Sudah DTP</th><th class="angka">KB / (LB)</th><th>Status</th><th>Temuan</th><th>Aksi</th></tr></thead><tbody>${isi.map(([z, i]) => { const H = z.H || {}; return `<tr data-i="${S.hasil.akhir.indexOf(z)}"><td>${i + 1}</td>${siapa(z.o._nama, z.nik, z.status + (z.dua ? ', dua instansi' : ''))}${tiga(H.bp, H.bs, H.bl)}${tiga(H.dp, H.ds, H.dl)}<td>${capStatus(z.temuan)}</td><td class="ket">${ketTemuan(z.temuan)}</td><td class="aksi-baris"><button type="button" class="btn mini sekunder" data-edit>Edit</button></td></tr>`; }).join('')}</tbody></table></div>${kaki}<div class="aksi"><button type="button" class="btn mini sekunder" id="ip-catatan">Unduh catatan pemotongan (A1 sampai A14)</button></div>`;
  }
  const buangBaris = r => { [S.ip.setahun, S.ip.akhir, ...Object.values(S.ip.bulan)].forEach(a => { const i = a.indexOf(r); if (i >= 0) a.splice(i, 1); }); };
  const klik = (k, buka) => e => {
    const b = e.target.closest('button'), t = e.target.closest('tr[data-i]'); if (b && b.dataset.hal) { S.hal[k] += +b.dataset.hal; segar(); return; } if (b && b.id === 'ip-catatan') return unduhCatatan(); if (!t) return;
    if (b && 'hapus' in b.dataset) { if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = 'Yakin?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.textContent = 'Hapus'; } }, 4000); return; } buangBaris(S.hasil.bulanan[t.dataset.i].r); S.ubah = true; segar(); return; } buka(+t.dataset.i);
  };
  $('ip-bulanan').addEventListener('click', klik('bulan', i => bukaForm({ tipe:'bulan', r:S.hasil.bulanan[i].r }))); $('ip-akhir').addEventListener('click', klik('akhir', i => bukaForm({ tipe:'akhir', nik:S.hasil.akhir[i].nik })));
  $('ip-tambah').onclick = () => { const r = {}; S.ip.bulan[S.masa].push(r); bukaForm({ tipe:'bulan', r, baru:true }); };
  $('ip-kosongkan').onclick = e => { const b = e.currentTarget; if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = 'Yakin hapus data setahun?'; setTimeout(() => { delete b.dataset.yakin; b.textContent = 'Kosongkan'; }, 4000); return; } delete b.dataset.yakin; b.textContent = 'Kosongkan'; const p = S.ip.p; S.ip = N.baru(); S.ip.p = Object.assign(p, { ket:{} }); S.ubah = S.impor = false; S.tunggu = []; gambarTunggu(); $('ip-pesan').innerHTML = $('ip-berkas').innerHTML = ''; segar(); };

  /* ---------- Form satu pegawai ---------- */
  const KELOMPOK_AKHIR = 'Jumlah setahun: isi hanya bila tab bulanan tidak lengkap';
  /* Di masa terakhir, tiga sumber disunting bersama: penghasilan bulan itu, Hitung DTP, dan Jumlah setahun */
  function sumberForm(F) {
    if (F.tipe === 'bulan') return [{ id:'b', r:F.r, f:N.KOL.bulan.fields, judul:'' }];
    const q = N.peta(S.ip).get(F.nik) || { bulan:{} }, m = S.masa, a = []; F.akhir = F.akhir || q.akhir || { CounterpartTin:F.nik }; F.setahun = F.setahun || q.setahun || { CounterpartTin:F.nik };
    (q.rinci && q.rinci[m] || []).forEach((r, i, semua) => a.push({ id:'b' + (i || ''), r, f:N.KOL.bulan.fields.filter(f => !['_np', '_dp', 'WithholdingDate'].includes(f.x)), judul:'Penghasilan ' + BULAN[m - 1] + (semua.length > 1 ? `, baris ${i + 1} dari ${semua.length}` : '') }));
    a.push({ id:'a', r:F.akhir, f:N.KOL.akhir.fields.filter(f => f.x !== 'CounterpartTin'), judul:'Masa pajak terakhir' }, { id:'s', r:F.setahun, f:N.KOL.setahun.fields.filter(f => f.x !== 'CounterpartTin' && !N.BERSAMA.includes(f.x)), judul:KELOMPOK_AKHIR }); return a;
  }
  function bukaForm(F, fokus) {
    S.form = F; const src = S.sumber = sumberForm(F); let s = '';
    src.forEach(z => { let g = '', t = ''; z.f.forEach(f => { if (f.g !== g) { t += (g ? '</div>' : '') + `<h3 class="${f.w ? f.g.startsWith('DTP') ? 'dtp' : 'non' : ''}">${h(f.g)}</h3><div class="form">`; g = f.g; } t += kolom(f, M.kosong(z.r[f.x]) ? '' : String(z.r[f.x]), `ip-${z.id}-${f.x}`, f.x === '_jenis' && M.kosong(z.r._jenis) ? N.jenisBawaan(z.r._status) || undefined : undefined); }); t += '</div>'; s += z.id === 's' ? `<details${Object.keys(z.r).some(x => x[0] !== '_' && x !== 'CounterpartTin' && !M.kosong(z.r[x])) ? ' open' : ''}><summary>${h(z.judul)}</summary>${t}</details>` : (z.judul ? `<h3 class="judul-sumber">${h(z.judul)}</h3>` : '') + t; });
    $('dlg-ip-isi').innerHTML = s + '<div id="dlg-ip-hitung" aria-live="polite"></div>'; $('dlg-ip-hapus').hidden = F.tipe !== 'bulan'; pesanForm(); if (!dlg.open) dlg.showModal(); $('dlg-ip-isi').scrollTop = 0; const el = $(fokus || 'ip-b-_nama'); if (el) el.focus();
  }
  function pesanForm() {
    segar(); const F = S.form, t = S.hasil; let z = null, a = [];
    // Bagian yang ditutup pilihan Jenis Penghasilan tidak bisa diisi; yang telanjur terisi tetap bisa dikosongkan
    S.sumber.filter(q => q.id !== 'a').forEach(q => { const tutup = N.tertutup(q.r), J0 = $(`ip-${q.id}-_jenis`), oto = N.JENIS.find(z => z[0] === N.jenisBawaan(q.r._status)); if (J0) J0.options[0].textContent = oto ? 'Otomatis: ' + oto[1] : 'Pilih'; q.f.forEach(f => { const el = $(`ip-${q.id}-${f.x}`); if (el) el.disabled = tutup.includes(f.x) && M.kosong(q.r[f.x]); }); });
    if (F.tipe === 'bulan') { z = t.bulanan.find(b => b.r === F.r); a = z ? z.temuan : []; $('dlg-ip-judul').textContent = `${F.r._nama || 'Pegawai baru'}, ${BULAN[S.masa - 1]}`; } else { z = t.akhir.find(b => b.nik === F.nik); a = z ? z.temuan : []; $('dlg-ip-judul').textContent = `${z && z.o._nama || F.nik}, masa pajak terakhir`; }
    $('dlg-ip-isi').querySelectorAll('.isi').forEach(k => { k.classList.remove('e', 'w'); k.querySelector('.psn').innerHTML = ''; }); S.temuanForm = a; const NAMA = { TaxExemptOpt:'StatusTaxExemption', CounterpartPosition:'Position', Gross:F.tipe === 'bulan' && N.jenis(F.r) === 'dtp' ? 'd1' : 'n1' }, umum = [];
    a.forEach((q, i) => { const x = NAMA[q.f] || q.f, el = ['b', 'a', 's'].map(k => $(`ip-${k}-${x}`)).find(Boolean), isi = `<div class="pesan ${q.lv}"><b>${h(q.m)}</b>${h(q.s)}${q.fix ? `<br><button type="button" data-betul="${i}">${h(labelFix(q.fix, J[q.jenis]))}</button>` : ''}</div>`; if (!el) { umum.push(isi); return; } const k = el.closest('.isi'); k.classList.add(q.lv); k.querySelector('.psn').innerHTML += isi; });
    const baris = r => r.map(([l, ...v]) => `<tr><th scope="row">${l}</th>${v.map(x => `<td class="angka">${x}</td>`).join('')}</tr>`).join(''); let s = '';
    if (F.tipe === 'bulan' && z) s = `<table class="tbl hitung"><thead><tr><th></th><th class="angka">Non-DTP</th><th class="angka">DTP</th></tr></thead><tbody>${baris([['Bruto', angka(z.non.bruto), angka(z.dtp.bruto)], ['TER', ...[z.non, z.dtp].map(q => q.tarif === null ? '-' : String(q.tarif).replace('.', ',') + '%')], ['PPh', uang(z.non.pph), uang(z.dtp.pph)]])}</tbody></table>`;
    else if (F.tipe === 'bulan' && F.r.CounterpartTin) s = info('', `${BULAN[S.masa - 1]} adalah masa pajak terakhir pegawai ini, jadi hasilnya BPA1 atau BPA2, bukan BPMP.`);
    else if (z && z.H) { const H = z.H; s = `<table class="tbl hitung"><thead><tr><th></th><th class="angka">Semua (A)</th><th class="angka">Non-DTP saja (B)</th></tr></thead><tbody>${baris([['Bruto setahun', angka(H.ab), angka(H.bb)], ['Biaya jabatan atau pensiun', angka(H.aj), angka(H.bj)], ['Iuran dan zakat', angka(H.iz), angka(H.iz)], ...(z.dua ? [['Neto dari instansi gaji pokok', angka(H.neto1), '-']] : []), ['PTKP', angka(H.ptkp), angka(H.ptkp)], ['PKP', angka(H.ak), angka(H.bk)], ['PPh Pasal 17', angka(H.kotor), angka(H.bp)], ...(z.dua ? [['PPh di instansi gaji pokok', `(${angka(H.pph1)})`, '-']] : [])])}</tbody></table><table class="tbl hitung"><thead><tr><th></th><th class="angka">Pegawai</th><th class="angka">DTP (A - B)</th></tr></thead><tbody>${baris([['PPh setahun', angka(H.bp), angka(H.dp)], ['Sudah di BPMP sebelumnya', uang(H.bs), uang(H.ds)], ['KB / (LB) masa terakhir', kblb(H.bl), kblb(H.dl)]])}</tbody></table>`; }
    $('dlg-ip-hitung').innerHTML = umum.join('') + s;
  }
  const milik = e => { const m = /^ip-([as]|b\d*)-(.+)$/.exec(e.target.id || ''); return m && { z:S.sumber.find(q => q.id === m[1]), x:m[2] }; };
  $('dlg-ip-isi').addEventListener('change', e => {
    const q = milik(e); if (!q || !q.z) return; const { z, x } = q, f = z.f.find(k => k.x === x), lama = z.r[x] || ''; z.r[x] = M.normal(f, e.target.value); if (z.r[x] === '') delete z.r[x]; if (z.r._hilang) delete z.r._hilang[x]; S.ubah = true;
    // PPh ketikan sendiri tidak berlaku lagi setelah penghasilan atau PTKP-nya berubah
    if (z.id[0] === 'b' && (z.r[x] || '') !== lama) { if (N.NON.includes(x) || x === 'StatusTaxExemption') lepasKetik(z, '_np'); if (N.DTP.includes(x) || x === 'StatusTaxExemption') lepasKetik(z, '_dp'); }
    if (z.id[0] === 'b' && x === 'CounterpartTin' && S.form.tipe === 'akhir' && z.r[x]) { gantiNik(S.form.nik, z.r[x]); S.form.nik = z.r[x]; }
    const berisi = r => Object.keys(r).some(k => k !== 'CounterpartTin' && k !== '_asal' && !M.kosong(r[k])); if (z.id === 'a' && !S.ip.akhir.includes(z.r) && berisi(z.r)) S.ip.akhir.push(z.r); if (z.id === 's' && !S.ip.setahun.includes(z.r) && berisi(z.r)) S.ip.setahun.push(z.r); if (z.id === 's' && !berisi(z.r)) buangBaris(z.r);
    if (e.target.tagName === 'INPUT' && f.t !== 'tanggal') e.target.value = f.t === 'uang' && /^\d+(\.\d+)?$/.test(z.r[x] || '') ? angka(z.r[x]) : z.r[x] || ''; pesanForm();
  });
  const lepasKetik = (z, x) => { delete z.r[x]; const el = $(`ip-${z.id}-${x}`); if (el) el.value = ''; };
  function gantiNik(dari, ke) { [S.ip.setahun, S.ip.akhir, ...Object.values(S.ip.bulan)].forEach(a => a.forEach(r => { if (r.CounterpartTin === dari) { r.CounterpartTin = ke; if (r._hilang) delete r._hilang.CounterpartTin; } })); }
  /* Perbaikan otomatis diterapkan ke isian asalnya */
  $('dlg-ip-isi').addEventListener('click', e => {
    if (e.target.dataset.betul === undefined) return; const q = S.temuanForm[e.target.dataset.betul], F = S.form, r = F.tipe === 'bulan' ? F.r : F.akhir, NAMA = { TaxExemptOpt:'StatusTaxExemption', CounterpartPosition:'Position' };
    Object.entries(q.fix).forEach(([x, v]) => { const y = NAMA[x] || x; if (F.tipe === 'akhir') { if (y === 'CounterpartTin') { gantiNik(F.nik, v); F.nik = v; if (F.setahun) F.setahun.CounterpartTin = v; if (F.akhir) F.akhir.CounterpartTin = v; return; } if (NAMA[x]) { const p = N.peta(S.ip).get(F.nik); Object.values(p.bulan).concat(p.setahun || []).forEach(b => { if (!M.kosong(b[y])) b[y] = v; }); return; } if (!N.KOL.akhir.f[y]) return; r[y] = v; if (!S.ip.akhir.includes(r)) S.ip.akhir.push(r); } else r[y] = v; if (r._hilang) delete r._hilang[y]; }); S.ubah = true; const y = $('dlg-ip-isi').scrollTop; bukaForm(F); $('dlg-ip-isi').scrollTop = y;
  });
  dlg.addEventListener('close', () => { const F = S.form; if (F && F.tipe === 'bulan' && !N.KOL.bulan.fields.some(f => !M.kosong(F.r[f.x]))) buangBaris(F.r); S.form = null; S.geser = true; segar(); }); $('dlg-ip-ok').onclick = $('dlg-ip-tutup').onclick = () => dlg.close(); $('dlg-ip-form').onsubmit = e => e.preventDefault(); $('dlg-ip-hapus').onclick = () => { buangBaris(S.form.r); S.ubah = true; dlg.close(); };

  /* ---------- Impor ---------- */
  const tahunDari = d => { const t = new Set(['BPMP', 'A1', 'A2'].flatMap(k => (d.hasil[k] || []).map(r => r.TaxPeriodYear)).filter(Boolean)); if (d.p.tahun) t.add(d.p.tahun); return [...t]; };
  async function terima(...daftar) {
    if (!daftar.length) return; const P = $('ip-pesan'); P.innerHTML = info('', 'Membaca Excel...');
    try {
      if (daftar.some(f => !/\.(xlsx|xlsm)$/i.test(f.name))) throw Object.assign(new Error('teks'), { teks:'Simpan sebagai .xlsx lalu impor lagi. File XML diperiksa di tab Cek XML dan Error.' });
      const kita = [], djp = [];
      for (const f of daftar) {
        const wb = XLSX.read(await bacaBerkas(f, 'readAsArrayBuffer'), { type:'array' }); if (wb.SheetNames.includes(N.TAB.akhir)) { const d = N.bacaTemplate(XLSX, wb); kita.push({ nama:f.name, ip:d.ip, info:d.info, versi:window.TabPerbarui.catatan(wb, f) }); continue; }
        const d = await bacaBuku(f), salah = t => { throw Object.assign(new Error('teks'), { teks:f.name + ': ' + t }); };
        if (d.tahunan) { if (d.tahunan.A1 && !d.tahunan.A2) salah('ini template pegawai tetap swasta. Impor di tab XML Swasta dan BP21.'); kita.push({ nama:f.name, ip:N.dariPns(d.tahunan.A2, d.p), info:d.info, pns:true, versi:d.catatanVersi }); }
        else if (d.info.some(q => q.ebupot || q.spt)) salah('ini hasil export dari Coretax, bukan template. Export BPMP bisa dicek di tab Cek BPMP Setahun.'); else if (['BPMP', 'A1', 'A2'].some(k => (d.hasil[k] || []).length)) djp.push({ nama:f.name, d }); else if ((d.hasil.BP21 || []).length) { if (daftar.length > 1) salah('BP21 diimpor sendiri, terpisah dari file lain.'); P.innerHTML = ''; A.keTab('buat'); return A.terimaExcel(f); } else salah(d.info.length ? 'terbaca, tetapi belum ada data pegawainya.' : 'judul kolomnya tidak dikenali.');
      }
      if (kita.length > 1) throw Object.assign(new Error('teks'), { teks:'Impor satu template taxyapper saja dalam sekali pilih.' });
      const tin = new Set([...kita.map(z => z.ip.p.tin), ...djp.map(z => z.d.p.tin), ...(kita.length ? [] : N.adaIsi(S.ip) || S.tunggu.length ? [S.ip.p.tin] : [])].filter(Boolean)), th = new Set([...kita.map(z => z.ip.p.tahun), ...djp.flatMap(z => tahunDari(z.d)), ...(kita.length || !N.adaIsi(S.ip) ? [] : [S.ip.p.tahun])].filter(Boolean));
      if (tin.size > 1) throw Object.assign(new Error('teks'), { teks:'NPWP pemotongnya berbeda. Untuk pemotong lain, klik Kosongkan dulu.' }); if (th.size > 1) throw Object.assign(new Error('teks'), { teks:`Tahun pajaknya berbeda (${[...th].sort().join(' dan ')}). Satu data hanya untuk satu tahun pajak.` });
      if (kita.length) {
        if (N.adaIsi(S.ip) && !confirm('Data di tab ini akan diganti dengan isi Excel. Lanjutkan?')) { P.innerHTML = ''; return; }
        const { ip, nama, pns } = kita[0]; [ip.setahun, ip.akhir, ...Object.values(ip.bulan)].forEach(a => a.forEach(r => { if (r._asal) r._asal.berkas = nama; })); S.ip = ip; S.ubah = S.impor = true; S.semuaTemuan = false;
        const n = N.peta(ip).size, bl = Object.keys(ip.bulan).filter(m => ip.bulan[m].length), kurang = kita[0].info.filter(q => q.jumlah && q.takAda && q.takAda.length); const m = +ip.p.masa || +bl[bl.length - 1] || 12;
        P.innerHTML = (n ? info('ok', `<b>${h(nama)} terbaca:</b> ${n} pegawai, ${bl.length} bulan terisi.${pns ? ' Semua penghasilan di template PNS, TNI, Polri dimasukkan sebagai DTP. Bila ada yang non-DTP, misalnya dari PNBP BLU, pilih Campur lalu pindahkan lewat Edit.' : ''} File ini hanya dibaca di perangkat Anda.`) : info('w', '<b>File terbaca, tetapi belum ada data pegawai.</b> Isi mulai baris tepat di bawah judul kolom.')) + kurang.map(q => info('w', `<b>Judul kolom hilang di tab ${h(q.sheet)}:</b> ${q.takAda.map(h).join(', ')}. Isinya dianggap kosong.`)).join('') + (kita[0].versi || '');
        keMasa(m >= 1 && m <= 12 ? m : 12);
      } else P.innerHTML = '';
      if (djp.length) { djp.forEach(z => S.tunggu.push(Object.assign(z, N.tebak(z.nama, z.d.hasil)))); gambarTunggu(); $('ip-tunggu').scrollIntoView({ block:'nearest' }); }
    } catch (e) { if (e.message !== 'teks') console.error(e); P.innerHTML = info('e', `<b>File tidak dapat dibaca.</b> ${e.message === 'teks' ? h(e.teks) : 'Pastikan file tidak dikunci kata sandi, lalu simpan ulang sebagai .xlsx.'}`); }
  }
  /* Converter DJP tidak memuat tanda DTP dan status kepegawaian, jadi ditanyakan per file */
  function gambarTunggu() {
    const K = $('ip-tunggu'); K.hidden = !S.tunggu.length; if (K.hidden) { K.innerHTML = ''; return; } const pilih = (i, x, v, e) => `<select data-t="${i}" data-x="${x}" aria-label="${x === 'status' ? 'Status pegawai' : 'Bagian penghasilan'}">${e.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select>`;
    K.innerHTML = `<h3>Tentukan isi file dari converter DJP</h3><p>Converter DJP tidak menandai DTP atau non-DTP dan tidak memuat status kepegawaian. Pilih dulu, lalu masukkan.</p><div class="gulir"><table class="tbl"><thead><tr><th>File</th><th>Isi</th><th>Status pegawai</th><th>BPMP di file ini</th><th></th></tr></thead><tbody>${S.tunggu.map((z, i) => { const a = ['BPMP', 'A1', 'A2'].filter(k => (z.d.hasil[k] || []).length); return `<tr><td>${h(z.nama)}</td><td>${a.map(k => `${z.d.hasil[k].length} ${J[k].nama}`).join(', ')}</td><td>${pilih(i, 'status', z.status, N.STATUS.map(s => [s, s]))}</td><td>${a.includes('BPMP') ? pilih(i, 'bagian', z.bagian, [['', 'Pilih bagiannya'], ['non', 'Non-DTP, dipotong dari pegawai'], ['dtp', 'DTP, ditanggung pemerintah'], ['urut', 'Dua baris per pegawai: non-DTP lalu DTP']]) : a.includes('A1') ? 'BPA1: THR masuk DTP, sisanya non-DTP' : 'BPA2: semua masuk DTP'}</td><td><button type="button" class="btn mini teks" data-buang="${i}">Batal</button></td></tr>`; }).join('')}</tbody></table></div><div class="aksi"><button type="button" class="btn" data-masuk>Masukkan ${S.tunggu.length} file</button><span id="ip-tunggu-pesan" role="status"></span></div>`;
  }
  $('ip-tunggu').addEventListener('change', e => { const d = e.target.dataset; if (d.t !== undefined) S.tunggu[d.t][d.x] = e.target.value; });
  $('ip-tunggu').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.buang) { S.tunggu.splice(+b.dataset.buang, 1); gambarTunggu(); return; } if (!('masuk' in b.dataset)) return;
    if (S.tunggu.some(z => (z.d.hasil.BPMP || []).length && !z.bagian)) { $('ip-tunggu-pesan').textContent = 'Pilih dulu bagian BPMP-nya: non-DTP atau DTP.'; return; }
    const catat = {}, akhir = S.tunggu.filter(z => (z.d.hasil.A1 || []).length || (z.d.hasil.A2 || []).length), p = S.ip.p; let n = 0, m = 0;
    // BPA1 dan BPA2 didahulukan karena menunjukkan status pegawainya
    akhir.concat(S.tunggu.filter(z => !akhir.includes(z))).forEach(z => { if (z.d.p.tin) { p.tin = z.d.p.tin; if (z.d.p.hilangTin) p.hilangTin = true; } if (!p.tahun) p.tahun = tahunDari(z.d)[0] || ''; ['BPMP', 'A1', 'A2'].forEach(k => (z.d.hasil[k] || []).forEach(r => { m = Math.max(m, +(k === 'BPMP' ? r.TaxPeriodMonth || z.d.p.masa : r.TaxPeriodMonthEnd) || 0); })); n += N.dariDjp(S.ip, z.d.hasil, z.d.p, z, catat); });
    S.tunggu = []; S.ubah = S.impor = true; S.semuaTemuan = false; gambarTunggu(); $('ip-pesan').innerHTML = info('ok', `<b>${n} data dari converter DJP sudah masuk.</b> Nama pegawai tidak ada di converter, jadi masih kosong.`) + (Object.keys(catat).length ? info('w', `<b>Yang berbeda dari file aslinya:</b> ${Object.entries(catat).map(([t, j]) => `${h(t)} (${j} data)`).join('; ')}.`) : ''); keMasa(m >= 1 && m <= 12 ? m : 12);
  });
  $('ip-file').onchange = e => { terima(...e.target.files); e.target.value = ''; };

  /* ---------- Hasil ---------- */
  function gambarKeluaran() {
    const K = $('ip-keluaran'), ada = ['BPMP', 'A1', 'A2'].filter(adaMasa), nm = BULAN[S.masa - 1]; K.hidden = !N.adaIsi(S.ip); $('ip-kosongkan').hidden = K.hidden; if (K.hidden) return;
    const non = S.hasil.BPMP.filter(o => o._bagian === 'non').length, dtp = S.hasil.BPMP.length - non, isi = [non && `${non} BPMP non-DTP`, dtp && `${dtp} BPMP DTP`, ...['A1', 'A2'].filter(adaMasa).map(k => `${adaMasa(k)} ${J[k].nama}`)].filter(Boolean);
    $('ip-hasil3').innerHTML = `<section><h4>XML untuk Coretax</h4><p>${isi.length ? `Masa ${nm}: ${isi.join(', ')}. Jadi ${isi.length} file XML.` : `Belum ada data di masa ${nm}.`}</p><button type="button" class="btn" data-hasil="xml"${ada.length ? '' : ' disabled'}>Unduh XML masa ${nm}</button></section>
      <section><h4>Excel versi taxyapper</h4><p>Semua bulan, DTP dan non-DTP, KB atau LB, dan catatan A1 sampai A14. Bisa diimpor lagi di sini.</p><button type="button" class="btn sekunder" data-hasil="kita">Simpan Excel taxyapper</button></section>
      <section><h4>Excel versi DJP</h4><p>BPMP DTP dan non-DTP dipisah per file. Nama, rincian BPMP, dan angka KB atau LB tidak ikut karena tidak ada kolomnya.</p><div class="unduhan"><button type="button" class="btn sekunder" data-hasil="djp"${ada.length ? '' : ' disabled'}>Masa ${nm}</button><button type="button" class="btn sekunder" data-hasil="djp-semua">Semua bulan</button></div></section>`;
  }
  /* Satu file untuk setiap jenis; BPMP dipisah menurut bagiannya karena XML tidak punya kolom penanda DTP */
  const kelompok = (t, p) => [['BPMP', 'non'], ['BPMP', 'dtp'], ['A1'], ['A2']].map(([k, b]) => ({ k, b, rows:t[k].filter(o => !b || o._bagian === b), p })).filter(g => g.rows.length);
  const namaFile = (g, akhiran) => `${J[g.k].nama}${g.b ? '_' + BAGIAN[g.b] : ''}_${S.ip.p.tin || 'draf'}_${akhiran}`;
  $('ip-keluaran').addEventListener('click', async e => {
    const b = e.target.closest('[data-hasil]'); if (!b) return; const a = b.dataset.hasil, W = $('ip-berkas'), p = isiP(), masa = `${p.tahun || 'draf'}-${String(S.masa).padStart(2, '0')}`;
    if (a === 'xml') {
      const jadi = [], gagal = []; for (const g of kelompok(S.hasil, p)) { const c = M.periksaSemua(g.k, g.rows, p), um = c.umum.filter(q => q.lv === 'e'); if (um.length) { gagal.push(...um.map(q => h(q.m))); break; } const ok = g.rows.map((_, i) => i).filter(i => !c.hasil[i].some(q => q.lv === 'e')); if (ok.length < g.rows.length) gagal.push(`${g.rows.length - ok.length} data ${J[g.k].nama}${g.b ? ' ' + BAGIAN[g.b] : ''} masih salah dan tidak ikut.`); if (ok.length) jadi.push({ jenis:g.k, nama:namaFile(g, masa) + '.xml', teks:M.buatXml(g.k, p.tin, ok.map(i => c.akhir[i])), n:ok.length, orang:ok.map(i => g.rows[i]) }); }
      catatXml(jadi); W.innerHTML = (gagal.length ? info('e', gagal.join(' ')) : '') + (jadi.length ? daftarBerkas(jadi, gagal.length > 0) : ''); return;
    }
    W.innerHTML = info('', 'Menyiapkan Excel...');
    try {
      const unduh = (isi, n) => { const url = unduhBlob(isi, n, XLS); setTimeout(() => URL.revokeObjectURL(url), 6e4); }, jeda = () => new Promise(q => setTimeout(q, 30)); let n = 0;
      if (a === 'kita') { const c = await muatCetakan('instansi'); await jeda(); const nama = `Pegawai-pada-Instansi-Pemerintah_${p.tin || 'draf'}${p.tahun ? '_' + p.tahun : ''}.xlsx`, khusus = p.tanggal && p.tanggal !== M.akhirBulan(p.tahun, S.masa) ? p.tanggal : '', L = N.lembar(S.ip, S.masa, khusus), o = window.TulisExcel.templat(XLSX, c, L, Object.assign({ selMulai:N.selMulai(S.ip.p) }, p)); unduh(o.isi, nama); L.forEach(l => { if (o.letak[l.kode]) l.rows.forEach((r, i) => { (r._asli || r)._asal = { berkas:nama, sheet:l.sheet, baris:o.letak[l.kode].awal + i, kolom:o.letak[l.kode].kolom }; }); }); S.ubah = false; n = 1; }
      else {
        const G = {}; (a === 'djp' ? [S.masa] : BULAN.map((_, i) => i + 1)).forEach(m => { const q = Object.assign({}, S.ip.p, { masa:String(m), tanggal:m === S.masa ? p.tanggal : /^\d{4}$/.test(p.tahun) ? M.akhirBulan(p.tahun, m) : '' }); kelompok(N.turunkan(S.ip, m), q).forEach(g => { const i = g.k + (g.b || ''); G[i] = G[i] || Object.assign({}, g, { rows:[] }); G[i].rows.push(...g.rows.map(r => Object.assign({}, r, { WithholdingDate:r.WithholdingDate || q.tanggal }))); }); });
        for (const g of Object.values(G)) { const c = await muatCetakan(g.k); await jeda(); unduh(window.TulisExcel.djp(XLSX, c, g.k, g.rows, p).isi, 'Converter-DJP-' + namaFile(g, a === 'djp' ? masa : (p.tahun || 'draf') + '-setahun') + '.xlsx'); n++; }
      }
      segar(); W.innerHTML = info('ok', `<b>${n} file Excel ${a === 'kita' ? 'versi taxyapper' : 'versi DJP'} sudah diunduh.</b>${n > 1 ? ' Bila hanya satu yang muncul, izinkan browser mengunduh beberapa file.' : ''}${a === 'kita' ? '' : ' Simpan juga versi taxyapper, karena hanya file itu yang memuat rincian DTP dan non-DTP.'}`);
    } catch (x) { console.error(x); W.innerHTML = info('e', 'Excel gagal dibuat. Muat ulang halaman ini di tab baru, lalu coba lagi. Data di tab ini jangan ditutup dulu.'); }
  });
  function unduhCatatan() { const ws = XLSX.utils.aoa_to_sheet([['Catatan pemotongan PPh Pasal 21 DTP dan non-DTP, format Lampiran PER-11/PJ/2025'], [`NPWP pemotong ${S.ip.p.tin}, masa pajak terakhir ${BULAN[S.masa - 1]} ${S.ip.p.tahun}. Isi kolom A4 setelah bukti potongnya terbit.`], [], N.JUDUL_CATATAN].concat(S.hasil.akhir.map((z, i) => { const c = N.catatan(z, i); c[4] = c[4] || isiP().tanggal; return c; }))), wb = XLSX.utils.book_new(); ws['!cols'] = N.JUDUL_CATATAN.map((_, i) => ({ wch:[7, 20, 28, 20, 13][i] || 21 })); XLSX.utils.book_append_sheet(wb, ws, 'Catatan'); const url = unduhBlob(XLSX.write(wb, { bookType:'xlsx', type:'array' }), `Catatan-DTP_${S.ip.p.tin || 'draf'}_${S.ip.p.tahun}-${String(S.masa).padStart(2, '0')}.xlsx`, XLS); setTimeout(() => URL.revokeObjectURL(url), 6e4); }

  A.pasangUnduhDjp('ip-unduh-djp', 'ip-pesan-djp'); A.pasangJatuh('ip-jatuh', terima);
  window.addEventListener('beforeunload', e => { if (S.ubah && N.adaIsi(S.ip)) { e.preventDefault(); e.returnValue = ''; } });
  /* Dipakai tab Cek BPMP Setahun: data yang sudah disatukan dibuka di sini */
  function buka(ip) {
    if (N.adaIsi(S.ip) && !confirm('Data di tab XML Instansi Pemerintah akan diganti. Lanjutkan?')) return false;
    S.ip = ip; S.ubah = S.impor = true; S.semuaTemuan = false; S.tunggu = []; gambarTunggu(); keMasa(12);
    $('ip-pesan').innerHTML = info('w', '<b>BPMP yang sudah terbit jangan diimpor lagi ke Coretax agar tidak ganda.</b> Halaman ini dibuka di Desember. Klik Salin pegawai dari November, periksa penghasilannya, lalu buat BPA1 atau BPA2.'); A.keTab('instansi'); window.scrollTo(0, 0); return true;
  }
  window.TabInstansi = { terima, buka, S }; gambarPemotong(); segar();
})();
