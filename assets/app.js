/* Tampilan Generator XML PPh 21. Semua aturan ada di mesin.js. */
(function () {
  'use strict';
  const M = window.Mesin, J = M.JENIS, $ = id => document.getElementById(id);
  const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
  const angka = n => Number(n).toLocaleString('id-ID', { maximumFractionDigits:2 });
  const CAP = { e:'Salah', w:'Perlu dicek', i:'Catatan' };
  const PER = 50;

  const S = { jenis:'A1', p:{ tin:'', nitku:'', tahun:'', masa:'', tanggal:'' }, rows:{ A1:[], A2:[], BPMP:[], BP21:[] }, hal:0, saring:false, cek:null, buka:-1, berkas:[], ubah:false, xmlAkhir:null, xmlError:null, xmlCek:null };
  const rows = () => S.rows[S.jenis];

  /* ---------- Tab ---------- */
  const TAB = ['buat', 'cek', 'error', 'panduan'];
  function keTab(t) { TAB.forEach(x => { const a = x === t; $('t-' + x).setAttribute('aria-selected', a); $('t-' + x).tabIndex = a ? 0 : -1; $('p-' + x).hidden = !a; }); if (t === 'error') gambarSumber(); }
  TAB.forEach((x, i) => { $('t-' + x).onclick = () => keTab(x); $('t-' + x).onkeydown = e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const y = TAB[(i + d + TAB.length) % TAB.length]; keTab(y); $('t-' + y).focus(); } }; });

  /* ---------- Kolom isian ---------- */
  function kolom(f, nilai, id, otomatis) {
    const wajib = f.r ? ' <i title="Wajib diisi">*</i>' : ''; let el;
    const at = `id="${id}" data-x="${h(f.x)}" data-t="${f.t}" aria-describedby="${id}-p"`;
    if (f.t === 'pilih' || f.t === 'bulan') {
      const e = f.t === 'bulan' ? M.BULAN.map((b, i) => [String(i + 1), b]) : f.e, ada = !nilai || e.some(q => q[0] === nilai);
      const lab = q => f.kodeSaja ? q[0] + ' ' + q[1] : (f.t === 'bulan' ? q[1] : q[1]);
      const oto = otomatis ? (e.find(q => q[0] === otomatis) || [0, otomatis])[f.kodeSaja ? 0 : 1] : '';
      el = `<select ${at}><option value="">${f.r || !oto ? 'Pilih' : 'Otomatis: ' + h(oto)}</option>${ada ? '' : `<option value="${h(nilai)}" selected>${h(nilai)} (tidak dikenal)</option>`}${e.map(q => `<option value="${h(q[0])}"${q[0] === nilai ? ' selected' : ''}>${h(lab(q))}</option>`).join('')}</select>`;
    } else if (f.t === 'tanggal') el = `<input ${at} type="${!nilai || M.isoSah(nilai) ? 'date' : 'text'}" value="${h(nilai)}">`;
    else {
      const v = f.t === 'uang' && /^\d+(\.\d+)?$/.test(nilai) ? angka(nilai) : f.t === 'tarif' ? String(nilai || '').replace('.', ',') : nilai;
      const ph = otomatis !== undefined && otomatis !== '' ? 'Otomatis: ' + (f.t === 'uang' ? angka(otomatis) : f.t === 'tarif' ? String(otomatis).replace('.', ',') : otomatis) : (f.t === 'uang' && !f.r ? '0' : '');
      el = `<input ${at} type="text" autocomplete="off" value="${h(v)}" placeholder="${h(ph)}"${/nik|nitku|uang|tahun|bulat/.test(f.t) ? ' inputmode="numeric"' : f.t === 'tarif' ? ' inputmode="decimal"' : ''}>`;
    }
    return `<div class="isi" data-k="${h(f.x)}"><label for="${id}">${h(f.l)}${wajib}</label>${el}<div id="${id}-p"><div class="psn"></div>${f.h ? `<small>${h(f.h)}</small>` : ''}</div></div>`;
  }
  const pesanHtml = (q, i, n) => `<div class="pesan ${q.lv}"><b>${h(q.m)}</b>${h(q.s)}${q.fix ? `<br><button type="button" data-betul="${i},${n}">${h(i >= 0 && q.lv === 'e' && q.f === 'CounterpartTin' && q.fix[q.f] === rows()[i][q.f] ? 'Sudah saya cocokkan, nomor ini benar' : labelFix(q.fix))}</button>` : ''}</div>`;
  function labelFix(fix) {
    return 'Ubah: ' + Object.keys(fix).map(x => { const f = (J[S.jenis].f[x] || {}), v = fix[x]; return (f.l || M.namaKolom[x] || x) + ' = ' + (v === '' ? 'kosongkan' : f.t === 'bulan' ? M.BULAN[v - 1] : f.t === 'pilih' ? M.labelPilih(f, v) : f.t === 'tarif' ? String(v).replace('.', ',') : v); }).join(', ');
  }

  /* ---------- Data pemotong ---------- */
  const FP = [
    { x:'tin', l:'NPWP Pemotong', t:'nik', r:1, h:'16 digit, sama dengan NPWP login Coretax.' },
    { x:'nitku', l:'ID TKU Pemotong', t:'nitku', h:'Kosongkan bila kantor pusat.' },
    { x:'tahun', l:'Tahun Pajak', t:'tahun', r:1 },
    { x:'masa', l:'Masa Pajak', t:'bulan', r:1, hanya:['BPMP', 'BP21'] },
    { x:'tanggal', l:'Tanggal Pemotongan', t:'tanggal', r:1 }
  ];
  function gambarPemotong() {
    $('form-pemotong').innerHTML = FP.filter(f => !f.hanya || f.hanya.includes(S.jenis)).map(f => kolom(f, S.p[f.x], 'pm-' + f.x, f.x === 'nitku' && /^\d{16}$/.test(S.p.tin) ? S.p.tin + '000000' : undefined)).join('');
  }
  $('form-pemotong').addEventListener('change', e => {
    const x = e.target.dataset.x; if (!x) return; const f = FP.find(q => q.x === x);
    S.p[x] = M.normal(f, e.target.value); if (x === 'tin') delete S.p.hilangTin; S.ubah = true; if (f.t !== 'tanggal' && f.t !== 'bulan') e.target.value = S.p[x];
    if (x === 'tin') { const n = $('pm-nitku'); if (n) n.placeholder = /^\d{16}$/.test(S.p.tin) ? 'Otomatis: ' + S.p.tin + '000000' : ''; }
    segar();
  });

  /* ---------- Daftar ---------- */
  function gambarJenis() {
    $('jenis').innerHTML = Object.keys(J).map(k => `<button type="button" data-j="${k}" aria-pressed="${k === S.jenis}"><b>${h(J[k].judul)}</b><span>${h(J[k].ket)}</span>${S.rows[k].length ? `<em title="Jumlah data">${S.rows[k].length}</em>` : ''}</button>`).join('');
  }
  $('jenis').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { gantiJenis(b.dataset.j); document.querySelector(`[data-j="${S.jenis}"]`).focus(); } };
  function gantiJenis(k) { S.jenis = k; S.hal = 0; S.saring = false; gambarPemotong(); segar(); }

  const orang = () => S.jenis === 'BP21' ? 'penerima' : 'pegawai';
  const bruto = v => J[S.jenis].fields.filter(f => f.g === 'Penghasilan' && f.t === 'uang').reduce((t, f) => t + (+v[f.x] || 0), 0);
  const berat = a => a.some(q => q.lv === 'e') ? 'e' : a.some(q => q.lv === 'w') ? 'w' : 'ok';
  const masaTeks = v => { const b = n => (M.BULAN[n - 1] || '?').slice(0, 3); return 'TaxPeriodMonthStart' in v ? (v.TaxPeriodMonthStart ? b(v.TaxPeriodMonthStart) + ' - ' + b(v.TaxPeriodMonthEnd) : '-') : (v.TaxPeriodMonth ? b(v.TaxPeriodMonth) : '-'); };

  function segar() {
    S.cek = M.periksaSemua(S.jenis, rows(), S.p); S.berkas.forEach(b => URL.revokeObjectURL(b.url)); S.berkas = [];
    gambarJenis(); gambarDaftar(); gambarPesanPemotong();
  }
  function gambarPesanPemotong() {
    const kotak = $('form-pemotong').querySelector('[data-k=tin]'); if (!kotak) return;
    const q = S.cek.umum.find(z => z.f === 'TIN' && S.p.tin); kotak.className = 'isi' + (q ? ' e' : ''); kotak.querySelector('.psn').innerHTML = q ? pesanHtml(q, -1, 0) : '';
  }
  function gambarDaftar() {
    const c = S.cek, R = rows(), n = R.length; $('judul-daftar').textContent = S.jenis === 'BP21' ? 'Data penerima penghasilan' : 'Data pegawai';
    $('tambah').textContent = 'Tambah ' + orang(); $('simpan-excel').hidden = $('kosongkan').hidden = !n;
    if (!n) { $('ringkas').innerHTML = ''; $('unduh').innerHTML = ''; $('daftar').innerHTML = `<div class="kosong"><p>Belum ada data untuk ${h(J[S.jenis].judul)}. Tambah satu per satu, atau unggah Excel di atas.</p></div>`; return; }
    const aman = c.hasil.reduce((t, a) => t + a.filter(q => q.aman && q.fix).length, 0);
    $('ringkas').innerHTML = `<div class="status"><span class="cap ok">${n - c.barisSalah} dari ${n} siap</span>${c.barisSalah ? `<span class="cap e">${c.barisSalah} ${orang()} ada yang salah</span>` : ''}${c.cek ? `<span class="cap w">${c.cek} perlu dicek</span>` : ''}${c.salah + c.cek ? `<label class="saring"><input type="checkbox" id="saring"${S.saring ? ' checked' : ''}> Tampilkan yang bermasalah saja</label>` : ''}${aman ? `<span class="kanan"><button type="button" class="btn mini sekunder" id="betul-semua">Perbaiki otomatis ${aman} hal</button></span>` : ''}</div>`;
    if ($('saring')) $('saring').onchange = e => { S.saring = e.target.checked; S.hal = 0; gambarDaftar(); };
    if ($('betul-semua')) $('betul-semua').onclick = betulSemua;
    let ix = R.map((_, i) => i); if (S.saring) ix = ix.filter(i => c.hasil[i].some(q => q.lv !== 'i'));
    const hal = Math.max(1, Math.ceil(ix.length / PER)); S.hal = Math.min(S.hal, hal - 1);
    $('daftar').innerHTML = !ix.length ? '<div class="info ok">Tidak ada lagi yang bermasalah.</div>' : `<table class="tbl data"><thead><tr><th>No</th><th>${S.jenis === 'BP21' ? 'Penerima' : 'Pegawai'}</th><th>Masa</th><th class="angka">Bruto</th><th>Status</th><th>Temuan</th></tr></thead><tbody>${ix.slice(S.hal * PER, S.hal * PER + PER).map(i => {
      const r = R[i], v = c.akhir[i], a = c.hasil[i].filter(q => q.lv !== 'i').sort((x, y) => x.lv < y.lv ? -1 : x.lv > y.lv ? 1 : 0), b = berat(a), as = r._asal;
      return `<tr data-i="${i}"><td>${i + 1}</td><td><button type="button" class="buka">${h(r._nama || v.CounterpartTin || 'Belum diisi')}</button>${r._nama ? `<div class="kode">${h(v.CounterpartTin)}</div>` : ''}</td><td>${h(masaTeks(v))}</td><td class="angka">${angka(bruto(v))}</td><td><span class="cap ${b}">${b === 'ok' ? 'Siap' : CAP[b]}</span></td><td class="ket">${a.length ? h(a[0].m) + (a.length > 1 ? ` <b>+${a.length - 1} lagi</b>` : '') : ''}${as && a.length ? `<br>Excel baris ${as.baris}` : ''}</td></tr>`;
    }).join('')}</tbody></table>${hal > 1 ? `<div class="halaman"><button type="button" class="btn mini sekunder" id="hal-kiri"${S.hal ? '' : ' disabled'}>Sebelumnya</button> Halaman ${S.hal + 1} dari ${hal} <button type="button" class="btn mini sekunder" id="hal-kanan"${S.hal < hal - 1 ? '' : ' disabled'}>Berikutnya</button></div>` : ''}`;
    if ($('hal-kiri')) { $('hal-kiri').onclick = () => { S.hal--; gambarDaftar(); }; $('hal-kanan').onclick = () => { S.hal++; gambarDaftar(); }; }
    gambarUnduh();
  }
  $('daftar').onclick = e => { const t = e.target.closest('tr[data-i]'); if (t) bukaForm(+t.dataset.i); };
  $('tambah').onclick = () => { S.rows[S.jenis].push({}); S.ubah = true; S.saring = false; segar(); S.hal = Math.floor((rows().length - 1) / PER); bukaForm(rows().length - 1); };
  $('kosongkan').onclick = e => { const b = e.currentTarget; if (b.dataset.yakin) { delete b.dataset.yakin; b.textContent = 'Kosongkan'; S.rows[S.jenis] = []; segar(); } else { b.dataset.yakin = 1; b.textContent = `Yakin hapus ${rows().length} data?`; setTimeout(() => { delete b.dataset.yakin; b.textContent = 'Kosongkan'; }, 4000); } };

  function terapkan(i, fix) { if (i < 0) { S.p.tin = fix.TIN; gambarPemotong(); } else { const r = rows()[i]; Object.assign(r, fix); if (r._hilang) Object.keys(fix).forEach(x => delete r._hilang[x]); } S.ubah = true; }
  function betulSemua() { for (let k = 0; k < 3; k++) { let n = 0; S.cek.hasil.forEach((a, i) => a.forEach(q => { if (q.aman && q.fix) { terapkan(i, q.fix); n++; } })); S.cek = M.periksaSemua(S.jenis, rows(), S.p); if (!n) break; } segar(); }
  $('form-pemotong').addEventListener('click', e => { if (e.target.dataset.betul) { terapkan(-1, S.cek.umum.find(q => q.f === 'TIN').fix); segar(); } });

  /* ---------- Form satu pegawai ---------- */
  const dlg = $('dialog');
  function bukaForm(i, fokus) {
    S.buka = i; const r = rows()[i], j = J[S.jenis], v0 = M.lengkapi(S.jenis, Object.assign({}, r), S.p); let g = '', s = '';
    j.fields.forEach(f => { if (f.g !== g) { s += (g ? '</div>' : '') + `<h3>${h(f.g)}</h3><div class="form">`; g = f.g; } const kosong = M.kosong(r[f.x]); s += kolom(f, kosong ? '' : String(r[f.x]), 'k-' + f.x, f.auto && kosong ? v0[f.x] : undefined); });
    $('dlg-isi').innerHTML = s + '</div>'; judulForm(); pesanForm(); $('dlg-prev').disabled = i === 0; $('dlg-next').disabled = i >= rows().length - 1; $('dlg-hapus').textContent = 'Hapus ' + orang();
    if (!dlg.open) dlg.showModal(); $('dlg-isi').scrollTop = 0;
    const el = $('k-' + (fokus || 'x')) || $('k-_nama'); if (el) { el.focus(); if (fokus) el.scrollIntoView({ block:'center' }); }
  }
  function judulForm() { const r = rows()[S.buka]; $('dlg-judul').textContent = `${S.jenis === 'BP21' ? 'Penerima' : 'Pegawai'} ${S.buka + 1}${r._nama ? ': ' + r._nama : ''}`; }
  function pesanForm() {
    const a = S.cek.hasil[S.buka] || [], r = rows()[S.buka], v = S.cek.akhir[S.buka], baru = !J[S.jenis].fields.some(f => f.t !== 'nama' && !M.kosong(r[f.x]));
    $('dlg-isi').querySelectorAll('.isi').forEach(el => {
      const x = el.dataset.k, f = J[S.jenis].f[x], q = baru ? [] : a.map((z, n) => [z, n]).filter(z => z[0].f === x), b = q.some(z => z[0].lv === 'e') ? ' e' : q.some(z => z[0].lv === 'w') ? ' w' : '';
      el.className = 'isi' + b; el.querySelector('.psn').innerHTML = q.map(z => pesanHtml(z[0], S.buka, z[1])).join('');
      const k = $('k-' + x); if (f.auto && M.kosong(r[x])) { const o = v[x]; if (k.tagName === 'SELECT') { const e = (f.t === 'bulan' ? M.BULAN.map((n, i) => [String(i + 1), n]) : f.e).find(z => z[0] === o); k.options[0].textContent = o ? 'Otomatis: ' + (e ? e[f.kodeSaja ? 0 : 1] : o) : 'Pilih'; } else if (k.type === 'text') k.placeholder = o !== '' ? 'Otomatis: ' + (f.t === 'uang' ? angka(o) : f.t === 'tarif' ? o.replace('.', ',') : o) : ''; }
    });
  }
  $('dlg-isi').addEventListener('change', e => {
    const x = e.target.dataset.x; if (!x) return; const f = J[S.jenis].f[x], r = rows()[S.buka];
    r[x] = M.normal(f, e.target.value); if (r._hilang) delete r._hilang[x]; S.ubah = true;
    if (e.target.tagName === 'INPUT' && f.t !== 'tanggal') e.target.value = f.t === 'uang' && /^\d+(\.\d+)?$/.test(r[x]) ? angka(r[x]) : f.t === 'tarif' ? r[x].replace('.', ',') : r[x];
    S.cek = M.periksaSemua(S.jenis, rows(), S.p); pesanForm(); judulForm();
  });
  $('dlg-isi').addEventListener('click', e => { const d = e.target.dataset.betul; if (!d) return; const [i, n] = d.split(',').map(Number), q = S.cek.hasil[i][n]; terapkan(i, q.fix); S.cek = M.periksaSemua(S.jenis, rows(), S.p); const y = $('dlg-isi').scrollTop; bukaForm(i, q.f); $('dlg-isi').scrollTop = y; });
  const tutup = () => dlg.close();
  dlg.addEventListener('close', () => { const r = rows()[S.buka]; if (r && !J[S.jenis].fields.some(f => !M.kosong(r[f.x]))) rows().splice(S.buka, 1); S.buka = -1; segar(); });
  $('dlg-ok').onclick = $('dlg-tutup').onclick = tutup; $('dlg-form').onsubmit = e => { e.preventDefault(); };
  $('dlg-prev').onclick = () => bukaForm(S.buka - 1); $('dlg-next').onclick = () => bukaForm(S.buka + 1);
  $('dlg-hapus').onclick = () => { rows().splice(S.buka, 1); S.buka = -1; S.ubah = true; tutup(); };

  /* ---------- Unduh ---------- */
  function gambarUnduh() {
    const c = S.cek, n = rows().length, siap = n - c.barisSalah, um = c.umum.filter(q => q.lv === 'e'), j = J[S.jenis];
    let s = '';
    if (um.length) s = `<h3>Lengkapi data pemotong dulu</h3><p>${um.map(q => h(q.m)).join(' ')}</p>`;
    else if (!siap) s = `<h3>Belum ada ${orang()} yang siap</h3><p>Klik namanya untuk melihat apa yang perlu diperbaiki.</p>`;
    else {
      s = `<h3>${c.barisSalah ? `${siap} dari ${n} ${orang()} siap diunduh` : 'Semua data siap'}</h3><p>${c.barisSalah ? `${c.barisSalah} ${orang()} yang masih salah tidak akan ikut ke dalam XML. ` : ''}${c.cek ? `Masih ada ${c.cek} hal yang perlu dicek, tetapi tidak menghalangi unduhan. ` : ''}Impor di Coretax lewat menu ${h(j.menu)}.</p><div class="aksi"><button type="button" class="btn" id="buat">${c.barisSalah ? `Buat XML untuk ${siap} ${orang()}` : 'Buat XML'}</button>${siap > 100 ? '<label>Pecah per file <select id="pecah"><option value="0">tidak dipecah</option><option>100</option><option>250</option><option>500</option></select></label>' : ''}</div><div id="berkas" aria-live="polite"></div>`;
    }
    $('unduh').innerHTML = `<div class="unduh">${s}</div>`; if ($('buat')) $('buat').onclick = buat;
  }
  function unduhBlob(isi, nama, tipe) { const url = URL.createObjectURL(new Blob([isi], { type:tipe })), a = document.createElement('a'); a.href = url; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); return url; }
  function buat() {
    const c = S.cek, ok = c.akhir.map((v, i) => i).filter(i => !c.hasil[i].some(q => q.lv === 'e')), per = +(($('pecah') || {}).value || 0) || ok.length, bagian = [];
    for (let i = 0; i < ok.length; i += per) bagian.push(ok.slice(i, i + per));
    const v0 = c.akhir[ok[0]], dasar = `${J[S.jenis].nama}_${S.p.tin}_${v0.TaxPeriodYear}${v0.TaxPeriodMonth ? '-' + String(v0.TaxPeriodMonth).padStart(2, '0') : ''}`;
    // Hasil dibaca ulang oleh pemeriksa XML sebelum diserahkan
    const jadi = bagian.map((b, n) => ({ nama:dasar + (bagian.length > 1 ? `_bagian${n + 1}` : '') + '.xml', xml:M.buatXml(S.jenis, S.p.tin, b.map(i => c.akhir[i])), n:b.length, ix:b }));
    const gagal = jadi.find(b => M.bacaXml(b.xml).masalah.some(q => q.lv === 'e'));
    if (gagal) { $('berkas').innerHTML = '<div class="info e">XML gagal lolos pemeriksaan akhir dan tidak diunduh. Buka tab Cek XML atau laporkan masalah ini.</div>'; return; }
    S.berkas.forEach(b => URL.revokeObjectURL(b.url));
    S.berkas = jadi.map(b => Object.assign(b, { url:URL.createObjectURL(new Blob([b.xml], { type:'application/xml' })) }));
    S.xmlAkhir = { nama:jadi[0].nama, teks:jadi[0].xml, orang:jadi[0].ix.map(i => rows()[i]), jenis:S.jenis };
    if (jadi.length === 1) { const a = document.createElement('a'); a.href = S.berkas[0].url; a.download = jadi[0].nama; document.body.appendChild(a); a.click(); a.remove(); }
    $('berkas').innerHTML = `<div class="info ok"><p><b>${jadi.length === 1 ? 'XML sudah diunduh.' : 'XML siap. Klik setiap file untuk mengunduh.'}</b> Bila Coretax menampilkan error, buka tab Baca error Coretax.</p></div><ul class="berkas">${S.berkas.map(b => `<li><a class="btn mini sekunder" href="${b.url}" download="${h(b.nama)}">${h(b.nama)}</a> ${b.n} ${orang()}</li>`).join('')}</ul>`;
  }

  /* ---------- Excel ---------- */
  const bacaBerkas = (f, cara) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r[cara](f); });
  async function terimaExcel(f) {
    if (!f) return; const P = $('pesan-excel'); P.innerHTML = '<div class="info">Membaca Excel...</div>';
    try {
      if (/\.xml$/i.test(f.name)) { P.innerHTML = ''; keTab('cek'); return terimaXml(f); }
      if (!/\.(xlsx|xlsm)$/i.test(f.name)) throw new Error('jenis');
      const wb = XLSX.read(await bacaBerkas(f, 'readAsArrayBuffer'), { type:'array' }), d = M.bacaExcel(XLSX, wb), ada = d.info.filter(q => q.jumlah);
      if (!d.info.length) { P.innerHTML = '<div class="info e"><p><b>Judul kolom tidak dikenali.</b> Pakai template dari halaman ini atau converter Excel DJP, dan jangan mengubah judul kolomnya.</p></div>'; return; }
      if (!ada.length) { P.innerHTML = '<div class="info w"><p><b>File terbaca, tetapi belum ada data pegawai.</b> Isi mulai baris tepat di bawah judul kolom. Sheet Contoh tidak ikut dibaca.</p></div>'; return; }
      if (Object.values(S.rows).some(r => r.length) && !confirm('Data yang sekarang ada di halaman ini akan diganti dengan isi Excel. Lanjutkan?')) { P.innerHTML = ''; return; }
      Object.keys(S.p).forEach(k => { S.p[k] = ''; }); delete S.p.hilangTin; Object.assign(S.p, d.p); Object.keys(S.rows).forEach(k => { S.rows[k] = d.hasil[k] || []; }); S.ubah = true;
      gantiJenis(ada[0].jenis);
      P.innerHTML = `<div class="info ok"><p><b>${h(f.name)} terbaca:</b> ${ada.map(q => `${q.jumlah} data ${J[q.jenis].nama}`).join(', ')}. ${ada.length > 1 ? 'Setiap jenis menghasilkan XML sendiri, pilih jenisnya di atas.' : ''}</p></div>` + ada.filter(q => q.takAda.length || q.asing.length).map(q => `<div class="info w"><p><b>Periksa judul kolom di sheet ${h(q.sheet)}.</b></p>${q.takAda.length ? `<p>Tidak ditemukan, sehingga dianggap kosong atau 0: ${q.takAda.map(z => h(z.l) + (z.r ? ' (wajib)' : '')).join(', ')}.</p>` : ''}${q.asing.length ? `<p>Judul yang tidak dikenali dan tidak ikut dibaca: ${q.asing.map(h).join(', ')}.</p>` : ''}<p>Kembalikan judulnya seperti template asli, lalu unggah lagi.</p></div>`).join('');
    } catch (e) { console.error(e); P.innerHTML = `<div class="info e"><p><b>File tidak dapat dibaca.</b> ${e.message === 'jenis' ? 'Simpan sebagai .xlsx lalu unggah lagi.' : 'Pastikan file tidak dikunci kata sandi, lalu simpan ulang sebagai .xlsx.'}</p></div>`; }
  }
  $('file-excel').onchange = e => { terimaExcel(e.target.files[0]); e.target.value = ''; };
  $('simpan-excel').onclick = () => {
    const wb = XLSX.utils.book_new(), p = S.p, bk = XLSX.utils.book_append_sheet;
    bk(wb, XLSX.utils.aoa_to_sheet([['NPWP Pemotong', p.tin], ['ID TKU Pemotong', p.nitku], ['Tahun Pajak', p.tahun], ['Masa Pajak (bulan)', p.masa], ['Tanggal Pemotongan', p.tanggal]]), 'Mulai');
    Object.keys(J).forEach(k => { if (!S.rows[k].length) return; const fs = J[k].fields, ws = XLSX.utils.aoa_to_sheet([fs.map(f => f.l)].concat(S.rows[k].map(r => fs.map(f => { const v = r[f.x]; return M.kosong(v) ? null : (/uang|tarif/.test(f.t) || (r._hilang && r._hilang[f.x])) && /^\d+(\.\d+)?$/.test(v) ? +v : String(v); })))); ws['!cols'] = fs.map(f => ({ wch:Math.max(14, f.t === 'nitku' ? 26 : f.t === 'nik' ? 20 : f.l.length) })); bk(wb, ws, J[k].sheet); });
    unduhBlob(XLSX.write(wb, { type:'array', bookType:'xlsx' }), `Data-Bupot-PPh21_${p.tin || 'draf'}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); S.ubah = false;
  };

  /* ---------- Potongan XML ---------- */
  function potongan(u, b, k, sekitar) {
    const L = u.teks.split(/\r\n|\r|\n/); if (b > L.length) return '';
    if (L[b - 1].length > 400) { const t = L[b - 1], a = Math.max(0, (k || 1) - 90); return `<div class="xml"><div class="ini"><span>${b}</span>${a ? '…' : ''}${h(t.slice(a, a + 220))}…</div></div>`; }
    let s = ''; for (let i = Math.max(1, b - sekitar); i <= Math.min(L.length, b + sekitar); i++) s += `<div${i === b ? ' class="ini"' : ''}><span>${i}</span>${h(L[i - 1].replace(/^\t\t/, ''))}</div>`; return `<div class="xml">${s}</div>`;
  }
  const siapa = (d, i, org) => { const r = d.rows[i]; if (!r) return ''; const o = org && org[i]; return `${d.jenis === 'BP21' ? 'Penerima' : 'Pegawai'} ke-${i + 1}${o && o._nama ? ' (' + o._nama + ')' : ''}, NIK ${r.CounterpartTin || 'kosong'}${o && o._asal ? ', Excel baris ' + o._asal.baris : ''}`; };

  /* ---------- Cek XML ---------- */
  async function terimaXml(f) { if (!f) return; const teks = await bacaBerkas(f, 'readAsText'); S.xmlCek = { nama:f.name, teks, d:M.bacaXml(teks) }; S.xmlError = S.xmlCek; S.batasCek = 30; gambarCek(); }
  function gambarCek() {
    const { nama, d } = S.xmlCek, e = d.masalah.filter(q => q.lv === 'e'), w = d.masalah.filter(q => q.lv === 'w'), semua = e.concat(w), j = J[d.jenis];
    let s = `<div class="info ${e.length ? 'e' : w.length ? 'w' : 'ok'}"><p><b>${h(nama)}</b>${j ? `: ${j.nama}, ${d.rows.length} data, ${d.u.jmlBaris} baris.` : '.'} ${e.length ? `Ditemukan ${e.length} kesalahan${w.length ? ` dan ${w.length} hal yang perlu dicek` : ''}.` : w.length ? `Format benar, ada ${w.length} hal yang perlu dicek.` : 'Tidak ditemukan kesalahan.'}</p></div>`;
    if (d.rows.length) s += `<div class="aksi" style="margin-top:12px"><button type="button" class="btn" id="ke-form">${e.length ? 'Perbaiki di sini' : 'Buka datanya untuk diubah'}</button></div>`;
    s += semua.slice(0, S.batasCek).map(q => `<div class="temuan"><h4><span class="cap ${q.lv}">${CAP[q.lv]}</span>${h(q.m)}</h4><p>${h(q.s)}</p><p class="di"><b>Baris ${q.b}</b>${q.i >= 0 ? ' · ' + h(siapa(d, q.i)) : ''}</p>${potongan(d.u, q.b, q.k, 1)}</div>`).join('');
    if (semua.length > S.batasCek) s += `<div class="navbawah"><button type="button" class="btn sekunder" id="cek-lagi">Tampilkan ${Math.min(30, semua.length - S.batasCek)} temuan berikutnya dari ${semua.length}</button></div>`;
    $('hasil-cek').innerHTML = s;
    if ($('cek-lagi')) $('cek-lagi').onclick = () => { S.batasCek += 30; gambarCek(); };
    if ($('ke-form')) $('ke-form').onclick = () => xmlKeForm(d);
  }
  function xmlKeForm(d, i, f, org) {
    if (!org) { // XML dari luar: isi XML menggantikan data jenis yang sama
      if (S.rows[d.jenis].length && !confirm(`Tab Buat XML sudah berisi ${S.rows[d.jenis].length} data ${J[d.jenis].nama}. Ganti dengan isi file XML ini?`)) return;
      S.rows[d.jenis] = d.rows.map(r => Object.assign({}, r)); Object.assign(S.p, { tin:d.tin, nitku:'', tahun:'', masa:'', tanggal:'' }); delete S.p.hilangTin;
      const sama = x => { const v = new Set(d.rows.map(r => r[x])); return v.size === 1 ? [...v][0] : ''; };
      const n = sama('IDPlaceOfBusinessActivity'); S.p.nitku = n && n !== d.tin + '000000' ? n : ''; S.p.tahun = sama('TaxPeriodYear') || ''; S.p.masa = sama('TaxPeriodMonth') || ''; S.p.tanggal = M.isoSah(sama('WithholdingDate') || '') ? sama('WithholdingDate') : ''; S.ubah = true;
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
    if (!a && b) { S.xmlError = Object.assign({ d:M.bacaXml(b.teks) }, b); return gambarSumber(); }
    $('sumber-xml').innerHTML = `${a ? `<span class="cap ok">Dipakai: ${h(a.nama)}</span>` : ''}<label class="btn mini sekunder">${a ? 'Ganti file' : 'Pilih file XML'}<input type="file" id="file-err" accept=".xml,text/xml" class="sembunyi"></label>${b && a && a.teks !== b.teks ? '<button type="button" class="btn mini sekunder" id="pakai-akhir">Pakai XML yang baru dibuat</button>' : ''}`;
    $('file-err').onchange = async e => { const f = e.target.files[0]; if (!f) return; const teks = await bacaBerkas(f, 'readAsText'); S.xmlError = { nama:f.name, teks, d:M.bacaXml(teks) }; if (b && b.teks === teks) S.xmlError.orang = b.orang; gambarSumber(); if ($('teks-error').value.trim()) jelaskan(); };
    if ($('pakai-akhir')) $('pakai-akhir').onclick = () => { S.xmlError = null; gambarSumber(); };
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
        if (q.alasan === 'luar') { s += `<div class="info w">Nomor ${q.b} tidak ada di ${h(X.nama)}, yang berisi ${d.u.jmlBaris} baris dan ${d.rows.length} data. Mungkin file ini bukan file yang diunggah ke Coretax.</div>`; return; }
        if (q.i >= 0) ditunjuk.add(q.i); const v = q.i >= 0 && q.f ? d.rows[q.i][q.f] : q.f === 'TIN' ? d.tin : null;
        const judul = { xml:`Baris ${q.b} di file XML`, data:`Data ke-${q.i + 1}`, nomor:'Nomor yang disebut di pesan' }[q.alasan];
        const m = q.i >= 0 ? d.masalah.filter(z => z.i === q.i) : d.masalah.filter(z => z.lv === 'e' && Math.abs(z.b - q.b) < 3);
        s += `<div class="temuan"><h4>${judul}</h4><p>${q.i >= 0 ? `<b>${h(siapa(d, q.i, X.orang))}</b>` : 'Bagian kepala file, bukan data pegawai.'}${q.f ? `<br>Kolom ${h(M.namaKolom[q.f])}, isinya <b>${h(v || 'kosong')}</b>` : ''}</p>${potongan(d.u, q.b, q.k, 3)}${m.map(z => `<div class="pesan ${z.lv}"><b>Baris ${z.b}: ${h(z.m)}</b>${h(z.s)}</div>`).join('')}${m.some(z => z.lv !== 'i') ? '' : `<p class="di">Format data ini sudah benar menurut pemeriksaan kami. Periksa apakah nilainya sendiri tepat, misalnya NIK terdaftar di Coretax.</p>`}${q.i >= 0 ? `<button type="button" class="betul" data-buka="${tombol.push([q.i, m.some(z => z.f === q.f) ? q.f : (m[0] || {}).f || q.f]) - 1}">Buka dan perbaiki data ini</button>` : ''}</div>`;
      });
      const lain = d.masalah.filter(q => q.lv === 'e' && !(q.i >= 0 && ditunjuk.has(q.i)));
      if (lain.length) s += `<div class="info e"><p><b>${lain.length} kesalahan lain di file ini</b> juga dapat menggagalkan impor. Yang pertama di baris ${lain[0].b}: ${h(lain[0].m)}</p><p><button type="button" class="btn mini sekunder" id="semua-salah">Lihat semuanya</button></p></div>`;
      else if (!r.temuan.length) s += `<div class="info ok">Tidak ada kesalahan format di ${h(X.nama)}. Penyebabnya kemungkinan pada data di Coretax, seperti dijelaskan di atas.</div>`;
    } else if (r.lokasi.length) s += `<div class="info w">Muat file XML di langkah 2 agar baris ${r.lokasi[0].b} dapat ditunjukkan beserta pegawainya.</div>`;
    H.innerHTML = s;
    H.querySelectorAll('[data-buka]').forEach(b => { b.onclick = () => { const [i, f] = tombol[+b.dataset.buka], org = X.orang && S.rows[d.jenis].includes(X.orang[i]) ? X.orang : null; xmlKeForm(d, i, f, org); }; });
    if ($('semua-salah')) $('semua-salah').onclick = () => { S.xmlCek = X; S.batasCek = 30; gambarCek(); keTab('cek'); };
  }
  $('baca-error').onclick = jelaskan;

  /* ---------- Seret dan lepas ---------- */
  [['jatuh-excel', terimaExcel], ['jatuh-xml', terimaXml]].forEach(([id, fn]) => { const el = $(id); el.ondragover = e => { e.preventDefault(); el.classList.add('hover'); }; el.ondragleave = () => el.classList.remove('hover'); el.ondrop = e => { e.preventDefault(); el.classList.remove('hover'); fn(e.dataTransfer.files[0]); }; });
  window.addEventListener('beforeunload', e => { if (S.ubah && Object.values(S.rows).some(r => r.length)) { e.preventDefault(); e.returnValue = ''; } });

  gambarPemotong(); segar();
})();
