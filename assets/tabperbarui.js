/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Tab Update Template: Excel lama masuk, Excel versi terbaru keluar. Hitungannya ada di perbarui.js. */
(function () {
  'use strict';
  const { $, h, angka, bacaBerkas, muatCetakan, unduhBlob, pasangJatuh, keTab, terimaExcel, XLS } = window.Alat, P = window.Perbarui, info = (j, t) => `<div class="info ${j}"><p>${t}</p></div>`, S = { hasil:[], ke:0 };
  $('pb-riwayat').innerHTML = P.RIWAYAT.map(([v, t]) => `<dt>${v}</dt><dd>${h(t)}</dd>`).join('');
  $('pb-kini').textContent = Object.keys(P.NAMA).map(k => `${P.NAMA[k]} ${P.KINI[k]}`).join(', ');

  async function terima(...daftar) {
    if (!daftar.length) return; const K = $('pb-hasil'), ke = ++S.ke; S.hasil = []; const potong = []; K.innerHTML = info('', `Membaca ${daftar.length > 1 ? daftar.length + ' file' : 'Excel'}...`); await new Promise(q => setTimeout(q, 30));
    for (const f of daftar) {
      try {
        if (!/\.(xlsx|xlsm)$/i.test(f.name)) throw Object.assign(new Error('teks'), { teks:'Simpan sebagai .xlsx dulu, lalu masukkan lagi.' });
        const o = await P.ubah(XLSX, XLSX.read(await bacaBerkas(f, 'readAsArrayBuffer'), { type:'array' }), muatCetakan); if (ke !== S.ke) return; potong.push(kartu(f.name, o));
      } catch (e) { if (ke !== S.ke) return; if (e.message !== 'teks') console.error(e); potong.push(info('e', `<b>${h(f.name)} belum bisa diupdate.</b> ${e.message === 'teks' ? h(e.teks) : 'Pastikan file tidak dikunci kata sandi, lalu simpan ulang sebagai .xlsx.'}`)); }
    }
    K.innerHTML = potong.join(''); K.scrollIntoView({ block:'nearest' });
  }
  function kartu(nama, o) {
    const v = o.versi, lama = v.versi || v.kira; if (!o.berkas.length) return info('ok', `<b>${h(nama)} sudah versi terbaru (${h(lama)}).</b> Tidak perlu diupdate.`);
    const beda = o.berkas.some(b => b.beda);
    return `<section class="pb-kartu"><h3>${h(nama)}</h3><p class="pb-versi"><span>${v.versi ? 'Versi' : 'Perkiraan versi'} <b>${h(lama)}</b></span> menjadi <span class="baru">versi <b>${h(o.berkas[0].versi)}</b></span></p>${beda ? info('e', '<b>Ada isian yang berbeda setelah dipindah.</b> Jangan buang file lama. Cocokkan dulu, atau laporkan lewat tab Hubungi saya tanpa mengirim data pegawai.') : ''}<ul class="pb-daftar">${o.berkas.map(b => { const i = S.hasil.push(b) - 1; return `<li><div><b>${h(b.judul)}</b><small>${b.orang ? `${angka(b.orang)} ${b.jenis === 'lain' ? 'penerima' : 'pegawai'}${b.bulan ? `, ${b.bulan} bulan terisi` : ''}. ${b.beda ? `${angka(b.beda)} dari ${angka(b.isian)} isian berbeda.` : `${angka(b.isian)} isian sudah dicocokkan, semuanya sama.`}` : 'Belum ada data pegawai, jadi hasilnya template kosong.'}</small></div><div class="aksi"><button type="button" class="btn" data-unduh="${i}">Unduh Excel versi ${h(b.versi)}</button>${b.orang ? `<button type="button" class="btn sekunder" data-lanjut="${i}">Lanjut buat XML</button>` : ''}</div></li>`; }).join('')}</ul>${o.catatan.length ? `<div class="info w"><p><b>Yang perlu diperhatikan:</b></p><ul>${o.catatan.map(c => `<li>${h(c)}</li>`).join('')}</ul></div>` : ''}</section>`;
  }
  $('pb-hasil').addEventListener('click', e => {
    const d = (e.target.closest('button') || { dataset:{} }).dataset; if (d.unduh !== undefined) { const b = S.hasil[d.unduh], url = unduhBlob(b.isi, b.nama, XLS); setTimeout(() => URL.revokeObjectURL(url), 6e4); }
    if (d.lanjut !== undefined) { const b = S.hasil[d.lanjut], f = new File([b.isi], b.nama, { type:XLS }); if (b.jenis === 'instansi') { keTab('instansi'); window.TabInstansi.terima(f); } else { keTab('buat'); terimaExcel(f); } window.scrollTo(0, 0); }
  });
  $('pb-file').onchange = e => { terima(...e.target.files); e.target.value = ''; }; pasangJatuh('pb-jatuh', terima);

  /* Dipakai kedua tab impor: template lama tetap terbaca, dengan ajakan update. Tidak ditampilkan untuk template yang isinya tidak berubah. */
  let berkasLama = null;
  function catatan(wb, f) {
    let v = null; try { v = P.versi(XLSX, wb); } catch (e) { console.error(e); } if (!v || (!v.usang && !v.lebihBaru) || (v.bentuk === 'lain' && !v.versi)) return '';
    if (v.lebihBaru) return info('w', `<b>Excel ini versi ${h(v.versi)}, lebih baru dari halaman yang terbuka.</b> Muat ulang halaman ini (Ctrl + F5), lalu impor lagi supaya semua kolomnya terbaca.`);
    berkasLama = f; return info('', `<b>Excel ini versi lama (${h(v.versi || v.kira)}) dan tetap bisa dipakai.</b> Mau memakai template versi ${h(P.KINI[v.untuk || 'tetap'])} tanpa mengisi ulang? <button type="button" class="tautan" data-update-lama>Update Excel ini</button>`);
  }
  document.addEventListener('click', e => { if (!e.target.closest('[data-update-lama]') || !berkasLama) return; keTab('perbarui'); window.scrollTo(0, 0); terima(berkasLama); });
  window.TabPerbarui = { terima, catatan, ingat:f => { berkasLama = f; } };
})();
