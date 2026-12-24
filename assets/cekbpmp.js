/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Tampilan tab Cek BPMP Setahun. Hitungannya ada di rekap.js. */
(function () {
  'use strict';
  const M = window.Mesin, R = window.Rekap, { $, h, angka, bacaBuku, muatCetakan, unduhBlob, bukaSetahun, XLS } = window.Alat, PER = 50;
  const C = { berkas:[], rekap:null, ptkp:{}, isi:'pph', saring:'semua', cari:'', hal:0, jabatan:'' };
  const SARING = { semua:['Semua pegawai', () => true], lewat:['Ada bulan terlewat', o => o.lewat.length], tepi:['Masuk atau berhenti di tengah tahun', o => o.sebelum.length || o.sesudah.length], ptkp:['PTKP belum dipilih', o => !o.ptkp], catatan:['Ada catatan', o => o.catatan.length] };

  const bulanBerkas = d => [...new Set((d.hasil.BPMP || []).map(r => +(r.TaxPeriodMonth || d.p.masa)).filter(m => m >= 1 && m <= 12))].sort((a, b) => a - b);
  /* kotak = bulan yang diklik; kosong bila lewat tombol Impor beberapa bulan sekaligus */
  async function proses(daftar, kotak) {
    if (!daftar.length) return; const P = $('pesan-bpmp'); P.innerHTML = '<div class="info">Membaca Excel...</div>';
    const baru = [], gagal = [], pindah = [];
    for (const f of daftar) {
      try {
        if (!/\.(xlsx|xlsm)$/i.test(f.name)) throw new Error('jenis'); const d = await bacaBuku(f); if (!d.info.length) throw new Error('judul');
        if (kotak && !d.p.masa) d.p.masa = String(kotak); const bl = bulanBerkas(d); if (kotak && bl.length && !bl.includes(kotak)) pindah.push(`${f.name} berisi ${R.rentang(bl)}, jadi dimasukkan ke bulan itu, bukan ${M.BULAN[kotak - 1]}.`);
        baru.push({ nama:f.name, kunci:f.name + '|' + f.size + '|' + f.lastModified, d, bulan:bl });
      } catch (e) { gagal.push(f.name); }
    }
    // File yang sama dibuka lagi menggantikan yang lama
    const calon = C.berkas.filter(b => !baru.some(q => q.kunci === b.kunci)).concat(baru), r = baru.length ? R.susun(calon) : null;
    P.innerHTML = (gagal.length ? `<div class="info e"><p><b>Tidak dapat dibaca: ${gagal.map(h).join(', ')}.</b> Pakai file .xlsx asli dari Coretax atau converter DJP, tanpa mengubah judul kolomnya.</p></div>` : '') + (r && r.salah ? `<div class="info e"><p><b>File belum ditambahkan.</b> ${h(r.salah)}</p></div>` : '');
    if (r && !r.salah) { C.berkas = calon.filter(b => !r.abai.includes(b.nama)); P.innerHTML += (pindah.length ? `<div class="info w">${pindah.map(t => `<p>${h(t)}</p>`).join('')}</div>` : '') + (r.abai.length ? `<div class="info w">Tidak berisi BPMP, jadi tidak ikut dicek: ${r.abai.map(h).join(', ')}.</div>` : ''); pasang(r); }
  }
  const terima = (...daftar) => proses(daftar, 0);
  function pasang(r) { C.rekap = r; if (r) r.orang.forEach(o => { if (C.ptkp[o.nik]) o.ptkp = C.ptkp[o.nik]; }); C.hal = 0; gambarKotak(); gambar(); }
  function gambarKotak() {
    $('kotak-bpmp').innerHTML = M.BULAN.slice(0, C.berkas.some(b => b.bulan.includes(12)) ? 12 : 11).map((n, i) => {
      const m = i + 1, a = C.berkas.map((b, k) => [b, k]).filter(([b]) => b.bulan.includes(m)), j = C.rekap && C.rekap.jumlah[m];
      return `<div class="kotak-bulan${a.length ? ' isi' : ''}" data-kotak="${m}"><b>${n}</b>${a.length ? `<span>${j ? j.n : 0} BPMP</span>${a.map(([b, k]) => `<small title="${h(b.nama)}"><i>${h(b.nama)}</i><button type="button" data-buang="${k}" title="Keluarkan file ini${b.bulan.length > 1 ? ' dari semua bulannya' : ''}" aria-label="Keluarkan ${h(b.nama)}">✕</button></small>`).join('')}` : '<span>belum ada file</span>'}<label>${a.length ? 'Tambah file' : 'Impor file'}<input type="file" accept=".xlsx,.xlsm" multiple class="sembunyi" aria-label="Impor BPMP ${n}"></label></div>`;
    }).join('');
  }
  const kolomBulan = () => Array.from({ length:C.rekap.bulan.includes(12) ? 12 : 11 }, (_, i) => i + 1);
  function isiSel(o, m) {
    const s = o.sel[m]; if (!C.rekap.bulan.includes(m)) return '<td class="nihil" title="File bulan ini belum diimpor">·</td>';
    if (!s) return o.lewat.includes(m) ? '<td class="lewat">Lewat</td>' : m === 12 ? '<td class="nihil">·</td>' : '<td class="tepi" title="Kosong, tetapi bisa jadi belum masuk atau sudah berhenti">?</td>';
    const pph = s.pph === null ? '-' : angka(s.pph), v = C.isi === 'ada' ? s.n > 1 ? s.n + '×' : '✓' : C.isi === 'bruto' ? angka(s.bruto) : C.isi === 'dua' ? `${pph}<small>${angka(s.bruto)}</small>` : pph; return `<td class="${s.n > 1 ? 'dua' : 'ada'}">${v}</td>`;
  }
  const teksTer = o => o.gol.length ? o.gol.join(' / ') : o.ptkpTahu ? M.golTer(o.ptkpTahu) : '?';
  const ringkasPtkp = o => o.pilihan.filter(p => !/^HB/.test(p)).join(', ');
  function ketPtkp(o) {
    if (o.ptkp) { const c = R.cocokkan(o, o.ptkp); return c.beda.length ? `<small class="beda">PPh ${R.rentang(c.beda)} tidak cocok</small>` : c.cocok.length ? `<small class="cocok">✓ cocok, ${c.cocok.length} bulan</small>` : `<small>${o.ptkp === o.ptkpTahu ? 'dari converter DJP' : 'belum ada PPh pembanding'}</small>`; }
    return `<small>${o.gol.length ? 'Mungkin ' + ringkasPtkp(o) : o.dasar ? 'PPh cocok dengan semua PTKP' : 'Belum bisa dicocokkan'}</small>`;
  }
  const opsiPtkp = o => { const op = p => `<option${p === o.ptkp ? ' selected' : ''}>${p}</option>`, lain = R.PTKP.filter(p => !o.pilihan.includes(p)); return `<option value="">Pilih PTKP</option>${lain.length ? `<optgroup label="Cocok dengan PPh">${o.pilihan.map(op).join('')}</optgroup><optgroup label="Tidak cocok">${lain.map(op).join('')}</optgroup>` : o.pilihan.map(op).join('')}`; };

  function gambar() {
    const K = $('hasil-bpmp'), r = C.rekap; if (!r) { K.innerHTML = ''; return; }
    const hitung = k => r.orang.filter(SARING[k][1]).length, belumFile = kolomBulan().filter(m => m < 12 && !r.bulan.includes(m)), I = r.info;
    const pesan = [belumFile.length ? `File ${R.rentang(belumFile)} belum diimpor, jadi bulan itu belum dicek.` : '', I.ganda ? `${I.ganda} BPMP yang sama terbaca dua kali dan dihitung sekali.` : '', I.batal ? `${I.batal} BPMP batal atau tidak valid tidak dihitung.` : '', I.bukanTetap ? `${I.bukanTetap} data bukan pegawai tetap tidak dihitung.` : '', I.tanpaMasa ? `${I.tanpaMasa} data tanpa masa pajak tidak dihitung.` : ''].filter(Boolean);
    K.innerHTML = `<div class="angka-bpmp"><div><b>${r.orang.length}</b>pegawai</div><div class="${hitung('lewat') ? 'e' : 'ok'}"><b>${hitung('lewat')}</b>ada bulan terlewat</div><div class="${hitung('tepi') ? 'w' : 'ok'}"><b>${hitung('tepi')}</b>masuk atau berhenti di tengah tahun</div><div><b>${angka(r.orang.reduce((t, o) => t + o.pph, 0))}</b>jumlah PPh dipotong (Rp)</div></div>
      ${pesan.length ? `<div class="info">${pesan.map(p => `<p>${p}</p>`).join('')}</div>` : ''}
      <div class="alat-bpmp"><label>Tampilkan <select id="saring-bpmp">${Object.keys(SARING).map(k => `<option value="${k}"${k === C.saring ? ' selected' : ''}>${SARING[k][0]} (${hitung(k)})</option>`).join('')}</select></label><label>Isi kolom bulan <select id="isi-bpmp">${[['pph', 'PPh dipotong'], ['bruto', 'Penghasilan bruto'], ['dua', 'PPh dan bruto'], ['ada', 'Ada atau tidak']].map(([k, l]) => `<option value="${k}"${k === C.isi ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>Cari <input id="cari-bpmp" type="search" placeholder="Nama atau NIK" value="${h(C.cari)}"></label></div>
      <div id="ptkp-bpmp"></div>
      <div id="tabel-bpmp"></div>
      <p class="kunci-bpmp"><span class="ada">✓</span> ada <span class="lewat">Lewat</span> kosong di antara dua bulan yang terisi <span class="tepi">?</span> kosong sebelum BPMP pertama atau sesudah BPMP terakhir <span class="dua">2×</span> lebih dari satu BPMP</p>
      <div class="unduh"><h3>Simpan ke Excel versi taxyapper</h3><p>Setiap BPMP masuk ke tab bulannya: nama, NIK, PTKP, jabatan, bruto, dan PPh. Bruto masuk ke kolom Gaji karena BPMP tidak merincinya.</p><div id="lengkapi-bpmp"></div>
        <div class="aksi"><button type="button" class="btn" data-simpan="A1">Simpan, pegawai tetap</button><button type="button" class="btn sekunder" data-simpan="A2">Simpan, PNS/TNI/Polri</button><button type="button" class="btn sekunder" data-lanjut="1">Lanjutkan di tab XML Swasta dan BP21</button></div><div id="pesan-simpan-bpmp" role="status"></div></div>`;
    gambarTabel(); gambarLengkapi();
  }
  function gambarTabel() {
    const r = C.rekap, q = C.cari.trim().toLowerCase(), a = r.orang.filter(o => SARING[C.saring][1](o) && (!q || (o.nama + ' ' + o.nik).toLowerCase().includes(q))), B = kolomBulan(), hal = Math.max(1, Math.ceil(a.length / PER)); C.hal = Math.min(C.hal, hal - 1);
    if (!a.length) { $('tabel-bpmp').innerHTML = '<div class="kosong">Tidak ada pegawai yang sesuai.</div>'; return; }
    const kaki = m => { const j = r.jumlah[m]; return `<td>${!j ? '' : C.isi === 'ada' ? j.n : C.isi === 'dua' ? `${angka(j.pph)}<small>${angka(j.bruto)}</small>` : angka(C.isi === 'bruto' ? j.bruto : j.pph)}</td>`; };
    $('tabel-bpmp').innerHTML = `<div class="gulir"><table class="tbl rekap ${C.isi === 'ada' ? '' : 'lebar'}"><thead><tr class="judul-isi"><th></th><th></th><th></th><th colspan="${B.length}">${{ pph:'PPh dipotong tiap bulan (Rp)', bruto:'Penghasilan bruto tiap bulan (Rp)', dua:'PPh dipotong, dan bruto di bawahnya (Rp)', ada:'BPMP tiap bulan' }[C.isi]}</th><th colspan="2">Setahun</th></tr><tr><th>Pegawai</th><th>TER</th><th title="Keadaan 1 Januari, atau saat mulai bekerja">PTKP awal</th>${B.map(m => `<th>${M.BULAN[m - 1].slice(0, 3)}</th>`).join('')}<th>BPMP</th><th>PPh<small>dan bruto</small></th></tr></thead>
      ${a.slice(C.hal * PER, C.hal * PER + PER).map(o => `<tbody><tr><th scope="row">${o.nama ? `${h(o.nama)}<small>${h(o.nik)}</small>` : h(o.nik || 'NIK kosong')}</th><td class="gol">${teksTer(o)}</td><td class="ter"><select data-orang="${r.orang.indexOf(o)}" aria-label="PTKP awal ${h(o.nama || o.nik)}">${opsiPtkp(o)}</select><span>${ketPtkp(o)}</span></td>${B.map(m => isiSel(o, m)).join('')}<td class="angka">${o.n}</td><td class="angka jumlah"><b>${angka(o.pph)}</b><small>${angka(o.bruto)}</small></td></tr>${o.catatan.length ? `<tr class="cat"><td colspan="${B.length + 5}"><ul>${o.catatan.map(c => `<li class="${c.lv}">${h(c.t)}</li>`).join('')}</ul></td></tr>` : ''}</tbody>`).join('')}
      <tfoot><tr><th scope="row">Jumlah semua</th><td></td><td></td>${B.map(kaki).join('')}<td>${angka(r.orang.reduce((t, o) => t + o.n, 0))}</td><td class="angka jumlah">${angka(r.orang.reduce((t, o) => t + o.pph, 0))}<small>${angka(r.orang.reduce((t, o) => t + o.bruto, 0))}</small></td></tr></tfoot></table></div>
      ${hal > 1 ? `<div class="halaman"><button type="button" class="btn mini sekunder" data-hal="-1"${C.hal ? '' : ' disabled'}>Sebelumnya</button> Halaman ${C.hal + 1} dari ${hal} <button type="button" class="btn mini sekunder" data-hal="1"${C.hal < hal - 1 ? '' : ' disabled'}>Berikutnya</button></div>` : ''}`;
  }
  const satuGol = o => o.gol.length === 1 ? o.gol[0] : '';
  function gambarLengkapi() {
    const r = C.rekap, belum = r.orang.filter(o => !o.ptkp), tanpaJab = r.orang.filter(o => !o.jabatan).length, G = ['A', 'B'].map(g => [g, belum.filter(o => satuGol(o) === g)]).filter(z => z[1].length);
    $('ptkp-bpmp').innerHTML = `${belum.length ? `<div class="info w"><p><b>PTKP ${belum.length} pegawai belum dipilih.</b> PTKP yang satu kelompok TER menghasilkan PPh yang sama, jadi pilih di tabel atau isi sekaligus di sini, lalu ubah yang berbeda. PTKP ini dipakai untuk menghitung BPA1/BPA2.</p>${G.map(([g, a]) => `<div class="isi-gol"><label>${a.length} pegawai TER ${g} <select data-gol="${g}">${a[0].pilihan.filter(p => M.golTer(p) === g).map(p => `<option>${p}</option>`).join('')}</select></label><button type="button" class="btn mini sekunder" data-isi="${g}">Isi semua</button></div>`).join('')}</div>` : ''}`;
    $('lengkapi-bpmp').innerHTML = `${tanpaJab ? `<label class="jab-bpmp">Jabatan untuk ${tanpaJab} pegawai yang jabatannya tidak ada di file <input id="jab-bpmp" value="${h(C.jabatan)}" placeholder="Contoh: Staf. Boleh dikosongkan"></label>` : ''}`;
  }

  async function simpan(k) {
    const P = $('pesan-simpan-bpmp'), r = C.rekap; P.innerHTML = '<div class="info">Menyiapkan Excel...</div>';
    try {
      const c = await muatCetakan(k === 'A1' ? 'tetap' : 'instansi'); await new Promise(z => setTimeout(z, 30));
      const nama = `${k === 'A1' ? 'Pegawai-Tetap' : 'Pegawai-pada-Instansi-Pemerintah'}_${r.p.tin || 'draf'}${r.p.tahun ? '_' + r.p.tahun : ''}.xlsx`, url = unduhBlob(window.TulisExcel.templat(XLSX, c, k === 'A1' ? window.TulisExcel.lembarSetahun(k, R.keTemplate(r, k, C.jabatan)) : window.Instansi.lembar(window.Instansi.dariPns(R.keTemplate(r, k, C.jabatan), pokok())), pokok()).isi, nama, XLS); setTimeout(() => URL.revokeObjectURL(url), 6e4);
      const belum = r.orang.filter(o => !o.ptkp).length, jab = C.jabatan ? 0 : r.orang.filter(o => !o.jabatan).length;
      P.innerHTML = `<div class="info ok"><p><b>${h(nama)} sudah diunduh.</b> ${r.orang.reduce((t, o) => t + o.n, 0)} BPMP tersimpan.${belum ? ` PTKP ${belum} pegawai masih kosong.` : ''}${jab ? ` Jabatan ${jab} pegawai masih kosong.` : ''} ${k === 'A1' ? 'Isi tab Desember dan tab BPA' : 'Semua penghasilan masuk ke bagian DTP dengan status PNS, jadi pilih Campur dan pindahkan angkanya bila ada yang non-DTP. Setelah itu isi tab Desember'}, lalu impor di tab ${k === 'A1' ? 'XML Swasta dan BP21' : 'XML Instansi Pemerintah'}.</p></div>`;
    } catch (e) { console.error(e); P.innerHTML = '<div class="info e">Excel gagal dibuat. Muat ulang halaman ini, lalu coba lagi.</div>'; }
  }
  const pokok = () => Object.assign({ masa:'', tanggal:'' }, C.rekap.p);

  const K = $('kotak-bpmp');
  K.addEventListener('change', e => { proses([...e.target.files], +e.target.closest('[data-kotak]').dataset.kotak); e.target.value = ''; });
  K.addEventListener('click', e => { const b = e.target.closest('[data-buang]'); if (!b) return; C.berkas.splice(+b.dataset.buang, 1); $('pesan-bpmp').innerHTML = ''; pasang(C.berkas.length ? R.susun(C.berkas) : null); });
  const kotakDi = e => e.target.closest('[data-kotak]');
  K.addEventListener('dragover', e => { const k = kotakDi(e); if (k) { e.preventDefault(); k.classList.add('hover'); } });
  K.addEventListener('dragleave', e => { const k = kotakDi(e); if (k && !k.contains(e.relatedTarget)) k.classList.remove('hover'); });
  K.addEventListener('drop', e => { const k = kotakDi(e); if (k) { e.preventDefault(); k.classList.remove('hover'); proses([...e.dataTransfer.files], +k.dataset.kotak); } });
  $('file-bpmp').onchange = e => { terima(...e.target.files); e.target.value = ''; };
  $('hasil-bpmp').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.hal) { C.hal += +d.hal; gambarTabel(); $('tabel-bpmp').scrollIntoView({ block:'start' }); }
    else if (d.isi) { const p = document.querySelector(`[data-gol="${d.isi}"]`).value; C.rekap.orang.forEach(o => { if (!o.ptkp && satuGol(o) === d.isi) o.ptkp = C.ptkp[o.nik] = p; }); gambar(); }
    else if (d.simpan) simpan(d.simpan);
    else if (d.lanjut) bukaSetahun({ A1:R.keTemplate(C.rekap, 'A1', C.jabatan) }, C.rekap.p);
  });
  $('hasil-bpmp').addEventListener('change', e => {
    const t = e.target; if (t.id === 'saring-bpmp') { C.saring = t.value; C.hal = 0; gambarTabel(); } else if (t.id === 'isi-bpmp') { C.isi = t.value; gambarTabel(); }
    else if (t.dataset.orang) { const o = C.rekap.orang[t.dataset.orang]; o.ptkp = t.value; if (t.value) C.ptkp[o.nik] = t.value; else delete C.ptkp[o.nik]; t.parentNode.querySelector('span').innerHTML = ketPtkp(o); gambarLengkapi(); }
  });
  $('hasil-bpmp').addEventListener('input', e => { if (e.target.id === 'cari-bpmp') { C.cari = e.target.value; C.hal = 0; gambarTabel(); } else if (e.target.id === 'jab-bpmp') C.jabatan = e.target.value.trim(); });
  gambarKotak(); window.CekBpmp = { terima };
})();
