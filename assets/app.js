/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Tampilan Generator XML PPh 21. Semua aturan ada di mesin.js. */
(function () {
  'use strict';
  const M = window.Mesin, J = M.JENIS, $ = id => document.getElementById(id);
  const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const angka = n => Number(n).toLocaleString('id-ID', { maximumFractionDigits:2 });
  const CAP = { e:'Salah', w:'Perlu dicek', i:'Catatan' };
  const PER = 50, VERSI = '2.9';

  const S = { jenis:'BPMP', p:{ tin:'', nitku:'', tahun:'', masa:'', tanggal:'' }, rows:{ A1:[], A2:[], BPMP:[], BP21:[] }, tahunan:null, masa:0, turun:null, hal:0, saring:false, cek:null, buka:-1, berkas:[], ubah:false, xmlAkhir:null, riwayat:[], impor:false, semuaTemuan:false, xmlError:null, xmlCek:null };
  const rows = () => S.rows[S.jenis];

  /* ---------- Tab ---------- */
  const TAB = ['buat', 'instansi', 'bpmp', 'perbarui', 'cek', 'panduan', 'hubungi'];
  function keTab(t) { TAB.forEach(x => { const a = x === t; $('t-' + x).setAttribute('aria-selected', a); $('t-' + x).tabIndex = a ? 0 : -1; $('p-' + x).hidden = !a; }); if (t === 'cek') bukaCek(); if (t === 'hubungi') { const q = $('formulir'); if (!q.src) q.src = q.dataset.src; } }
  TAB.forEach((x, i) => { $('t-' + x).onclick = () => keTab(x); $('t-' + x).onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const y = TAB[(i + d + TAB.length) % TAB.length]; keTab(y); $('t-' + y).focus(); } }; });

  /* ---------- Kolom isian ---------- */
  const tarifTeks = v => String(v === undefined || v === null ? '' : v).replace('.', ',');
  function kolom(f, nilai, id, otomatis) {
    const wajib = f.r ? ' <i title="Wajib diisi">*</i>' : ''; let el;
    const at = `id="${id}" data-x="${h(f.x)}" data-t="${f.t}" aria-describedby="${id}-p${f.bantu ? ` ${id}-b` : ''}"`;
    if (f.t === 'pilih' || f.t === 'bulan') {
      const e = f.t === 'bulan' ? M.BULAN.map((b, i) => [String(i + 1), b]) : f.e, ada = !nilai || e.some(q => q[0] === nilai);
      const lab = q => f.kodeSaja ? q[0] + ' ' + q[1] : (f.t === 'bulan' ? q[1] : q[1]);
      const oto = otomatis ? (e.find(q => q[0] === otomatis) || [0, otomatis])[f.kodeSaja ? 0 : 1] : '';
      el = `<select ${at}><option value="">${f.r || !oto ? 'Pilih' : 'Otomatis: ' + h(oto)}</option>${ada ? '' : `<option value="${h(nilai)}" selected>${h(nilai)} (tidak dikenal)</option>`}${e.map(q => `<option value="${h(q[0])}"${q[0] === nilai ? ' selected' : ''}>${h(lab(q))}</option>`).join('')}</select>`;
    } else if (f.t === 'tanggal') el = `<input ${at} type="${!nilai || M.isoSah(nilai) ? 'date' : 'text'}" value="${h(nilai)}">`;
    else {
      const v = f.t === 'uang' && /^\d+(\.\d+)?$/.test(nilai) ? angka(nilai) : f.t === 'tarif' ? tarifTeks(nilai === '' ? otomatis : nilai) : nilai;
      const ph = otomatis !== undefined && otomatis !== '' ? 'Otomatis: ' + (f.t === 'uang' ? angka(otomatis) : otomatis) : (f.t === 'uang' && !f.r ? '0' : '');
      el = `<input ${at} type="text" autocomplete="off" value="${h(v)}" placeholder="${h(ph)}"${/nik|nitku|uang|tahun|bulat/.test(f.t) ? ' inputmode="numeric"' : f.t === 'tarif' ? ' inputmode="decimal"' : ''}>`;
    }
    const bantu = f.bantu ? `<div class="bantu" id="${id}-b" role="tooltip">${f.bantu.map(([, t, a]) => `<b>${h(t)}</b><ul>${a.map(q => `<li>${h(q)}</li>`).join('')}</ul>`).join('')}</div>` : '';
    return `<div class="isi${f.bantu ? ' berbantu' : ''}" data-k="${h(f.x)}">${bantu}<label for="${id}">${h(f.l)}${wajib}${f.t === 'tarif' ? ' <span class="oto">otomatis</span>' : ''}</label>${el}<div id="${id}-p"><div class="psn"></div>${f.h ? `<small>${h(f.h)}</small>` : ''}</div></div>`;
  }
  const pesanHtml = (q, i, n) => `<div class="pesan ${q.lv}"><b>${h(q.m)}</b>${h(q.s)}${q.fix ? `<br><button type="button" data-betul="${i},${n}">${h(i >= 0 && q.lv === 'e' && q.f === 'CounterpartTin' && q.fix[q.f] === rows()[i][q.f] ? 'Sudah saya cocokkan, nomor ini benar' : labelFix(q.fix))}</button>` : ''}</div>`;
  /* Penjelasan seperti komentar: muncul di samping kolom saat ditunjuk atau dipilih, supaya tidak menutupi daftar pilihannya */
  function bantu(e) {
    const K = e.target.closest && e.target.closest('.berbantu'), lama = document.querySelector('.bantu.tampil'), B = K && K.querySelector('.bantu'); if (lama && lama !== B) lama.classList.remove('tampil'); if (!B) return;
    B.classList.add('tampil'); const r = K.getBoundingClientRect(), w = B.offsetWidth, kanan = r.right + 10 + w <= innerWidth, x = kanan ? r.right + 10 : r.left - 10 - w >= 0 ? r.left - 10 - w : Math.max(8, innerWidth - w - 8);
    B.style.left = x + 'px'; B.style.top = Math.max(8, Math.min(r.top, innerHeight - B.offsetHeight - 8)) + 'px';
  }
  const tutupBantu = () => { const B = document.querySelector('.bantu.tampil'); if (B) B.classList.remove('tampil'); };
  ['mouseover', 'focusin'].forEach(n => document.addEventListener(n, bantu)); document.addEventListener('scroll', () => { const B = document.querySelector('.bantu.tampil'); if (B) bantu({ target:B.parentNode }); }, true); document.addEventListener('mouseleave', tutupBantu);
  function labelFix(fix, d) {
    return 'Ubah: ' + Object.keys(fix).map(x => { const f = ((d || def()).f[x] || {}), v = fix[x]; return (f.l || M.namaKolom[x] || x) + ' = ' + (v === '' ? 'kosongkan' : f.t === 'bulan' ? M.BULAN[v - 1] : f.t === 'pilih' ? M.labelPilih(f, v) : f.t === 'tarif' ? String(v).replace('.', ',') : v); }).join(', ');
  }

  /* ---------- Data setahun: pilih masa, lalu daftar BPMP dan A1/A2 terbentuk sendiri ---------- */
  const TETAP = ['BPMP', 'A1', 'A2'], setahun = () => !!S.tahunan && S.jenis !== 'BP21', namaA = { BPMP:'BPMP', A1:'BPA1', A2:'BPA2' }, URUT = ['BPMP', 'A1', 'A2', 'BP21'];
  const orangTh = { A1:'pegawai tetap', A2:'PNS/TNI/Polri' };
  /* Definisi kolom untuk daftar yang sedang dibuka. BPMP dari data setahun dirinci per komponen penghasilan. */
  function def(r) { return S.jenis === 'BPMP' && setahun() ? M.TAHUNAN[(r && r._jenisInduk) || (S.tahunan.A1 || !S.tahunan.A2 ? 'A1' : 'A2')].bulan : J[S.jenis]; }
  function simpanMasa() { if (S.tahunan && S.masa) M.serap(S.tahunan, S.rows, S.masa, S.turun); }
  const adaTetap = () => { simpanMasa(); return S.tahunan ? Object.values(S.tahunan).some(t => t.akhir.length || Object.values(t.bulan).some(b => b.length)) : TETAP.some(k => S.rows[k].length); };
  /* Halaman kosong pun memakai data setahun, dibuka di masa bulan lalu */
  function mulaiSetahun(m, tanggal) { S.tahunan = { A1:M.tahunBaru() }; TETAP.forEach(k => { S.rows[k] = []; }); pilihMasa(m || new Date().getMonth() || 12, true, tanggal); }
  /* BP21 tidak ikut data setahun. Yang belum punya masa sendiri mengikuti masa yang dipilih saat daftar BP21 terbuka. */
  function ikutMasaBp21() {
    S.rows.BP21.forEach(r => { if (S.jenis === 'BP21') { (r._ikut || []).forEach(x => { delete r[x]; }); delete r._ikut; return; } const a = [['TaxPeriodMonth', S.p.masa], ['WithholdingDate', S.p.tanggal]].filter(([x, v]) => M.kosong(r[x]) && v); a.forEach(([x, v]) => { r[x] = v; }); if (a.length) r._ikut = (r._ikut || []).concat(a.map(z => z[0])); });
  }
  function pilihMasa(m, awal, tanggal) {
    if (!awal) { simpanMasa(); ikutMasaBp21(); }
    const t = S.turun = M.turunkan(S.tahunan, m); S.masa = m; S.p.masa = String(m); S.p.tanggal = tanggal || (/^\d{4}$/.test(S.p.tahun) ? M.akhirBulan(S.p.tahun, m) : '');
    TETAP.forEach(k => { S.rows[k] = t.hasil[k]; });
    gantiJenis(!awal && (S.jenis === 'BP21' || S.rows[S.jenis].length) ? S.jenis : TETAP.find(k => S.rows[k].length) || (m === 12 ? 'A1' : 'BPMP'));
  }
  function gambarMasa() {
    const K = $('masa-setahun'), lain = S.jenis === 'BP21'; K.hidden = !S.tahunan; if (K.hidden) return;
    const hitung = Array.from({ length:12 }, (_, i) => lain ? { BP21:S.rows.BP21.filter(r => +(r.TaxPeriodMonth || S.masa) === i + 1).length } : i + 1 === S.masa ? Object.fromEntries(TETAP.map(k => [k, S.rows[k].length])) : M.jumlahMasa(S.tahunan, i + 1));
    const isi = TETAP.filter(k => S.rows[k].length), kos = S.turun.belum, nm = M.BULAN[S.masa - 1], lalu = S.masa > 1 && Object.values(S.tahunan).some(t => t.bulan[S.masa - 1].length), kosongan = !isi.length && Object.values(S.tahunan).every(t => !t.bulan[S.masa].length);
    K.innerHTML = `<h3>Pilih masa pajak</h3><p>${lain ? 'Masa ini dipakai untuk semua BP21 yang masa pajaknya belum diisi sendiri.' : 'Setiap bulan menghasilkan BPMP. Di masa terakhirnya, pegawai mendapat BPA1, bukan BPMP.'}</p><div class="bulan">${hitung.map((n, i) => { const a = URUT.filter(k => n[k]).map(k => `${n[k]} ${namaA[k] || k}`); return `<button type="button" data-m="${i + 1}" aria-pressed="${i + 1 === S.masa}"${a.length ? '' : ' class="sepi"'}><b>${M.BULAN[i].slice(0, 3)}</b>${(a.length ? a : ['belum ada']).map(z => `<span>${z}</span>`).join('')}</button>`; }).join('')}</div>${!lain && kos.length && isi.length ? `<div class="info w"><p><b>${kos.length} pegawai ada di ${M.BULAN[S.masa - 2]}, tetapi tidak ada di ${nm}:</b> ${kos.slice(0, 5).map(r => h(r._nama || r.CounterpartTin || 'tanpa nama')).join(', ')}${kos.length > 5 ? `, dan ${kos.length - 5} lainnya` : ''}. Bila sudah berhenti, isi NIK dan Bulan Terakhirnya di tab BPA1 template, atau tambah BPA1-nya di sini.</p></div>` : ''}${!lain && kosongan && lalu ? `<div class="aksi"><button type="button" class="btn sekunder" id="salin-bulan">Salin pegawai dari ${M.BULAN[S.masa - 2]}</button></div>` : ''}`;
    if ($('salin-bulan')) $('salin-bulan').onclick = () => { const n = M.salinBulan(S.tahunan, S.masa - 1, S.masa); S.ubah = true; pilihMasa(S.masa, true, S.p.tanggal); $('ringkas').insertAdjacentHTML('afterbegin', `<div class="info ok">${n} pegawai disalin dari ${M.BULAN[S.masa - 2]}. THR dan bonus tidak ikut disalin. Periksa lagi penghasilan bulan ini.</div>`); };
  }

  /* ---------- Setelah impor: temuan dari semua bulan dan jenis, lalu pilihan hasil ---------- */
  const pMasa = m => !m || m === S.masa ? S.p : Object.assign({}, S.p, { masa:String(m), tanggal:/^\d{4}$/.test(S.p.tahun) ? M.akhirBulan(S.p.tahun, m) : '' });
  /* [{ m, k, rows, p }]; m = 0 untuk data yang tidak dibagi per bulan */
  function kelompok() {
    const a = [], isi = (m, d, K) => K.forEach(k => { if (d[k].length) a.push({ m, k, rows:d[k], p:pMasa(m) }); });
    if (S.tahunan) { simpanMasa(); for (let m = 1; m <= 12; m++) isi(m, m === S.masa ? S.rows : M.turunkan(S.tahunan, m).hasil, TETAP); isi(0, S.rows, ['BP21']); } else isi(0, S.rows, TETAP.concat('BP21')); return a;
  }
  const defUntuk = (k, r) => k === 'BPMP' && S.tahunan ? M.TAHUNAN[r._jenisInduk || 'A1'].bulan : J[k];
  function kumpulTemuan() {
    const t = []; let n = 0, umum = []; kelompok().forEach(g => { const c = M.periksaSemua(g.k, g.rows, g.p); n += g.rows.length; umum = c.umum.filter(q => q.f === 'TIN' && q.lv === 'e'); c.hasil.forEach((a, i) => a.forEach(q => { if (q.lv !== 'i') t.push({ m:g.m, k:g.k, i, r:g.rows[i], v:c.akhir[i], q }); })); });
    return { n, umum, t:t.sort((a, b) => (a.q.lv === 'e' ? 0 : 1) - (b.q.lv === 'e' ? 0 : 1)) };
  }
  function gambarHasil() {
    const K = $('hasil-impor'); K.hidden = !S.impor || !Object.values(S.rows).some(a => a.length) && !S.tahunan; if (K.hidden) { K.innerHTML = ''; return; }
    const { n, umum, t } = S.temuan = kumpulTemuan(), e = t.filter(z => z.q.lv === 'e').length, aman = t.filter(z => z.q.aman && z.q.fix).length, batas = S.semuaTemuan ? 200 : 6;
    // Temuan yang sama untuk pegawai yang sama di beberapa bulan cukup tampil sekali
    const per = new Map(); t.forEach(z => { const id = z.m && z.v.CounterpartTin ? [z.k, z.v.CounterpartTin, z.q.f, z.q.m, JSON.stringify(z.q.fix || '')].join('|') : z; if (per.has(id)) per.get(id).push(z); else per.set(id, [z]); }); const G = S.temuan.g = [...per.values()];
    K.innerHTML = `<h3>Hasil pengecekan</h3>${umum.map(q => `<div class="info e"><p><b>${h(q.m)}</b> ${h(q.s)} <button type="button" class="btn mini sekunder" id="ke-tin">Isi NPWP</button></p></div>`).join('')}${!t.length ? `<p class="beres"><span class="cap ok">${n} data diperiksa</span> ${umum.length ? 'Data pegawainya sudah benar.' : 'Tidak ada yang salah. Silakan pilih hasilnya di bawah.'}</p>` : `<div class="status">${e ? `<span class="cap e">${e} salah</span>` : ''}${t.length - e ? `<span class="cap w">${t.length - e} perlu dicek</span>` : ''}<span class="cap ok">${n} data diperiksa</span>${aman ? `<span class="kanan"><button type="button" class="btn mini" id="betul-impor">Perbaiki otomatis ${aman} hal</button></span>` : ''}</div>
      <ul class="temuan-impor">${G.slice(0, batas).map((g, i) => { const z = g[0], f = defUntuk(z.k, z.r).f[z.q.f], as = z.r._asal; return `<li class="${z.q.lv}"><div><b>${h(z.r._nama || z.v.CounterpartTin || 'Data ' + (z.i + 1))}</b> <small>${J[z.k].nama}${z.m ? ' ' + M.BULAN[z.m - 1] + (g.length > 1 ? ` dan ${g.length - 1} bulan lain (${g.slice(1).map(q => M.BULAN[q.m - 1].slice(0, 3)).join(', ')})` : '') : ''}${as ? `, ${S.banyakFile ? h(as.berkas) : 'Excel'} ${as.kolom && as.kolom[z.q.f] ? 'sel ' + as.kolom[z.q.f] : 'baris '}${as.baris}` : ''}</small><p>${f ? `<b>${h(f.l)}:</b> ` : ''}${h(z.q.m)} ${h(z.q.s)}</p></div><div class="aksi">${z.q.fix ? `<button type="button" class="btn mini" data-pakai="${i}">${h(labelFix(z.q.fix, defUntuk(z.k, z.r)))}</button>` : ''}<button type="button" class="btn mini sekunder" data-ke="${i}">Perbaiki</button></div></li>`; }).join('')}</ul>${G.length > batas ? S.semuaTemuan ? `<p>Baru ${batas} dari ${G.length} yang tampil. Sisanya muncul setelah yang ini diperbaiki.</p>` : `<button type="button" class="btn mini sekunder" id="semua-temuan">Tampilkan semua (${G.length})</button>` : ''}`}`;
  }
  /* Buka bulan dan jenis tempat temuan itu berada */
  function keTemuan(z) { if (z.m && z.m !== S.masa) pilihMasa(z.m); if (S.jenis !== z.k) gantiJenis(z.k); S.saring = false; }
  $('hasil-impor').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const T = S.temuan.g;
    const senyap = f => { const m0 = S.masa, j0 = S.jenis; S.diam = true; try { f(); } finally { S.diam = false; } if (S.tahunan && S.masa !== m0) pilihMasa(m0); gantiJenis(j0); };
    if (b.id === 'ke-tin') { $('pm-tin').focus(); $('pm-tin').scrollIntoView({ block:'center' }); }
    else if (b.id === 'semua-temuan') { S.semuaTemuan = true; gambarHasil(); }
    else if (b.dataset.ke) { const z = T[b.dataset.ke][0]; keTemuan(z); bukaForm(z.i, z.q.f); }
    else if (b.dataset.pakai) senyap(() => T[b.dataset.pakai].forEach(z => { keTemuan(z); terapkan(z.i, z.q.fix); }));
    else if (b.id === 'betul-impor') {
      senyap(() => { for (let k = 0; k < 3; k++) { const a = kumpulTemuan().t.filter(z => z.q.aman && z.q.fix); if (!a.length) break; const per = {}; a.forEach(z => { (per[z.m + z.k] = per[z.m + z.k] || []).push(z); }); Object.values(per).forEach(g => { keTemuan(g[0]); g.forEach(z => terapkan(z.i, z.q.fix)); }); } });
    }
  });
  function gambarKeluaran() {
    const K = $('keluaran'), ada = Object.keys(J).filter(k => S.rows[k].length); K.hidden = !ada.length && !adaTetap(); if (K.hidden) { K.innerHTML = ''; return; }
    const nm = S.tahunan ? M.BULAN[S.masa - 1] : '', isi = ada.map(k => `${S.rows[k].length} ${J[k].nama}${k === 'BP21' && nm && S.rows.BP21.some(r => r.TaxPeriodMonth && +r.TaxPeriodMonth !== S.masa) ? ' dari semua masa' : ''}`).join(', ');
    K.innerHTML = `<h3>Pilih hasilnya</h3><div class="hasil3">
      <section><h4>XML untuk Coretax</h4><p>${ada.length ? `${S.tahunan ? `Masa ${nm}: ` : ''}${isi}. ${ada.length > 1 ? `Jadi ${ada.length} file XML.` : 'Jadi 1 file XML.'}` : `Belum ada data di masa ${nm}.`}</p>${ada.some(k => S.rows[k].length > 100) ? '<label>Pecah per file <select id="pecah"><option value="0">tidak dipecah</option><option>100</option><option>250</option><option>500</option></select></label>' : ''}<button type="button" class="btn" data-hasil="xml"${ada.length ? '' : ' disabled'}>Unduh XML${nm ? ' masa ' + nm : ''}</button></section>
      <section><h4>Excel versi taxyapper</h4><p>${S.tahunan ? 'Semua bulan ikut tersimpan. ' : 'BPMP masuk ke tab bulannya, A1/A2 ke tab BPA. '}Bisa diimpor lagi di sini bulan depan.</p><button type="button" class="btn sekunder" data-hasil="kita">Simpan Excel taxyapper</button></section>
      <section><h4>Excel versi DJP</h4><p>Satu file per jenis bukti potong. Nama, rincian bruto BPMP, dan angka PPh tidak ikut karena tidak ada kolomnya.</p><div class="unduhan"><button type="button" class="btn sekunder" data-hasil="djp"${ada.length ? '' : ' disabled'}>${nm ? `Masa ${nm}` : 'Simpan Excel DJP'}</button>${nm ? '<button type="button" class="btn sekunder" data-hasil="djp-semua">Semua bulan</button>' : ''}</div></section>
    </div><div id="berkas-masa" aria-live="polite"></div>`;
  }
  $('keluaran').addEventListener('click', async e => {
    const b = e.target.closest('[data-hasil]'); if (!b) return; const a = b.dataset.hasil, ada = Object.keys(J).filter(k => S.rows[k].length), W = 'berkas-masa', tetap = !!S.tahunan || TETAP.some(k => S.rows[k].length);
    if (a === 'xml') {
      const jadi = []; let gagal = ''; ada.forEach(k => { const c = M.periksaSemua(k, S.rows[k], S.p), um = c.umum.filter(q => q.lv === 'e'); if (um.length) { gagal = um.map(q => h(q.m)).join(' '); return; } const x = susunXml(k, c, +(($('pecah') || {}).value || 0)); if (!x.length) gagal += ` Belum ada data ${J[k].nama} yang siap.`; if (c.barisSalah) gagal += ` ${c.barisSalah} data ${J[k].nama} masih salah dan tidak ikut.`; jadi.push(...x); });
      catatXml(jadi); $(W).innerHTML = (gagal ? `<div class="info e">${gagal}</div>` : '') + (jadi.length ? daftarBerkas(jadi, !!gagal) : ''); return;
    }
    // BPMP saja tidak menunjukkan pegawainya swasta atau PNS, jadi ditanyakan lewat dialog Simpan ke Excel
    if (a === 'kita' && !S.tahunan && S.rows.BPMP.length && !S.rows.A1.length && !S.rows.A2.length) { gantiJenis('BPMP'); $('simpan-excel').click(); return; }
    const kerja = []; if (a === 'kita') { if (S.tahunan) kerja.push([false, false, {}]); else { if (S.rows.A1.length) kerja.push([false, false, { k:'A1' }]); if (S.rows.A2.length) kerja.push([false, true, { k:'A2' }]); } if (S.rows.BP21.length) kerja.push([false, false, { k:'BP21' }]); if (S.tahunan) kerja[0][2].k = 'BPMP'; }
    else if (a === 'djp-semua') [...new Set(kelompok().map(g => g.k))].forEach(k => kerja.push([true, false, { k, semua:true }])); else ada.forEach(k => kerja.push([true, false, { k }]));
    let n = 0; for (const [d, q, o] of kerja) { const x = await simpanExcel(d, q, Object.assign(o, { wadah:W })); if (!x) return; n += x; }
    $(W).innerHTML = `<div class="info ok"><p><b>${n} file Excel ${a === 'kita' ? 'versi taxyapper' : 'versi DJP'} sudah diunduh.</b>${n > 1 ? ' Bila hanya satu yang muncul, izinkan browser mengunduh beberapa file.' : ''}</p>${a === 'kita' || !tetap ? '' : '<p>Simpan juga versi taxyapper bila rincian bruto dan nama pegawai masih diperlukan.</p>'}</div>`;
  });
  /* PPh yang dipotong: BPMP dan BP21 dari tarifnya, A1/A2 dari PPh setahun dikurangi PPh bulan-bulan sebelumnya */
  function pphBaris(r, v) {
    if (J[S.jenis].f.Rate) return M.pphBulan(v, r._pph);
    const q = M.pphSetahun(S.jenis, v, r._lalu); return q && q.kurang;
  }
  $('masa-setahun').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { pilihMasa(+b.dataset.m); const q = document.querySelector(`[data-m="${S.masa}"]`); if (q) q.focus(); } });

  /* ---------- Data pemotong ---------- */
  const FP = [
    { x:'tin', l:'NPWP Pemotong', t:'nik', r:1, h:'16 digit, sama dengan NPWP login Coretax.' },
    { x:'nitku', l:'ID TKU Pemotong', t:'nitku', h:'Kosongkan bila kantor pusat.' },
    { x:'tahun', l:'Tahun Pajak', t:'tahun', r:1 },
    { x:'masa', l:'Masa Pajak', t:'bulan', r:1, hanya:['BPMP', 'BP21'] },
    { x:'tanggal', l:'Tanggal Pemotongan', t:'tanggal', r:1 }
  ];
  function gambarPemotong() {
    $('form-pemotong').innerHTML = FP.filter(f => f.x === 'masa' && S.tahunan ? false : !f.hanya || f.hanya.includes(S.jenis)).map(f => kolom(f, S.p[f.x], 'pm-' + f.x, f.x === 'nitku' && /^\d{16}$/.test(S.p.tin) ? S.p.tin + '000000' : undefined)).join('');
  }
  $('form-pemotong').addEventListener('change', e => {
    const x = e.target.dataset.x; if (!x) return; const f = FP.find(q => q.x === x);
    S.p[x] = M.normal(f, e.target.value); if (x === 'tin') delete S.p.hilangTin; S.ubah = true; if (f.t !== 'tanggal' && f.t !== 'bulan') e.target.value = S.p[x];
    if (x === 'tahun' && S.tahunan && S.masa && /^\d{4}$/.test(S.p.tahun)) { S.p.tanggal = M.akhirBulan(S.p.tahun, S.masa); if ($('pm-tanggal')) $('pm-tanggal').value = S.p.tanggal; }
    if (x === 'tin') { const n = $('pm-nitku'); if (n) n.placeholder = /^\d{16}$/.test(S.p.tin) ? 'Otomatis: ' + S.p.tin + '000000' : ''; }
    segar();
  });

  /* ---------- Daftar ---------- */
  function gambarJenis() {
    $('jenis').innerHTML = URUT.filter(k => k !== 'A2' || S.jenis === 'A2' || S.rows.A2.length).map(k => `<button type="button" data-j="${k}" aria-pressed="${k === S.jenis}"><b>${h(J[k].judul)}</b><span>${h(J[k].ket)}</span>${S.rows[k].length ? `<em title="Jumlah data">${S.rows[k].length}</em>` : ''}</button>`).join('');
  }
  $('jenis').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { if (b.dataset.j === 'A1' && setahun() && S.masa !== 12 && !adaTetap()) pilihMasa(12); gantiJenis(b.dataset.j); document.querySelector(`[data-j="${S.jenis}"]`).focus(); } };
  function gantiJenis(k) { S.jenis = k; S.hal = 0; S.saring = false; gambarPemotong(); segar(); }

  const orang = () => S.jenis === 'BP21' ? 'penerima' : 'pegawai';
  const bruto = v => J[S.jenis].fields.filter(f => f.g === 'Penghasilan' && f.t === 'uang').reduce((t, f) => t + (+v[f.x] || 0), 0);
  const berat = a => a.some(q => q.lv === 'e') ? 'e' : a.some(q => q.lv === 'w') ? 'w' : 'ok';
  const masaTeks = v => { const b = n => (M.BULAN[n - 1] || '?').slice(0, 3); return 'TaxPeriodMonthStart' in v ? (v.TaxPeriodMonthStart ? b(v.TaxPeriodMonthStart) + ' - ' + b(v.TaxPeriodMonthEnd) : '-') : (v.TaxPeriodMonth ? b(v.TaxPeriodMonth) : '-'); };

  function segar() {
    if (S.diam) { S.cek = M.periksaSemua(S.jenis, rows(), S.p); return; }
    S.cek = M.periksaSemua(S.jenis, rows(), S.p); S.berkas.forEach(b => URL.revokeObjectURL(b.url)); S.berkas = [];
    gambarJenis(); gambarHasil(); gambarMasa(); gambarKeluaran(); gambarDaftar(); gambarPesanPemotong();
  }
  function gambarPesanPemotong() {
    const kotak = $('form-pemotong').querySelector('[data-k=tin]'); if (!kotak) return;
    const q = S.cek.umum.find(z => z.f === 'TIN' && S.p.tin); kotak.className = 'isi' + (q ? ' e' : ''); kotak.querySelector('.psn').innerHTML = q ? pesanHtml(q, -1, 0) : '';
  }
  function gambarDaftar() {
    const c = S.cek, R = rows(), n = R.length; $('judul-daftar').textContent = S.jenis === 'BP21' ? 'Data penerima penghasilan' : 'Data pegawai';
    $('tambah').textContent = 'Tambah ' + orang(); $('kosongkan').hidden = setahun() ? !adaTetap() : !n;
    if (!n) { $('ringkas').innerHTML = ''; $('daftar').innerHTML = `<div class="kosong"><p>Belum ada ${h(J[S.jenis].nama)}${setahun() ? ' di masa ' + M.BULAN[S.masa - 1] : ''}.${setahun() && S.jenis === 'A1' && S.masa < 12 ? ' BPA1 dibuat di masa pajak terakhir pegawai, biasanya Desember.' : ''} Tambah satu per satu, atau impor file Excel di atas.</p></div>`; return; }
    const aman = c.hasil.reduce((t, a) => t + a.filter(q => q.aman && q.fix).length, 0);
    $('ringkas').innerHTML = `<div class="status"><span class="cap ok">${n - c.barisSalah} dari ${n} siap</span>${c.barisSalah ? `<span class="cap e">${c.barisSalah} ${orang()} ada yang salah</span>` : ''}${c.cek ? `<span class="cap w">${c.cek} perlu dicek</span>` : ''}${c.salah + c.cek ? `<label class="saring"><input type="checkbox" id="saring"${S.saring ? ' checked' : ''}> Tampilkan yang bermasalah saja</label>` : ''}${aman ? `<span class="kanan"><button type="button" class="btn mini sekunder" id="betul-semua">Perbaiki otomatis ${aman} hal</button></span>` : ''}</div>`;
    gambarSekaligus();
    if ($('saring')) $('saring').onchange = e => { S.saring = e.target.checked; S.hal = 0; gambarDaftar(); };
    if ($('betul-semua')) $('betul-semua').onclick = betulSemua;
    let ix = R.map((_, i) => i); if (S.saring) ix = ix.filter(i => c.hasil[i].some(q => q.lv !== 'i'));
    const hal = Math.max(1, Math.ceil(ix.length / PER)); S.hal = Math.min(S.hal, hal - 1);
    $('daftar').innerHTML = !ix.length ? '<div class="info ok">Tidak ada lagi yang bermasalah.</div>' : `<table class="tbl data"><thead><tr><th>No</th><th>${S.jenis === 'BP21' ? 'Penerima' : 'Pegawai'}</th><th>Masa</th><th class="angka">Bruto</th><th class="angka">${/^A/.test(S.jenis) ? 'PPh masa terakhir' : 'PPh dipotong'}</th><th>Status</th><th>Temuan</th><th>Aksi</th></tr></thead><tbody>${ix.slice(S.hal * PER, S.hal * PER + PER).map(i => {
      const r = R[i], v = c.akhir[i], a = c.hasil[i].filter(q => q.lv !== 'i').sort((x, y) => x.lv < y.lv ? -1 : x.lv > y.lv ? 1 : 0), b = berat(a), as = r._asal, pph = pphBaris(r, v);
      return `<tr data-i="${i}"><td>${i + 1}</td><td><button type="button" class="buka">${h(r._nama || v.CounterpartTin || 'Belum diisi')}</button>${r._nama ? `<div class="kode">${h(v.CounterpartTin)}</div>` : ''}</td><td>${h(masaTeks(v))}</td><td class="angka">${angka(bruto(v))}</td><td class="angka pph">${pph === null ? '-' : angka(pph)}</td><td><span class="cap ${b}">${b === 'ok' ? 'Siap' : CAP[b]}</span></td><td class="ket">${a.length ? h(a[0].m) + (a.length > 1 ? ` <b>+${a.length - 1} lagi</b>` : '') : ''}${as && a.length ? `<br>Excel${as.sheet && setahun() ? ' tab ' + h(as.sheet) : ''} baris ${as.baris}` : ''}</td><td class="aksi-baris"><button type="button" class="btn mini sekunder" data-edit aria-label="Edit ${h(r._nama || v.CounterpartTin || 'data ' + (i + 1))}">Edit</button> <button type="button" class="btn mini hapus" data-hapus aria-label="Hapus ${h(r._nama || v.CounterpartTin || 'data ' + (i + 1))}">Hapus</button></td></tr>`;
    }).join('')}</tbody></table>${hal > 1 ? `<div class="halaman"><button type="button" class="btn mini sekunder" id="hal-kiri"${S.hal ? '' : ' disabled'}>Sebelumnya</button> Halaman ${S.hal + 1} dari ${hal} <button type="button" class="btn mini sekunder" id="hal-kanan"${S.hal < hal - 1 ? '' : ' disabled'}>Berikutnya</button></div>` : ''}`;
    if ($('hal-kiri')) { $('hal-kiri').onclick = () => { S.hal--; gambarDaftar(); }; $('hal-kanan').onclick = () => { S.hal++; gambarDaftar(); }; }
  }
  $('daftar').onclick = e => {
    const t = e.target.closest('tr[data-i]'), b = e.target.closest('[data-hapus]'); if (!t) return; if (!b) return bukaForm(+t.dataset.i);
    if (!b.dataset.yakin) { b.dataset.yakin = 1; b.textContent = 'Yakin?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.yakin; b.textContent = 'Hapus'; } }, 4000); return; }
    const [r] = rows().splice(+t.dataset.i, 1); lewati(r, true); S.ubah = true; segar(); $('ringkas').insertAdjacentHTML('afterbegin', `<div class="info">${h(r._nama || r.CounterpartTin || 'Data')} dihapus${setahun() ? ` dari masa ${M.BULAN[S.masa - 1]}${S.jenis === 'BPMP' ? '' : '. Penghasilan bulanannya tidak ikut dihapus'}` : ''}. <button type="button" class="btn mini sekunder" id="urungkan">Batalkan</button></div>`);
    const j = S.jenis, i = +t.dataset.i; $('urungkan').onclick = () => { S.rows[j].splice(i, 0, r); lewati(r, false); segar(); };
  };
  /* A1/A2 adalah hasil penjumlahan, jadi menghapusnya berarti melewati pegawai itu di masa ini saja */
  function lewati(r, ya) { if (!setahun() || S.jenis === 'BPMP' || !r || !r._jenisInduk) return; const t = S.tahunan[r._jenisInduk], k = ((r._turun || {}).CounterpartTin || r.CounterpartTin) + '|' + S.masa; if (ya) t.lewati[k] = 1; else delete t.lewati[k]; }
  $('tambah').onclick = () => { S.rows[S.jenis].push(setahun() && S.jenis !== 'BPMP' ? { TaxPeriodMonthEnd:String(S.masa) } : {}); S.ubah = true; S.saring = false; segar(); S.hal = Math.floor((rows().length - 1) / PER); bukaForm(rows().length - 1); };
  $('kosongkan').onclick = e => { const b = e.currentTarget; if (b.dataset.yakin) { delete b.dataset.yakin; b.textContent = 'Kosongkan'; if (setahun()) mulaiSetahun(S.masa); else { S.rows[S.jenis] = []; if (!S.tahunan && !adaTetap()) { const j = S.jenis; mulaiSetahun(+S.p.masa, S.p.tanggal); if (j === 'BP21') gantiJenis(j); } else segar(); } } else { b.dataset.yakin = 1; b.textContent = setahun() ? 'Yakin hapus data setahun?' : `Yakin hapus ${rows().length} data?`; setTimeout(() => { delete b.dataset.yakin; b.textContent = 'Kosongkan'; }, 4000); } };

  /* PTKP dan jabatan tidak ada di export SPT Masa, jadi bisa diisi ke banyak data sekaligus */
  function gambarSekaligus() {
    const f = def().f, X = [f.StatusTaxExemption || f.TaxExemptOpt, f.Position || f.CounterpartPosition].filter(q => q && q.r).map(q => [q, rows().filter(r => M.kosong(r[q.x])).length]).filter(q => q[1] > 1); if (!X.length) return;
    $('ringkas').insertAdjacentHTML('beforeend', `<div class="sekaligus"><b>Isi sekaligus yang masih kosong</b>${X.map(([q, n]) => `<div><label for="sk-${q.x}">${h(q.l)} (${n} kosong)</label>${q.e ? `<select id="sk-${q.x}"><option value="">Pilih</option>${q.e.map(z => `<option>${h(z[0])}</option>`).join('')}</select>` : `<input id="sk-${q.x}" type="text" maxlength="50" autocomplete="off">`}<button type="button" class="btn mini sekunder" data-sk="${q.x}">Terapkan</button></div>`).join('')}<p id="sk-pesan" role="status"></p></div>`);
    $('ringkas').querySelectorAll('[data-sk]').forEach(b => { b.onclick = () => {
      const q = f[b.dataset.sk], v = M.normal(q, $('sk-' + q.x).value); if (!v) return $('sk-' + q.x).focus(); let n = 0, lewat = 0;
      rows().forEach(r => { if (!M.kosong(r[q.x])) return; const g = q.e && r._spt && r._spt.tarif !== '' && r._spt.bruto === r.Gross && r.TaxCertificate !== 'ETC' ? M.golCocok(+r.Gross, +r._spt.tarif) : []; if (g.length && !g.includes(M.golTer(v))) { lewat++; return; } r[q.x] = v; M.lepasTarif(S.jenis, r, q.x); n++; });
      S.ubah = true; segar(); const t = `${h(q.l)} ${h(v)} diisikan ke ${n} data.${lewat ? ` ${lewat} data dilewati karena tarif di SPT Masa menunjukkan PTKP lain.` : ''}`; if ($('sk-pesan')) $('sk-pesan').innerHTML = t; else $('ringkas').insertAdjacentHTML('beforeend', `<div class="info ok">${t}</div>`);
    }; });
  }

  function terapkan(i, fix) { if (i < 0) { S.p.tin = fix.TIN; gambarPemotong(); } else { const r = rows()[i]; Object.assign(r, fix); Object.keys(fix).forEach(x => ikutBruto(r, x)); if (r._hilang) Object.keys(fix).forEach(x => delete r._hilang[x]); } S.ubah = true; }
  function betulSemua() { for (let k = 0; k < 3; k++) { let n = 0; S.cek.hasil.forEach((a, i) => a.forEach(q => { if (q.aman && q.fix) { terapkan(i, q.fix); n++; } })); S.cek = M.periksaSemua(S.jenis, rows(), S.p); if (!n) break; } segar(); }
  $('form-pemotong').addEventListener('click', e => { if (e.target.dataset.betul) { terapkan(-1, S.cek.umum.find(q => q.f === 'TIN').fix); segar(); } });

  /* ---------- Form satu pegawai ---------- */
  /* Bruto BPMP data setahun mengikuti rinciannya; PPh ketikan sendiri tidak berlaku lagi setelah angkanya berubah */
  function ikutBruto(r, x) {
    if (S.jenis !== 'BPMP' || !setahun()) return; const k = def(r) === M.TAHUNAN.A2.bulan ? 'A2' : 'A1';
    if (M.TAHUNAN[k].komponen.includes(x)) { r.Gross = M.jumlahkan(k, r); x = 'Gross'; M.lepasTarif('BPMP', r, x); }
    if (['Gross', 'StatusTaxExemption', 'Rate', 'TaxCertificate'].includes(x)) r._pph = '';
  }
  const dlg = $('dialog');
  function bukaForm(i, fokus) {
    S.buka = i; const r = rows()[i], j = def(r), v0 = M.lengkapi(S.jenis, Object.assign({}, r), S.p); let g = '', s = '';
    (j.kolom || j.fields).forEach(f => { if (f.g !== g) { s += (g ? '</div>' : '') + `<h3>${h(f.g)}</h3><div class="form">`; g = f.g; } const kosong = M.kosong(r[f.x]); s += kolom(f, kosong ? '' : String(r[f.x]), 'k-' + f.x, f.auto && kosong ? v0[f.x] : undefined); });
    $('dlg-isi').innerHTML = s + '</div><div id="dlg-pph" aria-live="polite"></div>'; if ($('k-Gross') && j.kolom) $('k-Gross').readOnly = true; judulForm(); pesanForm(); $('dlg-prev').disabled = i === 0; $('dlg-next').disabled = i >= rows().length - 1; $('dlg-hapus').textContent = 'Hapus ' + orang();
    if (!dlg.open) dlg.showModal(); $('dlg-isi').scrollTop = 0;
    const el = $('k-' + (fokus || 'x')) || $('k-_nama'); if (el) { el.focus(); if (fokus) el.scrollIntoView({ block:'center' }); }
  }
  function judulForm() { const r = rows()[S.buka]; $('dlg-judul').textContent = `${S.jenis === 'BP21' ? 'Penerima' : 'Pegawai'} ${S.buka + 1}${r._nama ? ': ' + r._nama : ''}`; }
  function pesanForm() {
    const a = S.cek.hasil[S.buka] || [], r = rows()[S.buka], v = S.cek.akhir[S.buka], D = def(r), baru = !D.fields.some(f => f.t !== 'nama' && !M.kosong(r[f.x]));
    $('dlg-isi').querySelectorAll('.isi').forEach(el => {
      const x = el.dataset.k, f = D.f[x], q = baru ? [] : a.map((z, n) => [z, n]).filter(z => z[0].f === x), b = q.some(z => z[0].lv === 'e') ? ' e' : q.some(z => z[0].lv === 'w') ? ' w' : '';
      el.className = 'isi' + (f.bantu ? ' berbantu' : '') + b; el.querySelector('.psn').innerHTML = q.map(z => pesanHtml(z[0], S.buka, z[1])).join('');
      const k = $('k-' + x); if (f.t === 'tarif') { gambarTarif(x, v); return; } if (f.auto && M.kosong(r[x])) { const o = x === '_pph' ? String(M.pphBulan(v) === null ? '' : M.pphBulan(v)) : v[x]; if (k.tagName === 'SELECT') { const e = (f.t === 'bulan' ? M.BULAN.map((n, i) => [String(i + 1), n]) : f.e).find(z => z[0] === o); k.options[0].textContent = o ? 'Otomatis: ' + (e ? e[f.kodeSaja ? 0 : 1] : o) : 'Pilih'; } else if (k.type === 'text') k.placeholder = o !== '' ? 'Otomatis: ' + (f.t === 'uang' ? angka(o) : o) : ''; }
    });
    gambarPph(r, v);
  }
  function gambarPph(r, v) {
    const k = $('dlg-pph'); if (!k) return; const rp = n => 'Rp' + angka(n), bar = a => `<table class="tbl hitung"><tbody>${a.map(([l, n]) => `<tr><td>${l}</td><td class="angka">${rp(n)}</td></tr>`).join('')}</tbody></table>`;
    if ($('k-Gross') && $('k-Gross').readOnly) $('k-Gross').value = M.kosong(r.Gross) ? '' : angka(r.Gross);
    if (J[S.jenis].f.Rate) { const n = M.pphBulan(v, r._pph); k.innerHTML = n === null ? '' : `<p><b>PPh dipotong: ${rp(n)}</b></p>`; return; }
    const q = v && M.pphSetahun(S.jenis, v, r._lalu); if (!q) { k.innerHTML = v && v.GrossUpOpt === 'Yes' ? '<p>PPh tidak dihitung di sini karena digross-up. Coretax yang menghitungnya.</p>' : ''; return; }
    k.innerHTML = '<h3>Perkiraan PPh</h3>' + bar([['Penghasilan bruto', q.bruto], ['Biaya jabatan / pensiun', q.biaya], ['Penghasilan neto', q.neto], ['PTKP', q.ptkp], ['PKP', q.pkp], ['PPh terutang', q.setahun]].concat(q.lalu === null ? [] : [['PPh sudah dipotong lewat BPMP', q.lalu], [q.kurang < 0 ? 'Lebih dipotong, dikembalikan ke pegawai' : 'PPh masa terakhir', Math.abs(q.kurang)]])) + `<p><small>Untuk mencocokkan saja, tidak ikut ke XML. Angka resminya dihitung Coretax${v.PrevWhTaxSlip ? ', termasuk bukti potong dari pemberi kerja sebelumnya yang belum diperhitungkan di sini' : ''}.</small></p>`;
  }
  function gambarTarif(x, v) {
    const k = $('k-' + x), o = M.kosong(rows()[S.buka][x]); if (!k) return;
    if (o && k !== document.activeElement) k.value = tarifTeks(v[x]);
    k.closest('.isi').querySelector('.oto').hidden = !o || v[x] === '';
  }
  /* Tarif ikut berubah sejak angka diketik, tanpa menunggu tombol apa pun */
  $('dlg-isi').addEventListener('input', e => {
    const x = e.target.dataset.x, r = rows()[S.buka]; if (!x || !r) return; const v = M.normal(def(r).f[x], e.target.value);
    if (v === (r[x] || '')) return; const c = Object.assign({}, r, { [x]:v }), g0 = r.Gross; ikutBruto(c, x); if (!M.lepasTarif(S.jenis, c, x) && c.Gross === g0) return;
    Object.assign(r, c); S.ubah = true; const a = M.lengkapi(S.jenis, r, S.p); ['Rate', 'Deemed'].forEach(q => { if (q in a && q !== x) gambarTarif(q, a); }); gambarPph(r, a); if ($('k-_pph') && x !== '_pph') { const n = M.pphBulan(a); $('k-_pph').value = ''; $('k-_pph').placeholder = n === null ? '' : 'Otomatis: ' + angka(n); }
  });
  $('dlg-isi').addEventListener('change', e => {
    const x = e.target.dataset.x; if (!x) return; const r = rows()[S.buka], f = def(r).f[x], lama = r[x] || ''; if (f.hitung) return;
    r[x] = M.normal(f, e.target.value); if (r[x] !== lama) { M.lepasTarif(S.jenis, r, x); ikutBruto(r, x); }
    if (f.t === 'tarif' && r[x] !== '' && M.lengkapi(S.jenis, Object.assign({}, r, { [x]:'' }), S.p)[x] === r[x]) r[x] = ''; if (r._hilang) delete r._hilang[x]; S.ubah = true;
    if (e.target.tagName === 'INPUT' && f.t !== 'tanggal') e.target.value = f.t === 'uang' && /^\d+(\.\d+)?$/.test(r[x]) ? angka(r[x]) : f.t === 'tarif' ? tarifTeks(r[x]) : r[x];
    if (f.t === 'tarif') e.target.blur();
    S.cek = M.periksaSemua(S.jenis, rows(), S.p); pesanForm(); judulForm();
  });
  $('dlg-isi').addEventListener('click', e => { const d = e.target.dataset.betul; if (!d) return; const [i, n] = d.split(',').map(Number), q = S.cek.hasil[i][n]; terapkan(i, q.fix); S.cek = M.periksaSemua(S.jenis, rows(), S.p); const y = $('dlg-isi').scrollTop; bukaForm(i, q.f); $('dlg-isi').scrollTop = y; });
  const tutup = () => dlg.close();
  dlg.addEventListener('close', () => { const r = rows()[S.buka]; if (r && !def(r).fields.some(f => !M.kosong(r[f.x]))) rows().splice(S.buka, 1); S.buka = -1; segar(); });
  $('dlg-ok').onclick = $('dlg-tutup').onclick = tutup; $('dlg-form').onsubmit = e => { e.preventDefault(); };
  $('dlg-prev').onclick = () => bukaForm(S.buka - 1); $('dlg-next').onclick = () => bukaForm(S.buka + 1);
  $('dlg-hapus').onclick = () => { lewati(rows().splice(S.buka, 1)[0], true); S.buka = -1; S.ubah = true; tutup(); };

  /* ---------- Unduh ---------- */
  function unduhBlob(isi, nama, tipe) { const url = URL.createObjectURL(new Blob([isi], { type:tipe })), a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); return url; }
  /* Hasil dibaca ulang oleh pemeriksa XML sebelum diserahkan */
  function susunXml(k, c, per) {
    const ok = c.akhir.map((v, i) => i).filter(i => !c.hasil[i].some(q => q.lv === 'e')), bagian = []; if (!ok.length) return []; per = per || ok.length;
    for (let i = 0; i < ok.length; i += per) bagian.push(ok.slice(i, i + per));
    const v0 = c.akhir[ok[0]], bl = v0.TaxPeriodMonth || (S.tahunan && k !== 'BP21' ? S.masa : ''), dasar = `${J[k].nama}_${S.p.tin}_${v0.TaxPeriodYear}${bl ? '-' + String(bl).padStart(2, '0') : ''}`;
    return bagian.map((b, n) => ({ jenis:k, nama:dasar + (bagian.length > 1 ? `_bagian${n + 1}` : '') + '.xml', teks:M.buatXml(k, S.p.tin, b.map(i => c.akhir[i])), n:b.length, orang:b.map(i => S.rows[k][i]) }));
  }
  function catatXml(jadi) {
    if (!jadi.length || jadi.some(b => M.bacaXml(b.teks).masalah.some(q => q.lv === 'e'))) return false;
    S.berkas.forEach(b => URL.revokeObjectURL(b.url)); S.berkas = jadi; jadi.forEach(b => { b.url = URL.createObjectURL(new Blob([b.teks], { type:'application/xml' })); });
    S.riwayat = jadi.concat(S.riwayat).slice(0, 40); S.xmlAkhir = jadi[0]; S.xmlError = null; return true;
  }
  /* Mengunduh XML yang baru dibuat dan mengembalikan pesannya. tahan = masih ada data salah: file tidak lengkap, jadi diunduh hanya bila tombolnya diklik. */
  function daftarBerkas(jadi, tahan) {
    if (!jadi[0].url) return '<div class="info e">XML gagal lolos pemeriksaan akhir dan tidak diunduh. Buka tab Cek XML dan Error atau laporkan masalah ini.</div>';
    const n = jadi.length;
    if (!tahan) jadi.forEach((b, i) => setTimeout(() => { const a = document.createElement('a'); a.href = b.url; a.download = b.nama; document.body.appendChild(a); a.click(); a.remove(); }, i * 300)); // jeda agar browser tidak membuang unduhan berikutnya
    return `<div class="info ${tahan ? 'w' : 'ok'}"><p><b>${tahan ? 'XML belum diunduh karena belum lengkap.</b> Perbaiki dulu data yang salah, atau klik Unduh untuk mengambil data yang sudah benar saja.' : `${n > 1 ? n + ' file XML' : 'XML'} sudah diunduh.</b> Lihat di folder Unduhan (Downloads).${n > 1 ? ' Bila hanya satu yang muncul, izinkan browser mengunduh beberapa file, atau klik Unduh lagi.' : ''} Bila Coretax menampilkan error, buka tab Cek XML dan Error.`}</p></div><ul class="berkas">${jadi.map(b => `<li><a class="btn mini${tahan ? '' : ' sekunder'}" href="${b.url}" download="${h(b.nama)}">${tahan ? 'Unduh' : 'Unduh lagi'}</a> <b>${h(b.nama)}</b>, ${b.n} data, impor di menu ${h(J[b.jenis].menu)}</li>`).join('')}</ul>`;
  }
  /* ---------- Excel ---------- */
  const bacaBerkas = (f, cara) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r[cara](f); });
  async function bacaBuku(f) {
    const wb = XLSX.read(await bacaBerkas(f, 'readAsArrayBuffer'), { type:'array' }), d = M.bacaExcel(XLSX, wb); d.catatanVersi = window.TabPerbarui ? window.TabPerbarui.catatan(wb, f) : '';
    Object.values(d.hasil).concat(Object.values(d.tahunan || {}).flatMap(t => [t.akhir].concat(Object.values(t.bulan)))).forEach(a => a.forEach(r => { r._asal.berkas = f.name; })); return d;
  }
  /* PTKP dan jabatan dari data yang sedang terbuka, dicocokkan lewat NIK */
  function lengkapiDariLama(baru) {
    const kenal = {}; let n = 0; Object.values(S.tahunan || {}).flatMap(t => [t.akhir].concat(Object.values(t.bulan))).concat(Object.values(S.rows)).forEach(a => a.forEach(r => { if (!r.CounterpartTin) return; const q = kenal[r.CounterpartTin] = kenal[r.CounterpartTin] || {}; q.ptkp = r.StatusTaxExemption || r.TaxExemptOpt || q.ptkp; q.jab = r.Position || r.CounterpartPosition || q.jab; }));
    Object.keys(baru).forEach(k => baru[k].forEach(r => { const q = kenal[r.CounterpartTin], f = J[k].f; if (!q) return; if (q.ptkp && f.StatusTaxExemption) r.StatusTaxExemption = q.ptkp; if (q.jab && f.Position) r.Position = q.jab; n++; })); return n;
  }
  function pesanSpt(spt, kenal) {
    const ada = k => S.rows[k].length, kurang = ['masa pajak', 'status PTKP'].concat(ada('BPMP') ? ['jabatan'] : [], ada('BP21') ? ['dokumen untuk BP21'] : []), batal = spt.reduce((t, q) => t + q.batal, 0);
    return `<div class="info"><p><b>Ini export SPT Masa PPh 21.</b> Export itu tidak memuat ${kurang.slice(0, -1).join(', ')} dan ${kurang[kurang.length - 1]}, jadi perlu dilengkapi.${kenal ? ` PTKP dan jabatan ${kenal} orang sudah diambil dari data yang tadi terbuka, karena NIK-nya sama.` : ''}${batal ? ` ${batal} bukti potong berstatus batal tidak ikut dibaca.` : ''}</p><p>Pegawainya banyak? Klik <b>Simpan Excel taxyapper</b> di bagian Pilih hasilnya, isi kolom yang kosong, lalu buka lagi di sini.</p></div><div class="info w"><p><b>Bukti potong di export ini sudah pernah dibuat.</b> Jangan mengimpor ulang untuk masa yang sama agar tidak ganda. Untuk bulan berikutnya, ubah masa pajak, tanggal, dan brutonya.</p></div>`;
  }
  /* Beberapa file dibaca sekaligus, misalnya BPMP tiap bulan dan BPA1 dari converter DJP */
  function gabungFile(ds) {
    if (ds.length === 1) return ds[0]; const d = { p:{}, hasil:{}, info:[], tahunan:null }, salah = t => Object.assign(new Error('gabung'), { teks:t });
    if (new Set(ds.map(z => z.p.tin).filter(Boolean)).size > 1) throw salah('NPWP pemotongnya berbeda. Impor file satu pemotong saja dalam sekali pilih.');
    ds.forEach(z => { if (z.tahunan) { if (Object.keys(z.tahunan).some(k => d.tahunan && d.tahunan[k])) throw salah('Ada dua template setahun untuk jenis pegawai yang sama. Pilih salah satu.'); d.tahunan = Object.assign(d.tahunan || {}, z.tahunan); } Object.keys(z.hasil).forEach(k => { kunciMasa(z.hasil[k], z.p); d.hasil[k] = (d.hasil[k] || []).concat(z.hasil[k]); }); d.info.push(...z.info); });
    if (d.tahunan && TETAP.some(k => (d.hasil[k] || []).length)) throw salah('Template taxyapper dan converter DJP untuk pegawai tetap tidak bisa digabung. Impor salah satunya.');
    if (d.tahunan && new Set(ds.filter(z => z.tahunan).map(z => z.p.tahun)).size > 1) throw salah('Tahun pajak di kedua template berbeda.');
    const utama = d.tahunan ? ds.filter(z => z.tahunan) : ds; ['tin', 'nitku', 'tahun', 'masa', 'tanggal'].forEach(k => { const v = new Set((k === 'tin' ? ds : utama).map(z => z.p[k]).filter(Boolean)); if (v.size === 1) d.p[k] = [...v][0]; }); if (ds.some(z => z.p.hilangTin)) d.p.hilangTin = true; return d;
  }
  const kunciMasa = (a, p) => a.forEach(r => { [['TaxPeriodMonth', 'masa'], ['TaxPeriodYear', 'tahun'], ['WithholdingDate', 'tanggal']].forEach(([x, k]) => { if (M.kosong(r[x]) && p[k]) r[x] = p[k]; }); });
  async function terimaExcel(...daftar) {
    const f = daftar[0]; if (!f) return; const P = $('pesan-excel'); P.innerHTML = '<div class="info">Membaca Excel...</div>';
    try {
      if (/\.xml$/i.test(f.name)) { P.innerHTML = ''; keTab('cek'); return terimaXml(f); }
      if (daftar.some(z => !/\.(xlsx|xlsm)$/i.test(z.name))) throw new Error('jenis');
      const ds = []; for (const z of daftar) ds.push(await bacaBuku(z)); if (ds.some(z => z.info.some(q => q.ebupot))) { P.innerHTML = ''; keTab('bpmp'); return window.CekBpmp.terima(...daftar); }
      // Template instansi, template PNS, dan converter BPA2 dikerjakan di tab Instansi pemerintah
      const punyaIp = z => z.info.some(q => q.instansi) || (z.tahunan && z.tahunan.A2) || (z.hasil.A2 || []).length; if (ds.some(punyaIp)) { if (ds.some(z => (z.tahunan && z.tahunan.A1) || (z.hasil.BP21 || []).length)) throw Object.assign(new Error('gabung'), { teks:'File pegawai swasta atau BP21 tercampur dengan file instansi pemerintah. Impor terpisah.' }); P.innerHTML = ''; keTab('instansi'); return window.TabInstansi.terima(...daftar); }
      const d = gabungFile(ds), ada = d.info.filter(q => q.jumlah), spt = ada.filter(q => q.spt);
      const usang = d.info.find(q => q.usang), tanpa = d.info.filter(q => q.tanpaBulan);
      if (usang) { P.innerHTML = '<div class="info w"><p><b>Ini template versi 1.5, susunannya sudah diganti.</b> Isinya tidak perlu diketik ulang. <button type="button" class="tautan" data-update-lama>Update ke versi terbaru</button></p></div>'; window.TabPerbarui.ingat(daftar.find((z, i) => ds[i].info.some(q => q.usang))); return; }
      if (tanpa.length) { P.innerHTML = `<div class="info e"><p><b>Bulan untuk sheet ${tanpa.map(q => h(q.sheet)).join(', ')} tidak diketahui.</b> Kembalikan nama sheetnya seperti di template, misalnya BPMP_Mar, lalu buka lagi.</p></div>`; return; }
      if (!d.info.length) { P.innerHTML = '<div class="info e"><p><b>Judul kolom tidak dikenali.</b> Yang bisa dibaca: template dari halaman ini, converter Excel DJP, dan export SPT Masa PPh 21 dari Coretax. Jangan mengubah judul kolomnya.</p></div>'; return; }
      if (!ada.length) { P.innerHTML = '<div class="info w"><p><b>File terbaca, tetapi belum ada data pegawai.</b> Isi mulai baris tepat di bawah judul kolom. Sheet Contoh tidak ikut dibaca.</p></div>'; return; }
      // Pegawai tetap dan selain pegawai tetap ada di dua file; membuka yang satu tidak menghapus yang lain, asal pemotongnya sama
      const bawa = { tetap:!!d.tahunan || TETAP.some(k => (d.hasil[k] || []).length), lain:!!(d.hasil.BP21 || []).length }, punya = { tetap:adaTetap(), lain:!!S.rows.BP21.length }, satu = !S.p.tin || !d.p.tin || S.p.tin === d.p.tin, simpan = g => punya[g] && !bawa[g] && satu;
      // Template pegawai tetap dan template PNS dari pemotong yang sama boleh dibuka bergantian; datanya disatukan
      const gabung = !!d.tahunan && !!S.tahunan && satu && Object.keys(d.tahunan).every(k => !S.tahunan[k]) && (!d.p.tahun || !S.p.tahun || d.p.tahun === S.p.tahun);
      if (!gabung && ((punya.tetap && !simpan('tetap')) || (punya.lain && !simpan('lain'))) && !confirm('Data yang sekarang ada di halaman ini akan diganti dengan isi Excel. Untuk menggabungkan beberapa file, batalkan lalu pilih semuanya sekaligus. Lanjutkan?')) { P.innerHTML = ''; return; }
      const kenal = spt.length ? lengkapiDariLama(d.hasil) : 0;
      const lama = Object.assign({}, S.p);
      if (simpan('tetap')) { kunciMasa(d.hasil.BP21, d.p); Object.keys(d.p).forEach(k => { if (!S.p[k]) S.p[k] = d.p[k]; }); S.rows.BP21 = d.hasil.BP21; }
      else {
        const bp = simpan('lain') ? S.rows.BP21 : null; if (bp) kunciMasa(bp, lama); if (gabung) simpanMasa(); const lamaTh = gabung ? S.tahunan : null;
        Object.keys(S.p).forEach(k => { S.p[k] = ''; }); delete S.p.hilangTin; Object.assign(S.p, d.p); if (bp && !S.p.tin) S.p.tin = lama.tin;
        S.tahunan = null; Object.keys(S.rows).forEach(k => { S.rows[k] = d.hasil[k] || []; }); if (bp) S.rows.BP21 = bp; if (lamaTh) d.tahunan = Object.assign({}, lamaTh, d.tahunan);
      }
      S.ubah = S.impor = true; S.semuaTemuan = false; S.banyakFile = daftar.length > 1; if (S.jenis === 'BP21' && bawa.tetap) S.jenis = 'BPMP';
      const th = !d.tahunan && bawa.tetap && M.satukanSetahun(d.hasil, d.p, true); if (th) { d.tahunan = th.tahunan; S.p.tahun = th.tahun; TETAP.forEach(k => { delete d.hasil[k]; }); }
      if (d.tahunan) {
        S.tahunan = d.tahunan; const terisi = Object.values(d.tahunan).reduce((a, t) => Math.max(a, ...Object.keys(t.bulan).map(i => t.bulan[i].length ? +i : 0), !Object.values(t.bulan).some(b => b.length) ? Math.max(0, ...t.akhir.map(r => +r.TaxPeriodMonthEnd || 12)) : 0), 0), m = +d.p.masa >= 1 && +d.p.masa <= 12 ? +d.p.masa : terisi || 1, tg = d.p.tanggal || '';
        pilihMasa(m, true, d.p.masa && tg >= `${d.p.tahun}-${String(m).padStart(2, '0')}-01` ? tg : '');
      }
      const tanpaMasa = !d.p.masa && (d.hasil.BP21 || []).some(r => M.kosong(r.TaxPeriodMonth)); if (!d.tahunan && !bawa.tetap && !S.tahunan) mulaiSetahun(+S.p.masa, S.p.tanggal);
      const isi = Object.keys(J).filter(k => (d.hasil[k] || []).length); if (isi.length && !d.tahunan) gantiJenis(isi[0]);
      P.innerHTML = `<div class="info ok"><p><b>${daftar.length > 1 ? daftar.length + ' file' : h(f.name)} terbaca:</b> ${Object.keys(d.tahunan || {}).map(k => { const t = d.tahunan[k], b = Object.values(t.bulan), n = new Set(b.concat([t.akhir]).flat().map(r => r.CounterpartTin)).size, bl = b.filter(z => z.length).length; return `${n} ${orangTh[k]}${bl ? `, ${bl} bulan terisi` : ''}`; }).concat(isi.map(k => `${S.rows[k].length} data ${J[k].nama}`)).join(', ')}. ${!d.tahunan && isi.length > 1 ? 'Setiap jenis menghasilkan XML sendiri. ' : ''}${th ? 'Datanya disatukan per bulan, jadi masa pajaknya bisa dipilih di bawah. ' : ''}File ini hanya dibaca di perangkat Anda, tidak diunggah ke internet.</p></div>` + (tanpaMasa && S.tahunan ? `<div class="info w"><p><b>Masa pajak BP21 belum diisi di file.</b> Sekarang dianggap ${M.BULAN[S.masa - 1]}. Bila bukan, pilih bulannya di bawah.</p></div>` : '') + (spt.length ? pesanSpt(spt, kenal) : '') + ada.filter(q => !q.spt && (q.takAda.length || q.asing.length)).map(q => `<div class="info w"><p><b>Periksa judul kolom di sheet ${h(q.sheet)}.</b></p>${q.takAda.length ? `<p>Tidak ditemukan, sehingga dianggap kosong atau 0: ${q.takAda.map(z => h(z.l) + (z.r ? ' (wajib)' : '')).join(', ')}.</p>` : ''}${q.asing.length ? `<p>Judul yang tidak dikenali dan tidak ikut dibaca: ${q.asing.map(h).join(', ')}.</p>` : ''}<p>Kembalikan judulnya seperti template asli, lalu buka lagi.</p></div>`).join('') + (ds.map(z => z.catatanVersi).find(Boolean) || '');
    } catch (e) { console.error(e); P.innerHTML = `<div class="info e"><p><b>File tidak dapat dibaca.</b> ${e.message === 'gabung' ? h(e.teks) : e.message === 'jenis' ? 'Simpan sebagai .xlsx lalu unggah lagi.' : 'Pastikan file tidak dikunci kata sandi, lalu simpan ulang sebagai .xlsx.'}</p></div>`; }
  }
  $('file-excel').onchange = e => { terimaExcel(...e.target.files); e.target.value = ''; };
  const dlgSimpan = $('dlg-simpan'), XLS = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const muatCetakan = k => new Promise((ok, no) => { if ((window.CETAKAN || {})[k]) return ok(window.CETAKAN[k]); const e = document.createElement('script'); e.src = `assets/cetakan/${k}.js?v=${VERSI}`; e.onload = () => ok(window.CETAKAN[k]); e.onerror = () => no(new Error('cetakan')); document.head.appendChild(e); });
  const pasangUnduhDjp = (tombol, pesan) => { $(tombol).onclick = async e => {
    const b = e.target.closest('[data-djp]'); if (!b) return; const k = b.dataset.djp; $(pesan).innerHTML = '';
    try { const c = await muatCetakan(k), url = unduhBlob(TulisExcel.djp(XLSX, c, k, [], { tin:'' }).isi, `Converter-DJP-${J[k].nama}.xlsx`, XLS); setTimeout(() => URL.revokeObjectURL(url), 6e4); }
    catch (x) { console.error(x); $(pesan).innerHTML = '<div class="info e">Converter gagal dimuat. Muat ulang halaman ini, lalu coba lagi.</div>'; }
  }; };
  pasangUnduhDjp('unduh-djp', 'pesan-djp');
  $('simpan-excel').onclick = () => {
    const lain = Object.keys(J).filter(k => k !== S.jenis && S.rows[k].length).map(k => J[k].nama);
    $('simpan-djp-ket').textContent = `Converter ${J[S.jenis].nama} dari DJP, sudah terisi ${rows().length} data. Isinya sama dengan XML dan bisa diekspor menjadi XML dari Excel. Nama ${orang()} tidak ikut karena converter tidak punya kolomnya.${lain.length ? ` ${lain.join(', ')} disimpan terpisah dari jenisnya masing-masing.` : ''}`;
    $('simpan-kita-ket').textContent = S.jenis === 'BP21' ? 'Template selain pegawai tetap, lengkap dengan nama dan petunjuk. Bisa dibuka lagi di halaman ini.' : 'Template setahun dengan tab per bulan dan tab BPA1. Bulan berikutnya tinggal mengisi tab bulannya, lalu buka lagi di sini.' + (S.tahunan && Object.keys(S.tahunan).length > 1 ? ' Pegawai tetap dan PNS disimpan ke dua file.' : '');
    $('simpan-pns').hidden = S.jenis === 'BP21' || !!S.tahunan || S.jenis === 'A1'; $('simpan-kita').hidden = !S.tahunan && S.jenis === 'A2'; $('simpan-kita').querySelector('b').textContent = $('simpan-pns').hidden || S.jenis === 'A2' ? 'Template kita' : 'Template kita, pegawai tetap';
    $('simpan-pesan').innerHTML = ''; dlgSimpan.showModal();
  };
  $('simpan-tutup').onclick = () => dlgSimpan.close();
  /* Template pegawai tetap tidak punya sel tanggal, jadi tanggal pilihan sendiri ditulis di baris pegawai masa itu */
  function tulisTanggal(L) {
    const t = S.p.tanggal, m = S.masa; const diisi = [], batal = () => diisi.forEach(r => { delete r.WithholdingDate; }); if (!S.tahunan || !t || t === M.akhirBulan(S.p.tahun, m)) return batal;
    L.forEach(l => { if (l.kode === 'b' + m || l.kode === 'akhir') l.rows.forEach(r => { if (M.kosong(r.WithholdingDate) && (l.kode !== 'akhir' || (+r.TaxPeriodMonthEnd || 12) === m)) { r.WithholdingDate = t; diisi.push(r); } }); }); return batal;
  }
  /* opsi: k = jenis, semua = seluruh bulan (converter DJP), wadah = tempat pesan. Mengembalikan jumlah file, 0 bila gagal. */
  async function simpanExcel(djp, pns, opsi) {
    opsi = opsi || {}; const k = opsi.k || S.jenis, pesan = $(opsi.wadah || 'simpan-pesan'), lain = k === 'BP21';
    if (!djp && !lain && S.rows.BPMP.some(r => M.kosong(r.TaxPeriodMonth) && !S.p.masa)) { pesan.innerHTML = '<div class="info e">Isi dulu Masa Pajak di Data pemotong, agar penghasilannya masuk ke tab bulan yang benar.</div>'; return 0; }
    pesan.innerHTML = '<div class="info">Menyiapkan Excel...</div>';
    try {
      const nama = (awal, th) => `${awal}_${S.p.tin || 'draf'}${th && S.p.tahun ? '_' + S.p.tahun : ''}.xlsx`, asal = (berkas, l, i) => ({ berkas, sheet:l.sheet, baris:l.awal + i, kolom:l.kolom }), berkas = []; let beda = 0, sisa = 0;
      if (djp || lain) {
        const c = await muatCetakan(djp ? k : 'lain'), isi = opsi.semua ? kelompok().filter(g => g.k === k).flatMap(g => g.rows.map(r => Object.assign({}, r, g.m ? { TaxPeriodMonth:String(g.m), WithholdingDate:r.WithholdingDate || g.p.tanggal } : {}))) : S.rows[k], bl = djp && S.tahunan && k !== 'BP21' ? '-' + (opsi.semua ? 'setahun' : M.BULAN[S.masa - 1]) : '', n = nama((djp ? 'Converter-DJP-' + J[k].nama : 'Selain-Pegawai-Tetap') + bl, !!bl); await new Promise(q => setTimeout(q, 30));
        const o = djp ? TulisExcel.djp(XLSX, c, k, isi, S.p) : TulisExcel.templat(XLSX, c, [{ kode:k, sheet:J[k].sheet, kolom:J[k].fields, rows:S.rows[k] }], S.p);
        berkas.push([o.isi, n]); if (!opsi.semua) S.rows[k].forEach((r, i) => { r._asal = asal(n, o.letak[k], i); });
      } else {
        simpanMasa(); const satu = pns ? 'A2' : 'A1', biasa = S.tahunan ? null : M.keSetahun(S.rows, S.p, satu), t = S.tahunan || { [satu]:biasa.data }; if (biasa) sisa = S.rows[pns ? 'A1' : 'A2'].length;
        beda = biasa ? S.rows.BPMP.filter(r => r.TaxPeriodYear && S.p.tahun && r.TaxPeriodYear !== S.p.tahun).length : 0;
        for (const q of Object.keys(t)) {
          const c = await muatCetakan(q === 'A1' ? 'tetap' : 'instansi'), n = nama(q === 'A1' ? 'Pegawai-Tetap' : 'Pegawai-pada-Instansi-Pemerintah', true), L = q === 'A1' ? TulisExcel.lembarSetahun(q, t[q]) : window.Instansi.lembar(window.Instansi.dariPns(t[q], S.p)); await new Promise(z => setTimeout(z, 30));
          const batal = q === 'A1' ? tulisTanggal(L) : () => {}; let o; try { o = TulisExcel.templat(XLSX, c, L, S.p); } finally { batal(); } berkas.push([o.isi, n]); L.forEach(l => { if (o.letak[l.kode]) l.rows.forEach((r, i) => { r._asal = asal(n, o.letak[l.kode], i); }); });
        }
        if (biasa) biasa.peta.forEach((o, r) => { r._asal = o._asal; }); else ['A1', 'A2'].forEach(q => S.rows[q].forEach(r => { if (r._induk) r._asal = r._induk._asal; }));
      }
      berkas.forEach(([isi, n]) => { const url = unduhBlob(isi, n, XLS); setTimeout(() => URL.revokeObjectURL(url), 6e4); });
      const tersimpan = djp ? [k] : lain ? ['BP21'] : sisa ? [] : TETAP; if (!(djp && S.tahunan) && Object.keys(J).every(j => tersimpan.includes(j) || !S.rows[j].length)) S.ubah = false;
      dlgSimpan.close(); segar(); if (beda) $('ringkas').insertAdjacentHTML('afterbegin', `<div class="info w">Tahun pajak khusus pada ${beda} data BPMP tidak ikut tersimpan, karena satu template hanya untuk satu tahun pajak.</div>`);
      if (sisa) $('ringkas').insertAdjacentHTML('afterbegin', `<div class="info w">${sisa} data ${pns ? 'A1' : 'A2'} belum ikut tersimpan, karena pegawai tetap dan PNS memakai template berbeda. Simpan lagi dari jenis itu.</div>`);
      return berkas.length;
    } catch (e) { console.error(e); pesan.innerHTML = '<div class="info e">Excel gagal dibuat. Muat ulang halaman ini di tab baru, lalu coba lagi. Data di tab ini jangan ditutup dulu.</div>'; return 0; }
  }
  $('simpan-kita').onclick = () => simpanExcel(false); $('simpan-pns').onclick = () => simpanExcel(false, true); $('simpan-djp').onclick = () => simpanExcel(true);

  /* ---------- Posisi di Excel ---------- */
  const nama = d => new Proxy({}, { get:(_, x) => ((J[d.jenis] || { f:{} }).f[x] || {}).l || M.namaKolom[x] });
  const orangXml = X => X.excel || X.orang;
  function letakExcel(X, i, f) {
    const d = X.d, o = (orangXml(X) || [])[i], as = o && o._asal; if (i < 0 || !d.jenis) return null;
    if (as) return { pasti:true, berkas:as.berkas, sheet:as.sheet, baris:as.baris, kolom:as.kolom || {}, f };
    const q = M.LETAK_DJP[d.jenis]; return X.excel || X.orang ? null : { sheet:q.sheet, baris:q.awal + i, kolom:q.kolom, f };
  }
  const selExcel = (L, f) => L.kolom[f] ? L.kolom[f] + L.baris : 'baris ' + L.baris;
  function excelHtml(X, i, f) {
    const L = letakExcel(X, i, f), r = X.d.rows[i]; if (!L) return X.excel ? '<p class="di">Data ini tidak ditemukan di Excel yang dipilih.</p>' : X.orang ? '<p class="di">Data ini diisi langsung di halaman, jadi tidak ada barisnya di Excel.</p>' : '';
    const nf = nama(X.d), k = ['CounterpartTin'].concat(f && f !== 'CounterpartTin' && L.kolom[f] ? [f] : []).filter(x => L.kolom[x]).sort((a, b) => L.kolom[a].length - L.kolom[b].length || (L.kolom[a] < L.kolom[b] ? -1 : 1));
    return `<div class="xl${L.pasti ? '' : ' kira'}"><p>${L.pasti ? 'Di Excel' : 'Perkiraan di converter DJP'}: <b>${f && L.kolom[f] ? 'sel ' : ''}${selExcel(L, f)}</b>, sheet ${h(L.sheet)}${L.berkas ? `, file ${h(L.berkas)}` : ''}</p><div class="gulir"><table><tr><th></th>${k.map(x => `<th>${L.kolom[x]}<small>${h(nf[x])}</small></th>`).join('')}</tr><tr><th>${L.baris}</th>${k.map(x => `<td${x === f ? ' class="ini"' : ''}>${h(r[x] || '(kosong)')}</td>`).join('')}</tr></table></div>${f && !L.kolom[f] ? `<p>Kolom ${h(nf[f])} tidak ada di Excel ini, isinya dihitung otomatis.</p>` : ''}${L.pasti ? '' : '<p>Perkiraan ini tepat bila tidak ada baris kosong di antara data. Agar pasti, pilih Excel sumbernya di atas.</p>'}</div>`;
  }

  /* ---------- Potongan XML ---------- */
  function potongan(u, b, k, sekitar) {
    const L = u.teks.split(/\r\n|\r|\n/); if (b > L.length) return '';
    if (L[b - 1].length > 400) { const t = L[b - 1], a = Math.max(0, (k || 1) - 90); return `<div class="xml"><div class="ini"><span>${b}</span>${a ? '…' : ''}${h(t.slice(a, a + 220))}…</div></div>`; }
    let s = ''; for (let i = Math.max(1, b - sekitar); i <= Math.min(L.length, b + sekitar); i++) s += `<div${i === b ? ' class="ini"' : ''}><span>${i}</span>${h(L[i - 1].replace(/^\t\t/, ''))}</div>`; return `<div class="xml">${s}</div>`;
  }
  const siapa = (d, i, org) => { const r = d.rows[i]; if (!r) return ''; const o = org && org[i]; return `${d.jenis === 'BP21' ? 'Penerima' : 'Pegawai'} ke-${i + 1}${o && o._nama ? ' (' + o._nama + ')' : ''}, NIK ${r.CounterpartTin || 'kosong'}`; };

  /* ---------- Cek XML ---------- */
  function kenaliXml(nama, teks) { const b = S.riwayat.find(q => q.teks === teks); return Object.assign({ nama, teks, d:M.bacaXml(teks) }, b ? { orang:b.orang } : {}); }
  async function terimaXml(f) { if (!f) return; const teks = await bacaBerkas(f, 'readAsText'); pakaiXml(kenaliXml(f.name, teks)); }
  /* Satu file XML dipakai untuk pemeriksaan dan untuk menerjemahkan pesan error */
  function pakaiXml(X) { S.xmlError = X; S.batasCek = 30; gambarSumber(); gambarCek(); if ($('teks-error').value.trim()) jelaskan(); else $('hasil-error').innerHTML = ''; }
  function bukaCek() { if (!S.xmlError && S.xmlAkhir) pakaiXml(Object.assign({ d:M.bacaXml(S.xmlAkhir.teks) }, S.xmlAkhir)); else gambarSumber(); }
  const letakTeks = (X, i, f) => { const L = letakExcel(X, i, f); return L ? `<p class="di">${L.pasti ? 'Di Excel' : 'Perkiraan di converter DJP'}: <b>${selExcel(L, f)}</b>, sheet ${h(L.sheet)}</p>` : ''; };
  function gambarCek() {
    const { nama, d } = S.xmlError, e = d.masalah.filter(q => q.lv === 'e'), w = d.masalah.filter(q => q.lv === 'w'), semua = e.concat(w), j = J[d.jenis];
    let s = `<div class="info ${e.length ? 'e' : w.length ? 'w' : 'ok'}"><p><b>${h(nama)}</b>${j ? `: ${j.nama}, ${d.rows.length} data, ${d.u.jmlBaris} baris.` : '.'} ${e.length ? `Ditemukan ${e.length} kesalahan${w.length ? ` dan ${w.length} hal yang perlu dicek` : ''}.` : w.length ? `Format benar, ada ${w.length} hal yang perlu dicek.` : 'Tidak ditemukan kesalahan.'}</p></div>`;
    if (d.rows.length) s += `<div class="aksi" style="margin-top:12px"><button type="button" class="btn" id="ke-form">${e.length ? 'Perbaiki di sini' : 'Buka datanya untuk diubah'}</button></div>`;
    s += semua.slice(0, S.batasCek).map(q => `<div class="temuan"><h4><span class="cap ${q.lv}">${CAP[q.lv]}</span>${h(q.m)}</h4><p>${h(q.s)}</p><p class="di"><b>Baris ${q.b}</b>${q.i >= 0 ? ' · ' + h(siapa(d, q.i, orangXml(S.xmlError))) : ''}</p>${letakTeks(S.xmlError, q.i, q.f)}${potongan(d.u, q.b, q.k, 1)}</div>`).join('');
    if (semua.length > S.batasCek) s += `<div class="navbawah"><button type="button" class="btn sekunder" id="cek-lagi">Tampilkan ${Math.min(30, semua.length - S.batasCek)} temuan berikutnya dari ${semua.length}</button></div>`;
    $('hasil-cek').innerHTML = s;
    if ($('cek-lagi')) $('cek-lagi').onclick = () => { S.batasCek += 30; gambarCek(); };
    if ($('ke-form')) $('ke-form').onclick = () => xmlKeForm(d);
  }
  function xmlKeForm(d, i, f, org) {
    if (!org) { // XML dari luar: isi XML menggantikan data jenis yang sama
      if ((S.rows[d.jenis].length || (d.jenis !== 'BP21' && adaTetap())) && !confirm(`Tab XML Swasta dan BP21 sudah berisi ${S.tahunan && d.jenis !== 'BP21' ? 'data setahun' : `${S.rows[d.jenis].length} data ${J[d.jenis].nama}`}. Ganti dengan isi file XML ini?`)) return;
      if (S.tahunan && d.jenis !== 'BP21') { S.tahunan = null; TETAP.forEach(k => { S.rows[k] = []; }); }
      simpanMasa(); S.rows[d.jenis] = d.rows.map(r => Object.assign({}, r)); Object.assign(S.p, { tin:d.tin, nitku:'', tahun:'', masa:'', tanggal:'' }); delete S.p.hilangTin;
      const sama = x => { const v = new Set(d.rows.map(r => r[x])); return v.size === 1 ? [...v][0] : ''; };
      const n = sama('IDPlaceOfBusinessActivity'); S.p.nitku = n && n !== d.tin + '000000' ? n : ''; S.p.tahun = sama('TaxPeriodYear') || ''; S.p.masa = sama('TaxPeriodMonth') || ''; S.p.tanggal = M.isoSah(sama('WithholdingDate') || '') ? sama('WithholdingDate') : ''; S.ubah = true; if (S.tahunan) pilihMasa(+S.p.masa || S.masa, true, S.p.tanggal);
    }
    keTab('buat'); gantiJenis(d.jenis);
    if (i >= 0) { const k = org ? rows().indexOf(org[i]) : i; if (k >= 0) bukaForm(k, f); }
    else $('judul-daftar').scrollIntoView({ block:'start' });
  }
  $('file-xml').onchange = e => { terimaXml(e.target.files[0]); e.target.value = ''; };

  /* ---------- Baca error ---------- */
  ['There is an error in XML document (45, 12).', 'Value cannot be null', 'Alamat Utama tidak ditemukan', 'Kode Objek Pajak baris 1 tidak valid pada masa pajak'].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t.length > 34 ? t.slice(0, 32) + '…' : t; b.title = t; b.onclick = () => { $('teks-error').value = t; jelaskan(); }; $('contoh-error').appendChild(b); });
  function gambarSumber() {
    const a = S.xmlError, b = S.xmlAkhir;
    $('sumber-xml').innerHTML = `${a ? `<span class="cap ok">Dipakai: ${h(a.nama)}</span>` : ''}${b && a && a.teks !== b.teks ? '<button type="button" class="btn mini sekunder" id="pakai-akhir">Pakai XML yang baru dibuat</button>' : ''}`;
    if ($('pakai-akhir')) $('pakai-akhir').onclick = () => { S.xmlError = null; bukaCek(); };
    gambarSumberExcel();
  }
  function gambarSumberExcel() {
    const X = S.xmlError, d = X && X.d, K = $('sumber-excel'); $('langkah-excel').hidden = !(d && d.jenis); if (!d || !d.jenis) return;
    const as = !X.excel && X.orang && (X.orang.find(r => r._asal) || {})._asal, n = X.excel ? X.excel.filter(Boolean).length : 0;
    K.innerHTML = `${X.excel ? `<span class="cap ${n === d.rows.length ? 'ok' : 'w'}">${h(X.excelNama)}: ${n} dari ${d.rows.length} data cocok</span>` : as ? `<span class="cap ok">Sudah dikenali: ${h(as.berkas)}</span>` : ''}<label class="btn mini sekunder">${X.excel || as ? 'Ganti file Excel' : 'Pilih file Excel'}<input type="file" id="file-err-xl" accept=".xlsx,.xlsm" class="sembunyi"></label><span id="pesan-err-xl" role="status"></span>`;
    $('file-err-xl').onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const w = await bacaBuku(f), bl = +(d.rows[0] || {}).TaxPeriodMonth || [...new Set(d.rows.map(r => +r.TaxPeriodMonthEnd))], b = w.tahunan && d.jenis !== 'BP21' ? [].concat(bl).flatMap(m => m ? M.turunkan(w.tahunan, m).hasil[d.jenis] : []) : w.hasil[d.jenis]; if (!b) { $('pesan-err-xl').textContent = `Tidak ada data ${J[d.jenis].nama} di file itu.`; return; } X.excel = M.pasangExcel(d, b); X.excelNama = f.name; gambarSumberExcel(); gambarCek(); if ($('teks-error').value.trim()) jelaskan(); }
      catch (g) { console.error(g); $('pesan-err-xl').textContent = 'File tidak dapat dibaca. Simpan ulang sebagai .xlsx.'; }
    };
  }
  function jelaskan() {
    const t = $('teks-error').value.trim(), H = $('hasil-error'), X = S.xmlError, d = X && X.d; if (!t) { H.innerHTML = '<div class="info w">Tempel dulu pesan error dari Coretax.</div>'; return; }
    const r = M.bacaError(t, d); let s = '';
    s += r.arti.slice(0, 2).map(k => `<div class="arti"><h3>${h(k.j)}</h3><p>${h(k.a)}</p><ul>${k.s.map(q => `<li>${h(q)}</li>`).join('')}</ul></div>`).join('');
    if (!r.arti.length) s += `<div class="arti"><h3>Pesan ini belum ada di kamus kami</h3><p>${r.lokasi.length || r.temuan.length ? 'Arti pastinya belum diketahui, tetapi lokasinya dapat ditelusuri di bawah.' : 'Muat file XML-nya agar isinya dapat diperiksa. Bila isinya sudah benar, kemungkinan masalahnya ada di sisi Coretax, misalnya NIK belum terdaftar atau gangguan sistem.'}</p></div>`;
    if (r.kolom.length) s += `<p class="lab">Kolom yang disebut: ${r.kolom.map(x => h(M.namaKolom[x])).join(', ')}</p>`;
    const tombol = [];
    if (d) {
      const ditunjuk = new Set();
      r.temuan.slice(0, 20).forEach(q => {
        if (q.alasan === 'luar') { s += `<div class="info w">Nomor ${q.b} tidak ada di ${h(X.nama)}, yang berisi ${d.u.jmlBaris} baris dan ${d.rows.length} data. Mungkin file ini bukan file yang diimpor ke Coretax.</div>`; return; }
        if (q.i >= 0) ditunjuk.add(q.i); const v = q.i >= 0 && q.f ? d.rows[q.i][q.f] : q.f === 'TIN' ? d.tin : null;
        const judul = { xml:`Baris ${q.b} di file XML`, mungkin:`Bila yang dimaksud baris ${q.b} di file XML`, data:`Data ke-${q.i + 1}`, nomor:'Nomor yang disebut di pesan' }[q.alasan];
        const m = q.i >= 0 ? d.masalah.filter(z => z.i === q.i) : d.masalah.filter(z => z.lv === 'e' && Math.abs(z.b - q.b) < 3);
        s += `<div class="temuan"><h4>${judul}</h4><p>${q.i >= 0 ? `<b>${h(siapa(d, q.i, orangXml(X)))}</b>` : 'Bagian kepala file, bukan data pegawai.'}${q.f ? `<br>Kolom ${h(nama(d)[q.f])}, isinya <b>${h(v || 'kosong')}</b>` : ''}</p>${q.i >= 0 ? excelHtml(X, q.i, q.f || (m.find(z => z.lv === 'e') || {}).f) : q.f === 'TIN' ? '<p class="di">Di Excel: NPWP pemotong ada di atas sheet DATA (converter DJP) atau di sheet Mulai (template kita).</p>' : ''}${potongan(d.u, q.b, q.k, 3)}${m.map(z => `<div class="pesan ${z.lv}"><b>Baris XML ${z.b}${z.i >= 0 && letakExcel(X, z.i, z.f) ? ', Excel ' + selExcel(letakExcel(X, z.i, z.f), z.f) : ''}: ${h(z.m)}</b>${h(z.s)}</div>`).join('')}${m.some(z => z.lv !== 'i') ? '' : `<p class="di">Format data ini sudah benar menurut pemeriksaan kami. Periksa apakah nilainya sendiri tepat, misalnya NIK terdaftar di Coretax.</p>`}${q.i >= 0 ? `<button type="button" class="betul" data-buka="${tombol.push([q.i, m.some(z => z.f === q.f) ? q.f : (m[0] || {}).f || q.f]) - 1}">Buka dan perbaiki data ini</button>` : ''}</div>`;
      });
      const lain = d.masalah.filter(q => q.lv === 'e' && !(q.i >= 0 && ditunjuk.has(q.i)));
      if (lain.length) s += `<div class="info e"><p><b>${lain.length} kesalahan lain di file ini</b> juga dapat menggagalkan impor. Yang pertama di baris XML ${lain[0].b}${lain[0].i >= 0 && letakExcel(X, lain[0].i, lain[0].f) ? ' (Excel ' + selExcel(letakExcel(X, lain[0].i, lain[0].f), lain[0].f) + ')' : ''}: ${h(lain[0].m)}</p><p><button type="button" class="btn mini sekunder" id="semua-salah">Lihat semuanya</button></p></div>`;
      else if (!r.temuan.length) s += `<div class="info ok">Tidak ada kesalahan format di ${h(X.nama)}. Penyebabnya kemungkinan pada data di Coretax, seperti dijelaskan di atas.</div>`;
    } else if (r.lokasi.length) s += `<div class="info w">Pilih file XML di atas agar baris ${r.lokasi[0].b} dapat ditunjukkan beserta pegawainya.</div>`;
    H.innerHTML = s;
    H.querySelectorAll('[data-buka]').forEach(b => { b.onclick = () => { const [i, f] = tombol[+b.dataset.buka], org = X.orang && S.rows[d.jenis].includes(X.orang[i]) ? X.orang : null; xmlKeForm(d, i, f, org); }; });
    if ($('semua-salah')) $('semua-salah').onclick = () => { $('hasil-cek').scrollIntoView({ block:'start' }); };
  }
  $('baca-error').onclick = jelaskan;

  /* ---------- Dipakai tab Cek BPMP (cekbpmp.js) ---------- */
  function bukaSetahun(tahunan, p) {
    if (adaTetap() && !confirm('Data pegawai tetap yang sekarang ada di tab XML Swasta dan BP21 akan diganti. Lanjutkan?')) return false;
    if (S.p.tin && p.tin && S.p.tin !== p.tin && S.rows.BP21.length) { if (!confirm('Data BP21 di tab XML Swasta dan BP21 milik pemotong lain dan akan dihapus dari halaman ini. Lanjutkan?')) return false; S.rows.BP21 = []; }
    kunciMasa(S.rows.BP21, S.p); Object.assign(S.p, { tin:p.tin || '', nitku:p.nitku || '', tahun:p.tahun || '', masa:'', tanggal:'' }); delete S.p.hilangTin;
    S.tahunan = tahunan; S.jenis = 'BPMP'; S.ubah = S.impor = true; S.semuaTemuan = S.banyakFile = false; pilihMasa(12, true);
    $('pesan-excel').innerHTML = '<div class="info w"><p><b>BPMP yang sudah terbit jangan diimpor lagi ke Coretax agar tidak ganda.</b> Halaman ini dibuka di Desember. Klik Salin pegawai dari November, periksa penghasilannya, lalu buat A1.</p></div>'; keTab('buat'); window.scrollTo(0, 0); return true;
  }
  const pasangJatuh = (id, fn) => { const el = $(id); el.ondragover = e => { e.preventDefault(); el.classList.add('hover'); }; el.ondragleave = () => el.classList.remove('hover'); el.ondrop = e => { e.preventDefault(); el.classList.remove('hover'); fn(...e.dataTransfer.files); }; };
  window.Alat = { $, h, angka, kolom, labelFix, bacaBerkas, catatXml, daftarBerkas, keTab, pasangUnduhDjp, pasangJatuh, bacaBuku, muatCetakan, unduhBlob, bukaSetahun, terimaExcel, XLS };

  /* ---------- Log versi: tutup bila mengeklik di luar atau menekan Esc ---------- */
  const LOG = $('log-versi'); LOG.querySelector('summary').textContent = 'v' + VERSI;
  document.addEventListener('click', e => { if (LOG.open && !LOG.contains(e.target)) LOG.open = false; });
  LOG.addEventListener('keydown', e => { if (e.key === 'Escape' && LOG.open) { LOG.open = false; LOG.querySelector('summary').focus(); } });

  /* ---------- Seret dan lepas ---------- */
  [['jatuh-excel', terimaExcel], ['jatuh-xml', terimaXml], ['jatuh-bpmp', (...f) => window.CekBpmp.terima(...f)]].forEach(([id, fn]) => pasangJatuh(id, fn));
  window.addEventListener('beforeunload', e => { if (S.ubah && (adaTetap() || Object.values(S.rows).some(r => r.length))) { e.preventDefault(); e.returnValue = ''; } });

  document.querySelectorAll('[data-ketab]').forEach(b => { b.onclick = () => { keTab(b.dataset.ketab); window.scrollTo(0, 0); }; });
  mulaiSetahun();
})();
