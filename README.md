# Generator XML Bukti Potong PPh 21

Halaman statis untuk membuat dan memeriksa XML bukti potong PPh 21 (BPA1, BPA2, BPMP, BP21) yang diimpor ke Coretax. Semua data diproses di browser. Bukan aplikasi resmi DJP.

## Menayangkan di GitHub Pages

1. Buat repositori baru, lalu unggah **isi** folder ini (`index.html` harus berada di tingkat teratas).
2. Buka Settings > Pages, pilih Deploy from a branch, branch `main`, folder `/ (root)`.
3. Untuk domain sendiri, isi Custom domain di halaman yang sama, lalu arahkan CNAME domain ke `NAMA-AKUN.github.io`.

Jangan mengunggah Excel atau XML berisi data pegawai ke repositori.

## Isi folder

| File | Kegunaan |
|---|---|
| `index.html` | Halaman utama dan teks panduan |
| `assets/mesin.js` | Definisi kolom, tarif TER, aturan validasi, pembuat XML, kamus error Coretax |
| `assets/app.js`, `assets/gaya.css` | Tampilan |
| `assets/excel.js`, `assets/cetakan/` | Tombol Simpan ke Excel: menulis data ke template kita atau converter DJP |
| `assets/hitung.js` | Penghitung kunjungan GoatCounter; hanya aktif di domain resmi dan tidak membaca data pegawai |
| `assets/rekap.js`, `assets/cekbpmp.js` | Tab Cek BPMP Setahun: menyatukan export eBupot dan converter DJP per NIK, mencari bulan terlewat, mencocokkan TER |
| `assets/xlsx.mini.min.js` | Pembaca Excel SheetJS 0.20.3 (lisensi Apache 2.0) |
| `template/Template-Pegawai-Tetap.xlsx` | Template setahun: tab BPMP per bulan dan tab BPA1 yang menjumlahkannya per NIK |
| `template/Template-Pegawai-pada-Instansi-Pemerintah.xlsx` | Template setahun untuk ASN, TNI, Polri, dan pejabat negara: DTP dan non-DTP, tab Hitung DTP, BPA1, BPA2 |
| `template/Template-PNS-TNI-Polri.xlsx` | Template lama, tidak ditawarkan lagi. Yang sudah diisi tetap bisa diimpor |
| `template/Template-Selain-Pegawai-Tetap.xlsx` | Template BP21 |
| `sumber/definisi.js`, `sumber/buat-template.py` | Membuat ulang template bila kolom berubah |
| `sumber/buat-cetakan.py` | Memperbarui `assets/cetakan/`; jalankan setiap template berubah atau DJP menerbitkan converter baru |
| `uji/uji.js` | Uji otomatis: `node uji/uji.js` |

## Menambah arti error Coretax

Tambahkan satu entri pada `KAMUS_ERROR` di `assets/mesin.js`: `re` pola pesan, `j` judul, `a` arti, `s` daftar solusi. Entri yang lebih khusus diletakkan di atas.

## Hak cipta

© 2026 Andreas Zebua (taxyapper · @tax.in.talk). Repositori ini bukan open source. Situs dan template bebas dipakai, tetapi tidak boleh disalin, dijual, atau diterbitkan ulang tanpa izin. Rincian dan pengecualian untuk karya pihak lain ada di [LICENSE.md](LICENSE.md).
