/* © 2026 Andreas Zebua (taxyapper). Hak cipta dilindungi, lihat LICENSE.md. */
/* Mesin Generator XML PPh 21: definisi kolom, validasi, pembuat XML, pembaca XML, pembaca Excel, pembaca error.
   Tidak menyentuh tampilan dan tidak mengirim data ke mana pun. Dipakai oleh app.js dan oleh uji otomatis di Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Mesin = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TER = {"A":[[5400000,0],[5650000,0.25],[5950000,0.5],[6300000,0.75],[6750000,1],[7500000,1.25],[8550000,1.5],[9650000,1.75],[10050000,2],[10350000,2.25],[10700000,2.5],[11050000,3],[11600000,3.5],[12500000,4],[13750000,5],[15100000,6],[16950000,7],[19750000,8],[24150000,9],[26450000,10],[28000000,11],[30050000,12],[32400000,13],[35400000,14],[39100000,15],[43850000,16],[47800000,17],[51400000,18],[56300000,19],[62200000,20],[68600000,21],[77500000,22],[89000000,23],[103000000,24],[125000000,25],[157000000,26],[206000000,27],[337000000,28],[454000000,29],[550000000,30],[695000000,31],[910000000,32],[1400000000,33],[null,34]],"B":[[6200000,0],[6500000,0.25],[6850000,0.5],[7300000,0.75],[9200000,1],[10750000,1.5],[11250000,2],[11600000,2.5],[12600000,3],[13600000,4],[14950000,5],[16400000,6],[18450000,7],[21850000,8],[26000000,9],[27700000,10],[29350000,11],[31450000,12],[33950000,13],[37100000,14],[41100000,15],[45800000,16],[49500000,17],[53800000,18],[58500000,19],[64000000,20],[71000000,21],[80000000,22],[93000000,23],[109000000,24],[129000000,25],[163000000,26],[211000000,27],[374000000,28],[459000000,29],[555000000,30],[704000000,31],[957000000,32],[1405000000,33],[null,34]],"C":[[6600000,0],[6950000,0.25],[7350000,0.5],[7800000,0.75],[8850000,1],[9800000,1.25],[10950000,1.5],[11200000,1.75],[12050000,2],[12950000,3],[14150000,4],[15550000,5],[17050000,6],[19500000,7],[22700000,8],[26600000,9],[28100000,10],[30100000,11],[32600000,12],[35400000,13],[38900000,14],[43000000,15],[47400000,16],[51200000,17],[55800000,18],[60400000,19],[66700000,20],[74500000,21],[83200000,22],[95600000,23],[110000000,24],[134000000,25],[169000000,26],[221000000,27],[390000000,28],[463000000,29],[561000000,30],[709000000,31],[965000000,32],[1419000000,33],[null,34]]};
  // [kode, nama, deemed %, jenis tarif] dari sheet REF converter BP21 v.4
  const OBJEK21 = [
    ["21-100-35", "Upah Pegawai Tidak Tetap yang Dibayarkan secara Bulanan", 100, "TER"],
    ["21-100-10", "Honorarium atau Imbalan kepada Anggota Dewan Komisaris atau Dewan Pengawas yang Menerima Imbalan secara Tidak Teratur", 100, "TER"],
    ["21-100-27", "Upah Pegawai Tidak Tetap yang Dibayarkan secara Bulanan yang Mendapat Fasilitas di Daerah Tertentu", 100, "TER"],
    ["21-100-07", "Imbalan kepada Tenaga Ahli (Pengacara, Akuntan, Arsitek, Dokter, Konsultan, Notaris, Pejabat Pembuat Akte Tanah, Penilai, Aktuaris)", 50, "PS17"],
    ["21-100-18", "Imbalan kepada Penasihat, Pengajar, Pelatih, Penceramah, Penyuluh, dan Moderator", 50, "PS17"],
    ["21-100-19", "Imbalan kepada Pengarang, Peneliti, Penerjemah", 50, "PS17"],
    ["21-100-20", "Imbalan kepada Pemberi Jasa dalam Segala Bidang", 50, "PS17"],
    ["21-100-21", "Imbalan kepada Agen Iklan", 50, "PS17"],
    ["21-100-22", "Imbalan kepada Pengawas atau Pengelola Proyek", 50, "PS17"],
    ["21-100-23", "Imbalan kepada Pembawa Pesanan atau yang Menemukan Langganan atau yang Menjadi Perantara", 50, "PS17"],
    ["21-100-06", "Imbalan kepada Petugas Penjaja Barang Dagangan", 50, "PS17"],
    ["21-100-05", "Imbalan kepada Agen Asuransi", 50, "PS17"],
    ["21-100-04", "Imbalan kepada Distributor Perusahaan Pemasaran Berjenjang atau Penjualan Langsung dan Kegiatan Sejenis Lainnya", 50, "PS17"],
    ["21-100-30", "Upah Pegawai Tidak Tetap yang Dibayarkan secara Harian, Mingguan, Satuan dan Borongan dengan Penghasilan Bruto lebih dari Rp2.500.000 Sehari", 50, "PS17"],
    ["21-100-31", "Upah Pegawai Tidak Tetap yang Dibayarkan secara Harian, Mingguan, Satuan dan Borongan dengan Penghasilan Bruto lebih dari Rp2.500.000 Sehari yang Mendapat Fasilitas di Daerah Tertentu", 50, "PS17"],
    ["21-100-12", "Uang Manfaat Pensiun atau Penghasilan Sejenisnya yang diambil sebagian oleh Peserta Program Pensiun yang Masih Berstatus sebagai Pegawai", 100, "PS17"],
    ["21-100-36", "Imbalan kepada Peserta Perlombaan dalam Segala Bidang, antara lain Perlombaan Olah Raga, Seni, Ketangkasan, Ilmu Pengetahuan, Teknologi, dan Perlombaan Lainnya", 100, "PS17"],
    ["21-100-14", "Imbalan kepada Peserta Rapat, Konferensi, Sidang, Pertemuan, Kunjungan Kerja, Seminar, Lokakarya, atau Pertunjukan, atau Kegiatan Tertentu Lainnya", 100, "PS17"],
    ["21-100-15", "Imbalan kepada Peserta atau Anggota dalam Suatu Kepanitiaan sebagai Penyelenggara Kegiatan Tertentu", 100, "PS17"],
    ["21-100-16", "Imbalan kepada Peserta Pendidikan, Pelatihan, dan Magang", 100, "PS17"],
    ["21-100-17", "Imbalan kepada Peserta Kegiatan Lainnya", 100, "PS17"],
    ["21-100-25", "Penghasilan berupa Uang Pesangon, Uang Manfaat Pensiun, Tunjangan Hari Tua, atau Jaminan Hari Tua yang Terutang atau Dibayarkan pada Tahun Ketiga dan Tahun-Tahun Berikutnya", 100, "PS17"],
    ["21-100-33", "Imbalan kepada Pemain Musik, Pembawa Acara, Penyanyi, Pelawak, Bintang Film, Bintang Sinetron, Bintang Iklan, Sutradara, Kru Film, Foto Model, Peragawan/Peragawati, Pemain Drama, Penari, Pemahat, Pelukis, Pembuat/Pencipta Konten pada Media yang Dibagikan secara Daring (Influencer, Selebgram, Blogger, Vlogger, dan Sejenis Lainnya), dan Seniman Lainnya", 50, "PS17"],
    ["21-100-34", "Imbalan yang Diterima oleh Olahragawan", 50, "PS17"],
    ["21-100-24", "Upah Pegawai Tidak Tetap yang Dibayarkan secara Harian, Mingguan, Satuan dan Borongan dengan Penghasilan Bruto sampai dengan Rp2.500.000 Sehari", 100, "HARIAN"],
    ["21-100-29", "Upah Pegawai Tidak Tetap yang Dibayarkan secara Harian, Mingguan, Satuan dan Borongan dengan Penghasilan Bruto sampai dengan Rp2.500.000 Sehari yang Mendapat Fasilitas di Daerah Tertentu", 100, "HARIAN"],
    ["21-402-04", "Honor atau Imbalan Lain yang Dibebankan kepada APBN atau APBD yang Diterima oleh PNS Golongan I dan Golongan II, Anggota TNI dan Anggota POLRI Golongan Pangkat Tamtama dan Bintara, dan Pensiunannya", 100, 0],
    ["21-402-02", "Honor atau Imbalan Lain yang Dibebankan kepada APBN atau APBD yang Diterima oleh PNS Golongan III, Anggota TNI dan Anggota POLRI Golongan Pangkat Perwira Pertama, dan Pensiunannya", 100, 5],
    ["21-402-03", "Honor atau Imbalan Lain yang Dibebankan kepada APBN atau APBD yang Diterima oleh Pejabat Negara, PNS Golongan IV, Anggota TNI dan Anggota POLRI Golongan Pangkat Perwira Menengah dan Perwira Tinggi, dan Pensiunannya", 100, 15],
    ["21-401-01", "Uang Pesangon yang Dibayarkan Sekaligus", 100, "PESANGON"],
    ["21-401-02", "Uang Manfaat Pensiun, Tunjangan Hari Tua, atau Jaminan Hari Tua yang Dibayarkan Sekaligus", 100, "PENSIUN"],
    ["21-100-37", "Penghasilan yang Diterima atau Diperoleh Pegawai Tetap di Daerah Tertentu yang Tidak Memenuhi Persyaratan Fasilitas", 100, "TER"]
  ];

  /* ---------- 1. DEFINISI KOLOM ---------- */
  const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const YA = [['No','Tidak'],['Yes','Ya']];
  const WARGA = [['Resident','WNI / dalam negeri'],['Foreign','WNA / asing']];
  const PTKP8 = ['TK/0','TK/1','TK/2','TK/3','K/0','K/1','K/2','K/3'].map(v => [v, v]);
  const PTKP12 = PTKP8.concat(['HB/0','HB/1','HB/2','HB/3'].map(v => [v, v]));
  const STATUS = [['FullYear','Setahun penuh'],['PartialYear','Kurang dari setahun'],['Annualized','Disetahunkan']];
  const FAS_A1 = [['N/A','Tanpa fasilitas'],['DTP','PPh Ditanggung Pemerintah (DTP)'],['ETC','Fasilitas lainnya']];
  const FAS_21 = [['N/A','Tanpa fasilitas'],['TaxExAr21','SKB PPh Pasal 21'],['DTP','PPh Ditanggung Pemerintah (DTP)'],['ETC','Fasilitas lainnya']];
  const OBJ_TETAP = [['21-100-01','Pegawai tetap'],['21-100-02','Penerima pensiun berkala'],['21-100-32','Pegawai tetap, fasilitas daerah tertentu']];
  const DOK = [['Announcement','Pengumuman'],['CommercialInvoice','Surat tagihan / invoice'],['Contract','Kontrak'],['CurrentAccount','Jasa giro'],['Decree','Surat keputusan'],['DeedOfEngagement','Akta perjanjian'],['DeedOfGeneral','Akta RUPS'],['Other','Lainnya'],['OtherFacilityDoc','Dokumen fasilitas lainnya'],['PaymentProof','Bukti pembayaran'],['StatementLetter','Surat pernyataan'],['TaxInvoice','Faktur pajak'],['TaxRegulationDoc','Dokumen perpajakan'],['TradeConfirmation','Trade confirmation']];
  // Ejaan lama yang masih ada di skema converter, dipetakan ke daftar REF versi 4
  const DOK_LAMA = { Announchment:'Announcement', DeedofEngangement:'DeedOfEngagement', DeedofGeneralMeetingStakeholder:'DeedOfGeneral', BankAccountNumber:'CurrentAccount' };

  const F = (x, l, t, o) => Object.assign({ x, l, t }, o || {});
  const nama = F('_nama', 'Nama Pegawai', 'nama', { g:'Pegawai', h:'Hanya untuk memudahkan Anda. Nama tidak ikut masuk ke XML karena Coretax mengambilnya dari NIK.' });
  const uang = (x, l, djp, o) => F(x, l, 'uang', Object.assign({ g:'Penghasilan', djp:[djp], h:'Jumlah dari Bulan Mulai sampai Bulan Selesai, bukan per bulan. Kosong = 0.' }, o || {}));
  const nitku = F('IDPlaceOfBusinessActivity', 'ID TKU Pemotong', 'nitku', { g:'Lainnya', auto:1, djp:['ID TKU','ID TKU Pemotong'], h:'22 digit: NPWP 16 digit + 6 digit nomor unit. Kosong = pusat (akhiran 000000) atau sesuai isian Data Pemotong.' });
  const tgl = F('WithholdingDate', 'Tanggal Pemotongan', 'tanggal', { g:'Lainnya', auto:1, djp:['Tgl Pemotongan','Tanggal Pemotongan'], h:'Tidak boleh lebih awal dari masa pajak bukti potong. Kosong = tanggal di Data Pemotong.' });
  const nik = F('CounterpartTin', 'NIK / NPWP Pegawai', 'nik', { g:'Pegawai', r:1, djp:['NPWP','NPWP/NIK/TIN'], h:'16 digit. Untuk WNI isi NIK yang sudah terdaftar di Coretax.' });
  const ptkp = (x, e, djp) => F(x, 'Status PTKP', 'pilih', { g:'Pegawai', r:1, e, djp:[djp], h:'Keadaan per 1 Januari tahun pajak, atau saat mulai menjadi subjek pajak. TK = tidak kawin, K = kawin, HB = hidup berpisah. Angkanya jumlah tanggungan, paling banyak 3.' });
  const masaA = [
    F('TaxPeriodMonthStart', 'Bulan Mulai', 'bulan', { g:'Masa kerja', r:1, djp:['Masa Pajak Awal'], h:'Bulan pertama menerima penghasilan dari Anda DI TAHUN PAJAK INI, bukan bulan pertama kali diterima kerja. Pegawai lama yang sudah bekerja sejak tahun lalu diisi Januari.' }),
    F('TaxPeriodMonthEnd', 'Bulan Selesai', 'bulan', { g:'Masa kerja', r:1, djp:['Masa Pajak Akhir'], h:'Bulan terakhir menerima penghasilan dari Anda di tahun pajak ini. Desember bila masih bekerja sampai akhir tahun, atau bulan berhenti bila keluar lebih awal.' }),
    F('TaxPeriodYear', 'Tahun Pajak', 'tahun', { g:'Masa kerja', auto:1, h:'Kosong = tahun di Data Pemotong.' })
  ];
  /* Kapan setiap status dipakai (daftar dari eas, 29 Des 2026). Muncul di kolom isian, komentar Excel, dan Panduan */
  const KET_STATUS = [
    ['FullYear', 'Setahun penuh (Full Year)', ['Bekerja penuh Januari sampai Desember.', 'Masa pajak awal dan akhir wajib 1 dan 12.']],
    ['PartialYear', 'Kurang dari setahun (Partial)', ['Resign dan masih menetap di Indonesia.', 'Pindah kerja, ke pemberi kerja lain atau pemberi kerja yang sama.', 'WNI yang baru mulai bekerja di tengah tahun.']],
    ['Annualized', 'Disetahunkan (Annualized)', ['Meninggal dunia.', 'WNI atau WNA yang meninggalkan Indonesia selama-lamanya.', 'WNA yang baru menjadi SPDN di tengah tahun.', 'WNI yang sebelumnya SPLN, lalu menjadi SPDN di tengah tahun karena kembali ke Indonesia.']]
  ];
  const status = F('StatusOfWithholding', 'Status Bukti Potong', 'pilih', { g:'Masa kerja', auto:1, e:STATUS, bantu:KET_STATUS, h:'Kosong = otomatis: Januari sampai Desember menjadi Setahun penuh, selain itu Kurang dari setahun. Disetahunkan harus dipilih sendiri.' });
  const jmlBulan = F('NumberOfMonths', 'Jumlah Bulan Disetahunkan', 'bulat', { g:'Masa kerja', auto:1, djp:['Jumlah Bulan Bekerja'], h:'Diisi hanya bila statusnya Disetahunkan, selain itu 0. Kosong = otomatis.' });
  const kerjaLain = F('WorkForSecondEmployer', 'Bekerja di Lebih dari Satu Pemberi Kerja', 'pilih', { g:'Pegawai', auto:1, e:YA, djp:['Pemberi Kerja Selanjutnya'], h:'Kolom "Pemberi Kerja Selanjutnya" di converter DJP. Bukan pertanyaan apakah pegawai pindah kerja. Kosong = Tidak.' });
  const kode = (e, o) => F('TaxObjectCode', 'Kode Objek Pajak', 'pilih', Object.assign({ g:'Masa kerja', auto:1, e, kodeSaja:1, h:'Kosong = 21-100-01 (pegawai tetap).' }, o || {}));
  const slipLama = F('PrevWhTaxSlip', 'Nomor Bukti Potong Sebelumnya', 'teks', { g:'Lainnya', nil:1, h:'Nomor A1/A2 dari pemberi kerja sebelumnya di tahun yang sama, bila ingin digabung. Boleh kosong.' });
  const pph0 = F('Article21IncomeTax', 'PPh 21 Telah Dipotong', 'uang', { g:'Lainnya', auto:1, djp:['PPh Pasal 21*','PPh Pasal 21 Yang Telah Dipotong'], h:'Petunjuk converter DJP: diisi 0. Coretax menghitungnya sendiri dari BPMP yang sudah terbit.' });
  const paspor = F('CounterpartPassport', 'Nomor Paspor', 'teks', { g:'Pegawai', nil:1, djp:['No. Paspor','Nomor Passport'], h:'Wajib untuk WNA. Untuk WNI harus kosong.' });
  const wn = F('CounterpartOpt', 'Kewarganegaraan', 'pilih', { g:'Pegawai', auto:1, e:WARGA, djp:['WNI/WNA','Status Pegawai'], h:'Kosong = WNI.' });
  const fas = e => F('TaxCertificate', 'Fasilitas Pajak', 'pilih', { g:'Lainnya', auto:1, e, djp:['Fasilitas','Sertifikat/Fasilitas'], h:'Kosong = tanpa fasilitas.' });
  const masaB = [
    F('TaxPeriodMonth', 'Masa Pajak (bulan)', 'bulan', { g:'Masa pajak', auto:1, djp:['Masa Pajak'], h:'Kosong = bulan di Data Pemotong.' }),
    F('TaxPeriodYear', 'Tahun Pajak', 'tahun', { g:'Masa pajak', auto:1, h:'Kosong = tahun di Data Pemotong.' })
  ];
  const iuran = F('PensionContributionJhtThtFee', 'Iuran Pensiun / JHT / THT (dibayar pegawai)', 'uang', { g:'Pengurang', djp:['Iuran Pensiun atau Biaya THT/JHT'], h:'Jumlah selama masa kerja, hanya bagian yang dipotong dari gaji pegawai (misalnya JHT 2% dan JP 1%). Bagian yang dibayar perusahaan tidak diisi di sini. Biaya jabatan tidak perlu diisi, Coretax menghitungnya sendiri.' });
  const zakat = F('Zakat', 'Zakat / Sumbangan Keagamaan Wajib', 'uang', { g:'Pengurang', djp:['Zakat'], h:'Jumlah selama masa kerja, hanya yang dibayarkan melalui pemberi kerja.' });

  const JENIS = {
    A1: { nama:'BPA1', judul:'Bukti potong A1', ket:'Pegawai tetap swasta dan pensiunan, masa pajak terakhir', menu:'eBupot > BPA1', root:'A1Bulk', list:'ListOfA1', rec:'A1', sheet:'A1 Pegawai Swasta', fields:[
      nama, nik, ptkp('TaxExemptOpt', PTKP12, 'Status PTKP'), F('CounterpartPosition','Jabatan','teks',{ g:'Pegawai', r:1, djp:['Posisi'], max:50, h:'Nama jabatan, paling banyak 50 karakter, tanpa simbol khusus seperti &.' }), wn, paspor, kerjaLain,
      ...masaA, status, jmlBulan, kode(OBJ_TETAP),
      uang('SalaryPensionJhtTht','Gaji / Pensiun (total masa kerja)','Gaji',{ r:1, djp:['Gaji','Gaji / Pensiun Setahun'], h:'Jumlah gaji dari Bulan Mulai sampai Bulan Selesai, bukan gaji sebulan. Gaji Rp8 juta selama 12 bulan diisi 96000000.' }), F('GrossUpOpt','PPh Digross-up?','pilih',{ g:'Penghasilan', auto:1, e:YA, djp:['Opsi Gross Up'], h:'Ya = Coretax menghitung sendiri tunjangan PPh-nya. Kosong = Tidak.' }),
      uang('IncomeTaxBenefit','Tunjangan PPh','Tunjangan PPh',{ h:'Diabaikan Coretax bila gross-up = Ya. Kosong = 0.' }), uang('OtherBenefit','Tunjangan Lain dan Lembur','Tunjangan Lainnya / Lembur'), uang('Honorarium','Honorarium','Honorarium'),
      uang('InsurancePaidByEmployer','Premi Asuransi Dibayar Perusahaan','Asuransi',{ h:'Misalnya JKK, JKM, dan BPJS Kesehatan yang dibayar pemberi kerja. Kosong = 0.' }), uang('Natura','Natura / Kenikmatan','Natura',{ h:'Hanya natura yang menjadi objek pajak. Kosong = 0.' }), uang('TantiemBonusThr','Tantiem, Bonus, Gratifikasi, THR','Tantiem, Bonus, Gratifikasi, THR'),
      iuran, zakat, slipLama, fas(FAS_A1), pph0, nitku, tgl],
      urut:'WorkForSecondEmployer TaxPeriodMonthStart TaxPeriodMonthEnd TaxPeriodYear CounterpartOpt CounterpartPassport CounterpartTin TaxExemptOpt StatusOfWithholding CounterpartPosition TaxObjectCode NumberOfMonths SalaryPensionJhtTht GrossUpOpt IncomeTaxBenefit OtherBenefit Honorarium InsurancePaidByEmployer Natura TantiemBonusThr PensionContributionJhtThtFee Zakat PrevWhTaxSlip TaxCertificate Article21IncomeTax IDPlaceOfBusinessActivity WithholdingDate' },
    A2: { nama:'BPA2', judul:'Bukti potong A2', ket:'PNS, TNI, Polri, pejabat negara, dan pensiunannya', menu:'eBupot > BPA2', root:'A2Bulk', list:'ListOfA2', rec:'A2', sheet:'A2 PNS TNI Polri', fields:[
      nama, nik, F('CounterpartNipNrp','NIP / NRP','teks',{ g:'Pegawai', nil:1, digit:1, djp:['NIP/NRP'], h:'NIP 18 digit untuk PNS, NRP untuk TNI/Polri. Boleh kosong.' }), ptkp('TaxExemptOpt', PTKP12, 'Status PTKP'), F('CounterpartPosition','Jabatan','teks',{ g:'Pegawai', nil:1, djp:['Posisi'], max:50, h:'Nama jabatan, paling banyak 50 karakter, tanpa simbol khusus seperti &.' }), F('CounterpartRank','Pangkat / Golongan','teks',{ g:'Pegawai', nil:1, djp:['Pangkat/Golongan'], h:'Boleh kosong.' }), kerjaLain,
      ...masaA, status, jmlBulan, kode(OBJ_TETAP),
      uang('SalaryPensionJhtTht','Gaji Pokok / Pensiun (total masa kerja)','Gaji',{ r:1, djp:['Gaji','Gaji Pokok / Pensiun Setahun'], h:'Jumlah gaji pokok dari Bulan Mulai sampai Bulan Selesai, bukan gaji sebulan.' }), uang('WifeBenefit','Tunjangan Istri / Suami','Tunjangan Istri'), uang('ChildBenefit','Tunjangan Anak','Tunjangan Anak'), uang('IncomeImprovementBenefit','Tunjangan Perbaikan Penghasilan','Tunjangan Perbaikan Penghasilan'), uang('StructuralFunctionalBenefit','Tunjangan Struktural / Fungsional','Tunjangan Struktural / Fungsional'), uang('RiceBenefit','Tunjangan Beras','Tunjangan Beras'), uang('OtherBenefit','Tunjangan Lain-lain','Tunjangan Lain-lain'), uang('OtherRegularIncome','Penghasilan Tetap Lain di Luar Gaji','Penghasilan Tetap dan Teratur Lain Terpisah dari Pemb. Gaji',{ h:'Penghasilan tetap dan teratur yang dibayar terpisah dari gaji, misalnya tunjangan kinerja. Kosong = 0.' }),
      iuran, zakat, slipLama, pph0, nitku, tgl],
      urut:'WorkForSecondEmployer TaxPeriodMonthStart TaxPeriodMonthEnd TaxPeriodYear CounterpartTin CounterpartNipNrp TaxExemptOpt StatusOfWithholding CounterpartPosition CounterpartRank TaxObjectCode NumberOfMonths SalaryPensionJhtTht WifeBenefit ChildBenefit IncomeImprovementBenefit StructuralFunctionalBenefit RiceBenefit OtherBenefit OtherRegularIncome PensionContributionJhtThtFee Zakat PrevWhTaxSlip Article21IncomeTax IDPlaceOfBusinessActivity WithholdingDate' },
    BPMP: { nama:'BPMP', judul:'BPMP bulanan', ket:'Pegawai tetap, setiap bulan selain masa pajak terakhir', menu:'eBupot > BPMP', root:'MmPayrollBulk', list:'ListOfMmPayroll', rec:'MmPayroll', sheet:'BPMP Bulanan', fields:[
      nama, nik, ptkp('StatusTaxExemption', PTKP12, 'Status'), F('Position','Jabatan','teks',{ g:'Pegawai', r:1, djp:['Posisi'], max:50, h:'Nama jabatan, paling banyak 50 karakter, tanpa simbol khusus seperti &.' }), wn, paspor, ...masaB, kode(OBJ_TETAP, { g:'Masa pajak' }),
      F('Gross','Penghasilan Bruto Sebulan','uang',{ g:'Penghasilan', r:1, djp:['Penghasilan Kotor'], h:'Seluruh penghasilan bruto satu bulan ini saja, termasuk THR atau bonus bila dibayar bulan ini.' }),
      F('Rate','Tarif TER (%)','tarif',{ g:'Penghasilan', auto:1, djp:['Tarif'], h:'Tulis angkanya tanpa tanda persen. Kosong = dihitung otomatis dari bruto dan status PTKP.' }), fas(FAS_A1), nitku, tgl],
      urut:'TaxPeriodMonth TaxPeriodYear CounterpartOpt CounterpartPassport CounterpartTin StatusTaxExemption Position TaxCertificate TaxObjectCode Gross Rate IDPlaceOfBusinessActivity WithholdingDate' },
    BP21: { nama:'BP21', judul:'BP21 selain pegawai tetap', ket:'Tenaga ahli, pegawai tidak tetap, pesangon, peserta kegiatan', menu:'eBupot > BP21', root:'Bp21Bulk', list:'ListOfBp21', rec:'Bp21', sheet:'BP21 Bukan Pegawai Tetap', fields:[
      Object.assign({}, nama, { l:'Nama Penerima' }), Object.assign({}, nik, { l:'NIK / NPWP Penerima', g:'Penerima' }), F('IDPlaceOfBusinessActivityOfIncomeRecipient','ID TKU Penerima','nitku',{ g:'Penerima', auto:1, djp:['ID TKU Penerima Penghasilan'], h:'Kosong = NIK/NPWP + 000000.' }), Object.assign({}, ptkp('StatusTaxExemption', PTKP8, 'Status PTKP'), { g:'Penerima' }), ...masaB,
      kode(OBJEK21.map(o => [o[0], o[1]]), { g:'Penghasilan', auto:0, r:1, h:'Pilih sesuai jenis penghasilan. Lihat sheet Kamus.' }),
      F('Gross','Penghasilan Bruto','uang',{ g:'Penghasilan', r:1, djp:['Penghasilan'], h:'Bruto sebelum dikali persentase DPP dan sebelum dipotong pajak.' }), F('Deemed','Persentase DPP (%)','tarif',{ g:'Penghasilan', auto:1, djp:['Deemed'], h:'50 untuk bukan pegawai seperti tenaga ahli, 100 untuk lainnya. Kosong = otomatis menurut kode objek pajak.' }), F('Rate','Tarif (%)','tarif',{ g:'Penghasilan', auto:1, djp:['Tarif'], h:'Tulis angkanya tanpa tanda persen. Kosong = dihitung otomatis menurut kode objek pajak.' }), fas(FAS_21),
      F('Document','Jenis Dokumen','pilih',{ g:'Dokumen', r:1, e:DOK, djp:['Jenis Dok. Referensi'], h:'Dokumen yang menjadi dasar pembayaran.' }), F('DocumentNumber','Nomor Dokumen','teks',{ g:'Dokumen', r:1, digit:1, djp:['Nomor Dok. Referensi'], h:'Nomor yang tertulis di dokumen itu. Untuk Faktur Pajak, isi 16 atau 17 digit nomor serinya.' }), F('DocumentDate','Tanggal Dokumen','tanggal',{ g:'Dokumen', r:1, djp:['Tanggal Dok. Referensi'], h:'Tanggal yang tertulis di dokumen, bukan tanggal pemotongan.' }), nitku, tgl],
      urut:'TaxPeriodMonth TaxPeriodYear CounterpartTin IDPlaceOfBusinessActivityOfIncomeRecipient StatusTaxExemption TaxCertificate TaxObjectCode Gross Deemed Rate Document DocumentNumber DocumentDate IDPlaceOfBusinessActivity WithholdingDate' }
  };
  /* Template setahun pegawai tetap: satu tab per bulan (rincian bruto dan PPh dipotong), lalu tab BPA1/BPA2 yang menjumlahkannya per NIK.
     Di masa terakhirnya, pegawai mendapat A1/A2 dan bukan BPMP (PER-11/PJ/2025).
     rumus:1 = selnya sudah berisi rumus template; angka yang diketik di atas rumus itu dipakai sebagai gantinya.
     hitung:1 = kolom tampilan saja, tidak pernah dibaca. */
  /* Versi template Excel yang ditawarkan sekarang. Naikkan hanya untuk template yang berubah, lalu ikuti langkah di perbarui.js. */
  const VERSI_TEMPLATE = { tetap:'2.9', instansi:'2.9', lain:'2.9' };
  const TAHUNAN = {}, P = n => '_p' + n, TAB_BULAN = BULAN.map((b, i) => i < 11 ? 'BPMP_' + b.slice(0, 3) : 'Desember');
  ['A1', 'A2'].forEach(k => {
    const g = JENIS[k].fields, q = JENIS.BPMP.fields, dari = (d, x, o) => { const f = d.find(z => z.x === x); return f ? [Object.assign({}, f, o || {})] : []; };
    const komponen = g.filter(f => f.g === 'Penghasilan' && f.t === 'uang').map(f => f.x), kurang = ['PensionContributionJhtThtFee', 'Zakat'], pns = k === 'A2', nm = JENIS[k].nama;
    const H = (x, l, gr, h, o) => F(x, l, 'uang', Object.assign({ g:gr, hitung:1, h }, o || {}));
    const tarik = 'Otomatis menjumlahkan tab bulanan untuk NIK ini. Bila bulan-bulan sebelumnya tidak diisi di file ini, ketik jumlah setahunnya di sini.';
    const bulan = { kolom:[
      ...dari(q, '_nama'), ...dari(q, 'CounterpartTin'), ...dari(q, 'StatusTaxExemption', { l:'Status PTKP' }), ...dari(q, 'Position'),
      ...komponen.flatMap(x => dari(g, x)).map((f, i) => Object.assign(f, { r:0, g:'Penghasilan bruto bulan ini', h:i ? 'Jumlah bulan ini saja. Kosong = 0.' : 'Jumlah bulan ini saja. Bila tidak ingin merinci, isi seluruh penghasilan bruto di kolom ini.' }, i ? {} : { l:pns ? 'Gaji Pokok / Pensiun' : 'Gaji / Pensiun' })),
      H('Gross', 'Penghasilan Bruto', 'PPh dipotong bulan ini', 'Jumlah seluruh komponen di sebelah kiri. Angka ini yang masuk ke XML BPMP.', { baca:1 }),
      ...dari(q, 'Rate', { g:'PPh dipotong bulan ini', rumus:1, h:'Dihitung otomatis dari bruto dan PTKP. Ketik sendiri hanya untuk fasilitas "Fasilitas lainnya".' }),
      F('_pph', 'PPh Dipotong', 'uang', { g:'PPh dipotong bulan ini', rumus:1, auto:1, h:'Bruto dikali tarif TER, dibulatkan ke rupiah. Ketik sendiri bila PPh di BPMP yang sudah terbit berbeda. Tidak ikut ke XML karena Coretax menghitungnya sendiri.' }),
      ...kurang.flatMap(x => dari(g, x)).map(f => Object.assign(f, { g:'Pengurang bulan ini', h:'Jumlah bulan ini saja, yang dipotong dari gaji pegawai. Tidak memengaruhi BPMP, tetapi dijumlahkan untuk ' + nm + '.' })),
      ...['CounterpartOpt', 'CounterpartPassport', 'TaxObjectCode', 'TaxCertificate', 'IDPlaceOfBusinessActivity', 'WithholdingDate'].flatMap(x => dari(q, x, { g:'Lainnya' }))
    ] };
    const hit = 'Perhitungan PPh setahun';
    const akhir = { kolom:[
      ...dari(g, '_nama', { rumus:1 }), ...dari(g, 'CounterpartTin'), ...dari(g, 'CounterpartNipNrp'), ...dari(g, 'TaxExemptOpt', { rumus:1, r:0, auto:1, h:'Otomatis dari bulan pertama pegawai ini muncul di tab bulanan, karena PTKP memakai keadaan awal tahun.' }), ...dari(g, 'CounterpartPosition', { rumus:1, r:0, auto:1, h:'Otomatis dari bulan terakhir pegawai ini muncul di tab bulanan.' }), ...dari(g, 'CounterpartRank'),
      ...dari(g, 'TaxPeriodMonthStart', { rumus:1, r:0, auto:1, h:'Otomatis dari bulan pertama pegawai ini muncul di tab bulanan.' }),
      ...dari(g, 'TaxPeriodMonthEnd', { l:'Bulan Terakhir', r:0, auto:1, h:'Kosong = Desember. Isi bila pegawai berhenti, pensiun, atau pindah: 3 berarti terakhir digaji bulan Maret. Di bulan itu pegawai ini mendapat ' + nm + ', bukan BPMP.' }),
      ...dari(g, 'StatusOfWithholding'), ...dari(g, 'NumberOfMonths'),
      ...komponen.flatMap(x => dari(g, x)).map((f, i) => Object.assign(f, { rumus:1, r:0, auto:1, g:'Penghasilan bruto setahun', h:tarik }, i ? {} : { l:pns ? 'Gaji Pokok / Pensiun setahun' : 'Gaji / Pensiun setahun' })),
      ...dari(g, 'GrossUpOpt', { g:'Penghasilan bruto setahun' }), H('_bruto', 'Jumlah Bruto', 'Penghasilan bruto setahun', 'Jumlah seluruh komponen penghasilan.'),
      H('_biaya', 'Biaya Jabatan / Pensiun', 'Pengurang setahun', '5% dari bruto. Biaya jabatan paling banyak Rp500.000 sebulan, biaya pensiun Rp200.000 sebulan.'), ...kurang.flatMap(x => dari(g, x)).map(f => Object.assign(f, { rumus:1, auto:1, g:'Pengurang setahun', h:tarik })),
      H('_neto', 'Penghasilan Neto', hit, 'Bruto dikurangi biaya jabatan, iuran, dan zakat.'), H('_ptkp', 'PTKP', hit, 'Sesuai status PTKP.'), H('_pkp', 'PKP', hit, 'Neto dikurangi PTKP, dibulatkan ke bawah sampai ribuan. Bila statusnya Disetahunkan, netonya disetahunkan dulu.'), H('_setahun', 'PPh Terutang', hit, 'Tarif Pasal 17 atas PKP.'),
      ...BULAN.slice(0, 11).map((b, i) => F(P(i + 1), 'PPh ' + b, 'uang', { g:'PPh yang sudah dipotong lewat BPMP', rumus:1, auto:1, h:'Otomatis dari kolom PPh Dipotong di tab ' + TAB_BULAN[i] + '. Kosong bila ' + b + ' adalah bulan terakhirnya atau sesudahnya.' })),
      F('_lalu', 'Jumlah PPh BPMP Sebelumnya', 'uang', { g:'PPh yang sudah dipotong lewat BPMP', rumus:1, auto:1, h:'Jumlah PPh dari bulan-bulan sebelum bulan terakhir. Bila bulan sebelumnya tidak diisi di file ini, ketik jumlahnya di sini.' }),
      H('_kurang', 'PPh Masa Terakhir', 'PPh yang sudah dipotong lewat BPMP', 'PPh terutang dikurangi jumlah PPh BPMP sebelumnya. Minus berarti lebih potong dan dikembalikan ke pegawai. Hanya untuk mencocokkan, karena angka resminya dihitung Coretax.'),
      ...['WorkForSecondEmployer', 'CounterpartOpt', 'CounterpartPassport', 'TaxObjectCode', 'PrevWhTaxSlip', 'TaxCertificate', 'Article21IncomeTax', 'IDPlaceOfBusinessActivity', 'WithholdingDate'].flatMap(x => dari(g, x, Object.assign({ g:'Lainnya' }, x === 'TaxObjectCode' ? { rumus:1 } : /^CounterpartOpt|Passport|IDPlace/.test(x) ? { auto:1, h:'Kosong = sama dengan tab bulanan.' } : {})))
    ] };
    [bulan, akhir].forEach(j => { j.fields = j.kolom.filter(f => !f.hitung); });
    TAHUNAN[k] = { kode:k, nama:nm, judul:pns ? 'PNS, TNI, Polri' : 'Pegawai tetap', sheet:nm, komponen, kurang, bulan, akhir };
  });
  /* Format dan contoh isian: tampil di atas judul kolom Excel, di petunjuk sel, dan di sheet Keterangan */
  const FORMAT_JENIS = { nama:['Teks bebas','Budi Santoso'], nik:['16 digit angka','3273011205900001'], nitku:['22 digit angka','0012345678901000000000'], uang:['Angka tanpa Rp','5000000'], tarif:['Angka persen, tanpa tanda %','5 untuk 5%'], bulan:['Angka 1-12 (1 = Januari, 12 = Desember)','5 untuk Mei'], tahun:['4 digit angka','2026'], bulat:['Angka 0-12','0'], tanggal:['Tanggal: hari/bulan/tahun','31/12/2026'], teks:['Teks','Staf Keuangan'], pilih:['Pilih dari daftar',''] };
  const FORMAT_KHUSUS = { SalaryPensionJhtTht:['Angka tanpa Rp','96000000'], Rate:['Angka persen, tanpa tanda %','0,25 untuk 0,25%'], Deemed:['Angka persen, tanpa tanda %','50 untuk 50%'], NumberOfMonths:['Angka jumlah bulan (bukan nama bulan)','6 bila disetahunkan, selain itu 0'], Article21IncomeTax:['Angka 0','0'], CounterpartPassport:['Huruf dan angka','X1234567'], CounterpartNipNrp:['Angka tanpa spasi','199005122015031001'], CounterpartRank:['Teks','III/d'], PrevWhTaxSlip:['Nomor persis seperti di bukti potong lama','Salin dari A1/A2 lama'], DocumentNumber:['Nomor dokumen','INV-001/2026'], TaxExemptOpt:['Pilih dari daftar','K/1 = kawin, 1 tanggungan'], StatusTaxExemption:['Pilih dari daftar','K/1 = kawin, 1 tanggungan'] };
  Object.values(JENIS).map(j => j.fields).concat(Object.values(TAHUNAN).flatMap(j => [j.bulan.kolom, j.akhir.kolom])).forEach(d => d.forEach(f => { const k = FORMAT_KHUSUS[f.x] || FORMAT_JENIS[f.t]; f.fmt = k[0]; f.eg = k[1] || (f.kodeSaja ? f.e[0][0] : f.e[0][1]); }));
  Object.values(TAHUNAN).forEach(j => [j.bulan, j.akhir].forEach(t => { t.f = {}; t.kolom.forEach(f => { t.f[f.x] = f; if (t === j.bulan && f.x === 'SalaryPensionJhtTht') f.eg = '8000000'; if (f.x === 'TaxPeriodMonthEnd') f.eg = '3 = berhenti Maret'; }); }));
  Object.keys(JENIS).forEach(k => { const j = JENIS[k]; j.kode = k; j.urut = j.urut.split(' '); j.f = {}; j.fields.forEach(f => { j.f[f.x] = f; }); });

  /* ---------- 2. NORMALISASI ISIAN ---------- */
  const kunci = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, '');
  const kosong = v => v === undefined || v === null || String(v).trim() === '';
  const pad = n => String(n).padStart(2, '0');
  const isoSah = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); if (!m) return false; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; };
  const serialKeIso = n => { const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
  const cariBulan = s => { const k = kunci(s); if (k.length < 3) return 0; const en = { may:5, aug:8, agt:8, oct:10, dec:12 }; const i = BULAN.findIndex(b => b.toLowerCase().startsWith(k.slice(0, 3)) && (k.length <= 3 || b.toLowerCase().startsWith(k) || k.startsWith(b.toLowerCase().slice(0, 3)))); return i >= 0 ? i + 1 : (en[k.slice(0, 3)] || 0); };

  function bacaAngka(raw, tarif) {
    if (typeof raw === 'number') return isFinite(raw) ? String(Math.round(raw * 1e6) / 1e6) : String(raw);
    let s = String(raw).trim().replace(/^rp\.?\s*/i, '').replace(/[\s\u00a0%]/g, '').replace(/,-$/, '');
    if (s === '-') return '0';
    if (!tarif && /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (!tarif && /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(s)) return String(raw).trim();
    s = s.replace(/^(-?)0+(?=\d)/, '$1'); if (s.includes('.')) s = s.replace(/\.?0+$/, '');
    return s;
  }
  function bacaTanggal(raw) {
    if (typeof raw === 'number') return raw > 20000 && raw < 80000 ? serialKeIso(raw) : String(raw);
    const s = String(raw).trim(); let m;
    if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ].*)?$/.exec(s))) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
    if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s))) return m[3] + '-' + pad(m[2]) + '-' + pad(m[1]);
    if ((m = /^(\d{1,2})[\s-]+([A-Za-z]+)[\s-]+(\d{4})$/.exec(s)) && cariBulan(m[2])) return m[3] + '-' + pad(cariBulan(m[2])) + '-' + pad(m[1]);
    return s;
  }
  function normal(f, raw) {
    if (kosong(raw)) return '';
    const s = String(raw).replace(/[\u200b-\u200d\ufeff]/g, '').replace(/\u00a0/g, ' ').trim();
    switch (f.t) {
      case 'nik': case 'nitku': { const t = typeof raw === 'number' ? raw.toLocaleString('en-US', { useGrouping:false, maximumFractionDigits:0 }) : s.replace(/^['`]/, '').replace(/[\s.\-]/g, ''); return t; }
      case 'uang': return bacaAngka(raw, false);
      case 'tarif': return bacaAngka(raw, true);
      case 'tanggal': return bacaTanggal(raw);
      case 'bulan': { const b = cariBulan(s); return b ? String(b) : (/^\d+$/.test(s) ? String(+s) : s); }
      case 'tahun': case 'bulat': return /^\d+(\.0+)?$/.test(s) ? String(parseInt(s, 10)) : s;
      case 'pilih': {
        const k = kunci(s);
        let e = f.e.find(p => p[0] === s) || f.e.find(p => kunci(p[0]) === k || kunci(p[1]) === k || kunci(p[0] + p[1]) === k);
        if (!e && f.kodeSaja) { const m = /(\d{2})\D?(\d{3})\D?(\d{2})/.exec(s); if (m) return m[1] + '-' + m[2] + '-' + m[3]; }
        if (!e && /PTKP/i.test(f.l)) { const m = /^(TK|K|HB)\D*([0-3])$/i.exec(s.replace(/\s/g, '')); if (m) return m[1].toUpperCase() + '/' + m[2]; }
        if (!e && f.e === YA) { if (/^(y|ya|yes|1|true)$/i.test(s)) return 'Yes'; if (/^(t|n|tidak|no|0|false|-)$/i.test(s)) return 'No'; }
        if (!e && f.e === WARGA) { if (k === 'wni') return 'Resident'; if (k === 'wna') return 'Foreign'; }
        if (!e && f.x === 'TaxCertificate') { if (/^(-|na|tidakada)$/.test(s === '-' ? '-' : k)) return 'N/A'; if (k === 'skb') return 'TaxExAr21'; }
        return e ? e[0] : s;
      }
      default: return s.replace(/^'/, '').replace(/\s+/g, ' ');
    }
  }

  /* ---------- 3. ISIAN OTOMATIS ---------- */
  const golTer = p => /^(TK\/[01]|K\/0|HB\/[01])$/.test(p) ? 'A' : /^(TK\/[23]|K\/[12]|HB\/[23])$/.test(p) ? 'B' : /^K\/3$/.test(p) ? 'C' : '';
  const lapis = (tab, n) => tab.find(r => r[0] === null || n <= r[0])[1];
  const tarifTer = (p, bruto) => golTer(p) ? lapis(TER[golTer(p)], bruto) : null;
  const objek21 = k => OBJEK21.find(o => o[0] === k);
  function tarif21(kode, p, dpp) {
    const o = objek21(kode); if (!o) return null;
    if (typeof o[3] === 'number') return o[3];
    if (o[3] === 'TER') return tarifTer(p, dpp);
    if (o[3] === 'PS17') return lapis([[60e6,5],[250e6,15],[500e6,25],[5e9,30],[null,35]], dpp);
    if (o[3] === 'HARIAN') return dpp <= 450000 ? 0 : 0.5;
    if (o[3] === 'PESANGON') return lapis([[50e6,0],[100e6,5],[500e6,15],[null,25]], dpp);
    if (o[3] === 'PENSIUN') return dpp <= 50e6 ? 0 : 5;
    return null;
  }
  /* Tarif yang akan dihasilkan rumus converter DJP; null bila rumusnya tidak dapat menghasilkan tarif yang sama */
  function tarifRumus(jenis, v) {
    if (jenis === 'BPMP') return tarifTer(v.StatusTaxExemption, +v.Gross);
    if (jenis !== 'BP21') return null;
    const o = objek21(v.TaxObjectCode), dpp = +v.Gross * +v.Deemed / 100; if (!o || (o[3] === 'HARIAN' && dpp > 2500000)) return null;
    return tarif21(v.TaxObjectCode, v.StatusTaxExemption, dpp);
  }
  /* Tarif mengikuti isian lain. Dipanggil setiap bruto, PTKP, kode, DPP, atau fasilitas diubah.
     Tarif fasilitas lainnya (ETC) ditentukan sendiri oleh pengguna, jadi tidak disentuh. */
  const PENENTU_TARIF = ['Gross', 'StatusTaxExemption', 'TaxObjectCode', 'TaxCertificate', 'Deemed'];
  function lepasTarif(jenis, r, x) {
    if (!JENIS[jenis].f.Rate || !PENENTU_TARIF.includes(x)) return false;
    if (jenis === 'BP21' && x === 'TaxObjectCode') r.Deemed = '';
    if (r.TaxCertificate !== 'ETC') r.Rate = '';
    return true;
  }
  /* Kelompok TER yang cocok dengan pasangan bruto dan tarif, misalnya dari export SPT Masa */
  const golCocok = (bruto, tarif) => ['A', 'B', 'C'].filter(g => lapis(TER[g], bruto) === tarif);
  const NOL22 = '000000';
  /* Baris mentah + data pemotong menjadi nilai akhir yang akan ditulis ke XML */
  function lengkapi(jenis, r, p) {
    const j = JENIS[jenis], o = {}; p = p || {};
    j.fields.forEach(f => { o[f.x] = kosong(r[f.x]) ? '' : String(r[f.x]); });
    const isi = (x, v) => { if (x in o && o[x] === '' && v !== null && v !== undefined && v !== '') o[x] = String(v); };
    isi('TaxPeriodYear', p.tahun); isi('TaxPeriodMonth', p.masa); isi('WithholdingDate', p.tanggal);
    isi('IDPlaceOfBusinessActivity', p.nitku || (/^\d{16}$/.test(p.tin || '') ? p.tin + NOL22 : ''));
    isi('WorkForSecondEmployer', 'No'); isi('CounterpartOpt', 'Resident'); isi('GrossUpOpt', 'No'); isi('TaxCertificate', 'N/A');
    if (jenis !== 'BP21') isi('TaxObjectCode', '21-100-01');
    if (j.f.StatusOfWithholding) {
      const a = +o.TaxPeriodMonthStart, b = +o.TaxPeriodMonthEnd;
      if (a && b) isi('StatusOfWithholding', a === 1 && b === 12 ? 'FullYear' : 'PartialYear');
      if (o.StatusOfWithholding === 'Annualized') { if (a && b && b >= a) isi('NumberOfMonths', b - a + 1); }
      else if (o.StatusOfWithholding) isi('NumberOfMonths', 0);
    }
    if (jenis === 'BPMP' && +o.Gross > 0) isi('Rate', tarifTer(o.StatusTaxExemption, +o.Gross));
    if (jenis === 'BP21') {
      if (/^\d{16}$/.test(o.CounterpartTin)) isi('IDPlaceOfBusinessActivityOfIncomeRecipient', o.CounterpartTin + NOL22);
      const ob = objek21(o.TaxObjectCode);
      if (ob) isi('Deemed', ob[2]);
      if (o.TaxCertificate === 'TaxExAr21') isi('Rate', 0);
      else if (ob && +o.Gross > 0 && !isNaN(+o.Deemed)) isi('Rate', tarif21(o.TaxObjectCode, o.StatusTaxExemption, +o.Gross * +o.Deemed / 100));
    }
    j.fields.forEach(f => { if (f.t === 'uang' && !f.r) isi(f.x, 0); });
    return o;
  }

  /* ---------- 4. VALIDASI ---------- */
  const rp = n => 'Rp' + Number(n).toLocaleString('id-ID', { maximumFractionDigits:2 });
  const labelPilih = (f, v) => { const e = (f.e || []).find(p => p[0] === v); return e && e[1] !== v ? e[1] + ' (' + v + ')' : v; };
  const NIK_SEMENTARA = '9990000000999000';

  /* v = nilai akhir. ket = { hilang:{kolom:true} } penanda digit yang rusak di Excel.
     Hasil: [{f, lv:'e'|'w'|'i', m, s, fix, aman}]  e = salah, w = perlu dicek, i = catatan */
  function periksa(jenis, v, p, ket) {
    const j = JENIS[jenis], out = []; p = p || {}; ket = ket || {}; const hilang = ket.hilang || {};
    const add = (lv, f, m, s, fix, aman) => out.push({ lv, f, m, s:s || '', fix:fix || null, aman:!!aman });
    const rusak = {};
    j.fields.forEach(f => {
      const x = f.x, s = v[x] === undefined ? '' : v[x];
      if (f.t === 'nama') return;
      const salah = (m, sol, fix, aman) => { rusak[x] = 1; add('e', x, m, sol, fix, aman); };
      if (s === '') {
        if (f.nil) return;
        if (x === 'CounterpartTin' && jenis === 'BPMP' && v.CounterpartOpt === 'Foreign') return add('w', x, 'NIK/NPWP pegawai asing kosong.', 'Skema mengizinkannya, tetapi bukti potong lebih aman bila memakai NPWP pegawai agar masuk ke akun Coretax-nya.');
        const dari = { WithholdingDate:1, TaxPeriodYear:1, TaxPeriodMonth:1, IDPlaceOfBusinessActivity:1 }[x] && !ket.dariXml;
        return salah(f.l + ' belum diisi.', dari ? 'Isi di Data Pemotong agar berlaku untuk semua baris, atau isi khusus di baris ini.' : (f.t === 'pilih' ? 'Pilih salah satu dari daftar.' : f.t === 'uang' ? 'Isi jumlahnya. Bila memang tidak ada, isi 0.' : 'Kolom ini wajib. Kolom kosong membuat Coretax menolak file.'));
      }
      if (hilang[x]) return salah(f.l + ' ' + s + ' kemungkinan rusak karena tersimpan sebagai angka di Excel.', 'Excel hanya menyimpan 15 digit angka, digit ke-16 dan seterusnya berubah menjadi 0. Ketik ulang nomornya dari dokumen asli dengan format sel Teks.', f.t === 'nitku' && x === 'IDPlaceOfBusinessActivity' && /^\d{16}$/.test(p.tin || '') ? { [x]: '' } : f.t === 'nik' ? { [x]: s } : null);
      switch (f.t) {
        case 'nik': {
          if (!/^\d+$/.test(s)) return salah(f.l + ' "' + s + '" berisi huruf atau simbol.', 'Isi angka saja, 16 digit.');
          if (s.length !== 16) return salah(f.l + ' ' + s + ' hanya boleh 16 digit, sekarang ' + s.length + ' digit.', s.length === 15 ? 'NPWP lama 15 digit perlu diawali angka 0. Bila ini NIK, periksa digit yang tertinggal.' : s.length < 15 && s.length > 12 ? 'Angka 0 di depan mungkin hilang karena sel Excel berformat angka. Cocokkan dengan KTP atau kartu NPWP.' : 'Cocokkan dengan KTP atau kartu NPWP.', s.length >= 13 && s.length < 16 ? { [x]: s.padStart(16, '0') } : null);
          if (/^(\d)\1{15}$/.test(s)) return salah('NIK ' + s + ' bukan nomor asli.', 'Isi NIK yang sebenarnya.');
          if (s === NIK_SEMENTARA) return add('w', x, 'Memakai NPWP sementara ' + s + '.', 'Bukti potong bernomor sementara tidak masuk ke akun Coretax pegawai, dan BPMP-nya tidak ikut terhitung di A1. Daftarkan NIK pegawai lalu pakai NIK aslinya.');
          if (s[0] !== '0') { const d = +s.slice(6, 8), b = +s.slice(8, 10); if (!((d >= 1 && d <= 31) || (d >= 41 && d <= 71)) || b < 1 || b > 12) add('w', x, 'Susunan NIK ' + s + ' tidak lazim, mungkin salah ketik.', 'Digit 7 sampai 12 NIK adalah tanggal lahir (tanggal perempuan ditambah 40), tetapi di sini terbaca "' + s.slice(6, 12) + '". Cocokkan dengan KTP.'); }
          if (p.tin && s === p.tin) add('w', x, 'NIK/NPWP penerima sama dengan NPWP pemotong.', 'Pastikan kolomnya tidak tertukar.');
          return;
        }
        case 'nitku': {
          const milik = x === 'IDPlaceOfBusinessActivity' ? p.tin : v.CounterpartTin, baku = /^\d{16}$/.test(milik || '') ? milik + NOL22 : '';
          if (!/^\d{22}$/.test(s)) return salah(f.l + ' harus 22 digit angka, sekarang ' + s.length + ' karakter.', 'Susunannya NPWP 16 digit + 6 digit nomor unit. Kantor pusat memakai 000000. Nomor cabang ada di Coretax, menu Portal Saya > Profil Saya > Tempat Kegiatan Usaha.', baku ? { [x]: baku } : null);
          if (baku && s.slice(0, 16) !== milik) add('w', x, '16 digit awal ' + f.l + ' berbeda dengan ' + (x === 'IDPlaceOfBusinessActivity' ? 'NPWP pemotong' : 'NIK/NPWP penerima') + '.', 'Biasanya harus sama. Cocokkan dengan daftar Tempat Kegiatan Usaha di Coretax.', { [x]: baku });
          return;
        }
        case 'uang': case 'tarif': {
          if (!/^-?\d+(\.\d+)?$/.test(s)) return salah(f.l + ' "' + s + '" bukan angka yang sah.', ket.dariXml ? 'Di dalam XML angka ditulis polos: tanpa Rp, tanpa pemisah ribuan, dan desimal memakai titik. Contoh 15000000 atau 0.25.' : 'Isi angka saja, contoh 15000000.', (() => { const n = normal(f, s); return /^\d+(\.\d+)?$/.test(n) ? { [x]: n } : null; })(), true);
          if (+s < 0) return salah(f.l + ' tidak boleh negatif (' + s + ').', 'Isi 0 atau angka positif.');
          if (x === 'Gross' && +s === 0) return salah('Penghasilan bruto tidak boleh 0.', 'Skema Coretax mewajibkan bruto lebih dari 0. Hapus baris ini bila memang tidak ada pembayaran.');
          // Desimal diterima Coretax (BPMP sudah terbukti berhasil diimpor). Untuk A1/A2 cukup catatan, karena salah hitungnya pernah dilaporkan.
          if (f.t === 'uang' && s.includes('.') && jenis[0] === 'A') add('i', x, f.l + ' memakai desimal (' + s + ').', 'Boleh dibiarkan. Pada Januari 2026 desimal di A1 pernah dilaporkan membuat hitungan Coretax meleset, jadi cocokkan hasilnya atau bulatkan.', { [x]: String(Math.round(+s)) });
          if (f.t === 'tarif' && +s > 100) return salah(f.l + ' ' + s + ' melebihi 100.', 'Tulis persennya saja, misalnya 5 untuk 5% atau 0.25 untuk 0,25%.');
          return;
        }
        case 'bulan': if (!/^\d+$/.test(s) || +s < 1 || +s > 12) salah(f.l + ' "' + s + '" bukan bulan.', 'Isi 1 sampai 12.'); return;
        case 'tahun': if (!/^\d{4}$/.test(s) || +s < 2000 || +s > 2100) salah(f.l + ' "' + s + '" tidak sah.', 'Isi empat digit, contoh 2026.'); else if (+s < 2025) add('w', x, 'Tahun pajak ' + s + ' sebelum Coretax berlaku.', 'Coretax dipakai mulai masa pajak Januari 2025. Masa sebelumnya memakai aplikasi lama.'); return;
        case 'bulat': if (!/^\d+$/.test(s)) salah(f.l + ' "' + s + '" bukan bilangan bulat.', 'Isi 0 sampai 12.'); return;
        case 'tanggal':
          if (!isoSah(s)) { const n = bacaTanggal(s); return salah(f.l + ' "' + s + '" tidak sah.', 'Format di XML adalah tahun-bulan-tanggal, contoh 2026-12-31.', isoSah(n) ? { [x]: n } : null, true); }
          return;
        case 'pilih': {
          if (f.e.some(q => q[0] === s)) return;
          if (x === 'TaxObjectCode' && /^21-\d{3}-\d{2}$/.test(s) && jenis === 'BP21') return add('w', x, 'Kode objek pajak ' + s + ' tidak ada di referensi converter BP21 v.4.', 'Mungkin salah ketik, atau kode baru. Pastikan kode ini tersedia di Coretax, lalu isi persentase DPP dan tarifnya sendiri.');
          if (x === 'Document' && DOK_LAMA[s]) return add('w', x, 'Jenis dokumen "' + s + '" memakai ejaan lama.', 'Referensi converter v.4 memakai "' + DOK_LAMA[s] + '".', { [x]: DOK_LAMA[s] }, true);
          const n = normal(f, s), cocok = f.e.some(q => q[0] === n);
          return salah(f.l + ' "' + s + '" tidak dikenal.', (cocok ? 'Penulisan yang benar: ' + n + '.' : 'Pilihan yang sah: ' + (f.e.length > 14 ? 'lihat Kamus' : f.e.map(q => q[0]).join(', ')) + '.') + (jenis === 'BP21' && /^HB/.test(s) ? ' Skema BP21 tidak menerima status HB.' : ''), cocok ? { [x]: n } : null, true);
        }
        default: {
          if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.test(s)) return salah(f.l + ' berisi karakter tersembunyi.', 'Hapus lalu ketik ulang isinya.', { [x]: s.replace(/[\u0000-\u001f\ufffe\uffff]/g, '') }, true);
          const aneh = s.replace(/[A-Za-z0-9 .,\/()\-_:]/g, '');
          if (aneh) add('w', x, f.l + ' berisi simbol khusus: ' + [...new Set([...aneh])].join(' '), 'Kring Pajak menyebut simbol khusus dapat menggagalkan impor. Lebih aman memakai huruf dan angka biasa.', { [x]: s.replace(/\s*&\s*/g, ' dan ').normalize('NFD').replace(/[^A-Za-z0-9 .,\/()\-_:]/g, '').replace(/\s+/g, ' ').trim() }, true);
          if (f.max && s.length > f.max) add('w', x, f.l + ' terlalu panjang (' + s.length + ' karakter).', 'Usahakan paling banyak ' + f.max + ' karakter.', { [x]: s.slice(0, f.max).trim() }, true);
        }
      }
    });
    const ok = (...a) => a.every(x => !rusak[x] && v[x] !== undefined && v[x] !== '');

    // Tanggal terhadap masa pajak
    const bl = j.f.TaxPeriodMonth ? 'TaxPeriodMonth' : 'TaxPeriodMonthEnd';
    if (ok('WithholdingDate', 'TaxPeriodYear', bl)) {
      const d = v.WithholdingDate, th = +v.TaxPeriodYear, bu = +v[bl], awal = th + '-' + pad(bu) + '-01';
      const akhir = new Date(Date.UTC(th, bu + (jenis[0] === 'A' ? 1 : 0), 0)).toISOString().slice(0, 10), ujung = new Date(Date.UTC(th, bu, 0)).toISOString().slice(0, 10);
      if (d < awal) add('e', 'WithholdingDate', 'Tanggal pemotongan ' + d + ' lebih awal dari masa pajak ' + BULAN[bu - 1] + ' ' + th + '.', 'Petunjuk converter: tanggal pemotongan tidak boleh lebih rendah dari masa/tahun pajak bukti potong.', { WithholdingDate: ujung });
      else if (d > akhir) add('w', 'WithholdingDate', 'Tanggal pemotongan ' + d + ' jauh setelah masa pajak ' + BULAN[bu - 1] + ' ' + th + '.', 'Pastikan bulan dan tahunnya tidak salah ketik.', { WithholdingDate: ujung });
    }
    // Warga negara asing
    if (j.f.CounterpartOpt && ok('CounterpartOpt')) {
      if (v.CounterpartOpt === 'Foreign' && !v.CounterpartPassport) add('e', 'CounterpartPassport', 'Pegawai asing belum memiliki nomor paspor.', 'Isi nomor paspor, atau ubah kewarganegaraan menjadi WNI.');
      if (v.CounterpartOpt === 'Resident' && v.CounterpartPassport) add('w', 'CounterpartPassport', 'Nomor paspor terisi padahal pegawainya WNI.', 'Kosongkan paspor, atau ubah kewarganegaraan menjadi WNA.', { CounterpartPassport: '' });
    }
    if (jenis === 'A1' || jenis === 'A2') {
      if (ok('TaxPeriodMonthStart', 'TaxPeriodMonthEnd')) {
        const a = +v.TaxPeriodMonthStart, b = +v.TaxPeriodMonthEnd, st = v.StatusOfWithholding, n = b - a + 1;
        if (a > b) add('e', 'TaxPeriodMonthEnd', 'Bulan selesai (' + BULAN[b - 1] + ') lebih awal dari bulan mulai (' + BULAN[a - 1] + ').', 'Bukti potong A1/A2 hanya untuk satu tahun pajak. Periksa apakah keduanya tertukar.', { TaxPeriodMonthStart: String(b), TaxPeriodMonthEnd: String(a) });
        else if (ok('StatusOfWithholding')) {
          if (st === 'FullYear' && n !== 12) add('e', 'StatusOfWithholding', 'Status Setahun penuh, tetapi masa kerjanya ' + BULAN[a - 1] + ' sampai ' + BULAN[b - 1] + '.', 'Setahun penuh wajib Januari sampai Desember. Untuk pegawai yang masuk atau keluar di tengah tahun pakai Kurang dari setahun.', { StatusOfWithholding: 'PartialYear', NumberOfMonths: '0' });
          if (st !== 'FullYear' && n === 12) add('w', 'StatusOfWithholding', 'Masa kerja Januari sampai Desember, tetapi statusnya ' + labelPilih(j.f.StatusOfWithholding, st) + '.', 'Masa 12 bulan seharusnya Setahun penuh.', { StatusOfWithholding: 'FullYear', NumberOfMonths: '0' });
          if (ok('NumberOfMonths')) {
            const jb = +v.NumberOfMonths;
            if (st === 'Annualized' && jb < 1) add('e', 'NumberOfMonths', 'Status Disetahunkan, tetapi jumlah bulannya 0.', 'Isi jumlah bulan bekerja, yaitu ' + n + ' bulan.', { NumberOfMonths: String(n) }, true);
            else if (st === 'Annualized' && jb !== n) add('w', 'NumberOfMonths', 'Jumlah bulan ' + jb + ' tidak sama dengan masa kerja (' + n + ' bulan).', 'Samakan dengan masa kerjanya.', { NumberOfMonths: String(n) });
            if (st !== 'Annualized' && jb !== 0) add('e', 'NumberOfMonths', 'Jumlah bulan diisi ' + jb + ' padahal statusnya bukan Disetahunkan.', 'Untuk Setahun penuh dan Kurang dari setahun, petunjuk converter meminta angka 0.', { NumberOfMonths: '0' }, true);
          }
        }
      }
      if (ok('Article21IncomeTax') && +v.Article21IncomeTax > 0) add('e', 'Article21IncomeTax', 'PPh 21 telah dipotong diisi ' + rp(v.Article21IncomeTax) + '.', 'Petunjuk converter A1/A2 meminta kolom ini diisi 0. Coretax mengambil angkanya dari BPMP yang sudah terbit.', { Article21IncomeTax: '0' }, true);
      if (ok('SalaryPensionJhtTht') && +v.SalaryPensionJhtTht === 0) add('w', 'SalaryPensionJhtTht', 'Gaji 0.', 'Periksa apakah gajinya tertinggal.');
      const total = j.fields.filter(f => f.g === 'Penghasilan' && f.t === 'uang').reduce((t, f) => t + (+v[f.x] || 0), 0);
      if (ok('PensionContributionJhtThtFee') && +v.PensionContributionJhtThtFee > total) add('e', 'PensionContributionJhtThtFee', 'Iuran pensiun/JHT lebih besar dari seluruh penghasilan bruto.', 'Periksa kelebihan angka nol.');
      else if (total > 0 && +v.PensionContributionJhtThtFee > total * 0.1) add('w', 'PensionContributionJhtThtFee', 'Iuran pensiun/JHT lebih dari 10% penghasilan bruto.', 'Pastikan hanya bagian yang dibayar pegawai yang diisi.');
      if (v.GrossUpOpt === 'Yes' && +v.IncomeTaxBenefit > 0) add('i', 'IncomeTaxBenefit', 'Gross-up = Ya, sehingga tunjangan PPh ' + rp(v.IncomeTaxBenefit) + ' akan diabaikan Coretax.', 'Tidak perlu diubah. Pilih gross-up = Tidak bila angka tunjangan itu yang ingin dipakai.');
      if (v.PrevWhTaxSlip && v.WorkForSecondEmployer === 'No') add('i', 'PrevWhTaxSlip', 'Nomor bukti potong sebelumnya terisi.', 'Nomor ini harus sah di Coretax agar penghasilan dari pemberi kerja lama dapat digabung.');
      if (jenis === 'A2' && v.TaxObjectCode === '21-100-32') add('w', 'TaxObjectCode', 'Kode 21-100-32 tidak ada di referensi converter A2.', 'Referensi A2 hanya memuat 21-100-01 dan 21-100-02.');
    }
    if (jenis === 'BPMP') {
      if (ok('TaxPeriodMonth') && +v.TaxPeriodMonth === 12) add('w', 'TaxPeriodMonth', 'BPMP dibuat untuk masa Desember.', 'Untuk pegawai yang masih bekerja sampai Desember, masa pajak terakhir memakai A1 atau A2, bukan BPMP.');
      if (ok('Gross', 'StatusTaxExemption', 'Rate') && v.TaxCertificate !== 'ETC') {
        const t = tarifTer(v.StatusTaxExemption, +v.Gross);
        if (t !== null && t !== +v.Rate) add('e', 'Rate', 'Tarif ' + v.Rate + '% tidak sesuai TER.', 'Bruto ' + rp(v.Gross) + ' dengan PTKP ' + v.StatusTaxExemption + ' masuk TER ' + golTer(v.StatusTaxExemption) + ', tarifnya ' + t + '%.', { Rate: String(t) }, true);
      }
    }
    if (jenis === 'BP21' && !rusak.TaxObjectCode) {
      const o = objek21(v.TaxObjectCode);
      if (o && v.TaxCertificate !== 'ETC') {
        if (ok('Deemed') && +v.Deemed !== o[2]) add('e', 'Deemed', 'Persentase DPP ' + v.Deemed + '% tidak sesuai kode ' + o[0] + '.', 'Referensi DJP untuk kode ini ' + o[2] + '%.', { Deemed: String(o[2]) }, true);
        if (ok('Gross', 'Deemed', 'Rate')) {
          const dpp = +v.Gross * +v.Deemed / 100, t = v.TaxCertificate === 'TaxExAr21' ? 0 : tarif21(o[0], v.StatusTaxExemption, dpp);
          if (t !== null && t !== +v.Rate) add(v.TaxCertificate === 'TaxExAr21' ? 'w' : 'e', 'Rate', 'Tarif ' + v.Rate + '% tidak sesuai kode ' + o[0] + '.', v.TaxCertificate === 'TaxExAr21' ? 'Penerima memakai SKB, tarifnya 0%.' : 'DPP ' + rp(dpp) + ' menurut referensi DJP memakai tarif ' + t + '%.', { Rate: String(t) }, true);
          if (o[3] === 'HARIAN' && +v.Gross > 2500000) add('w', 'TaxObjectCode', 'Bruto ' + rp(v.Gross) + ' melebihi Rp2.500.000 untuk kode ' + o[0] + '.', 'Bila itu upah sehari, pakai ' + (o[0] === '21-100-24' ? '21-100-30' : '21-100-31') + '.');
          const batas = { PS17:60e6, PESANGON:100e6 }[o[3]];
          if (batas && dpp > batas && +v.Rate > 0) add('w', 'Rate', 'DPP ' + rp(dpp) + ' melewati lebih dari satu lapisan tarif.', 'Converter DJP hanya memuat satu angka tarif, yaitu lapisan tertinggi (' + v.Rate + '%). Setelah impor, cocokkan PPh hasil Coretax dengan hitungan berlapis Anda sebelum menerbitkan.');
        }
      }
      if (v.Document === 'TaxInvoice' && ok('DocumentNumber') && !/^\d{16,17}$/.test(v.DocumentNumber.replace(/[.\-]/g, ''))) add('e', 'DocumentNumber', 'Dokumen Faktur Pajak, tetapi nomor "' + v.DocumentNumber + '" bukan nomor faktur pajak.', 'Isi 16 atau 17 digit nomor seri faktur, atau pilih jenis dokumen lain.');
    }
    return out;
  }

  /* Validasi seluruh daftar. Setiap hasil diberi nomor baris data (mulai 0). */
  function periksaSemua(jenis, rows, p, opsi) {
    opsi = opsi || {}; const j = JENIS[jenis], umum = [], hasil = [], akhir = [], lihat = {};
    const tin = p.tin || '';
    if (!tin) umum.push({ lv:'e', f:'TIN', m:'NPWP pemotong belum diisi.', s:'Isi NPWP 16 digit yang sama dengan NPWP saat login Coretax.' });
    else if (p.hilangTin) umum.push({ lv:'e', f:'TIN', m:'NPWP pemotong ' + tin + ' kemungkinan rusak karena tersimpan sebagai angka di Excel.', s:'Ketik ulang NPWP 16 digit.' });
    else if (!/^\d{16}$/.test(tin)) umum.push({ lv:'e', f:'TIN', m:'NPWP pemotong harus 16 digit angka, sekarang ' + tin.length + ' karakter.', s:tin.length === 15 ? 'NPWP lama 15 digit milik badan diawali angka 0 menjadi 0' + tin + '.' : 'Cocokkan dengan NPWP saat login Coretax.', fix:/^\d{15}$/.test(tin) ? { TIN:'0' + tin } : null });
    if (!rows.length) umum.push({ lv:'e', f:'', m:'Belum ada data pegawai.', s:'Tambah baris secara manual atau buka file Excel.' });
    rows.forEach((r, i) => {
      const v = opsi.apaAdanya ? r : lengkapi(jenis, r, p); akhir.push(v);
      const a = periksa(jenis, v, p, { hilang:r._hilang, dariXml:opsi.apaAdanya });
      if (r._cek && jenis === 'BPMP') a.push(...r._cek); else if (r._cek && r._cekUntuk === r.SalaryPensionJhtTht + '|' + r.TaxPeriodMonthStart + '|' + r.TaxPeriodMonthEnd) a.push(...r._cek);
      // Statusnya dipilihkan situs, sedangkan Disetahunkan tidak bisa ditebak dari masa kerja. Pengingat hilang setelah pengguna memilih sendiri
      if (j.f.StatusOfWithholding && !opsi.apaAdanya && kosong(r.StatusOfWithholding) && v.StatusOfWithholding === 'PartialYear' && +v.TaxPeriodMonthEnd >= +v.TaxPeriodMonthStart) {
        const x = +v.TaxPeriodMonthStart, y = +v.TaxPeriodMonthEnd, sebab = [...(y < 12 ? ['meninggal dunia', 'meninggalkan Indonesia selama-lamanya'] : []), ...(x > 1 ? ['WNA yang baru menjadi SPDN', 'WNI yang kembali ke Indonesia dan menjadi SPDN lagi'] : [])];
        a.push({ lv:'w', f:'StatusOfWithholding', m:`Masa kerja ${x === y ? BULAN[x - 1] + ' saja' : BULAN[x - 1] + ' sampai ' + BULAN[y - 1]}, jadi statusnya otomatis Kurang dari setahun (Partial).`, s:`Pilih Disetahunkan (Annualized) bila pegawainya ${sebab.slice(0, -1).join(', ')} atau ${sebab[sebab.length - 1]}. Bila bukan, pilih Kurang dari setahun supaya pengingat ini hilang.`, fix:{ StatusOfWithholding:'PartialYear' } });
      }
      if (jenis === 'BPMP' && r._spt && r._spt.tarif !== '' && r._spt.bruto === r.Gross && v.TaxCertificate !== 'ETC') {
        const g = golCocok(+r.Gross, +r._spt.tarif), pilihan = PTKP12.map(q => q[0]).filter(q => g.includes(golTer(q))).join(', '), pt = v.StatusTaxExemption, q = a.find(z => z.f === 'StatusTaxExemption' && z.lv === 'e');
        if (g.length && g.length < 3 && !pt && q) q.s = 'Tidak tercantum di export SPT Masa. Tarifnya di sana ' + r._spt.tarif.replace('.', ',') + '%, jadi kemungkinannya: ' + pilihan + '.';
        else if (g.length && pt && golTer(pt) && !g.includes(golTer(pt))) a.push({ lv:'w', f:'StatusTaxExemption', m:'PTKP ' + pt + ' tidak cocok dengan tarif di SPT Masa.', s:'Dengan bruto yang sama, tarif di SPT Masa ' + r._spt.tarif.replace('.', ',') + '%. Tarif itu untuk PTKP: ' + pilihan + '.', fix:null });
      }
      const kd = [v.CounterpartTin || v.CounterpartPassport, v.TaxPeriodYear, v.TaxPeriodMonth || v.TaxPeriodMonthStart + '-' + v.TaxPeriodMonthEnd, v.TaxObjectCode, v.DocumentNumber || '', jenis === 'BP21' ? v.Gross + v.WithholdingDate : '', r._bagian ? r._bagian + v.Gross : ''].join('|');
      if (v.CounterpartTin && v.CounterpartTin !== NIK_SEMENTARA) { if (kd in lihat) a.push({ lv:'w', f:'CounterpartTin', m:'Data ganda dengan pegawai nomor ' + (lihat[kd] + 1) + ' (NIK, masa, dan kode objek sama' + (r._bagian ? ', brutonya juga sama' : '') + ').', s:'Hapus salah satunya agar bukti potong tidak terbit dua kali.', fix:null }); else lihat[kd] = i; }
      hasil.push(a);
    });
    const hitung = lv => hasil.reduce((n, a) => n + a.filter(q => q.lv === lv).length, 0) + umum.filter(q => q.lv === lv).length;
    return { umum, hasil, akhir, salah:hitung('e'), cek:hitung('w'), catatan:hitung('i'), barisSalah:hasil.filter(a => a.some(q => q.lv === 'e')).length };
  }

  /* ---------- 5. MEMBUAT XML ---------- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function buatXml(jenis, tin, akhir) {
    const j = JENIS[jenis], L = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', '<' + j.root + ' xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">', '\t<TIN>' + esc(tin) + '</TIN>', '\t<' + j.list + '>'];
    akhir.forEach(v => {
      L.push('\t\t<' + j.rec + '>');
      j.urut.forEach(x => { const f = j.f[x], s = v[x]; const nil = f.nil || (x === 'CounterpartTin' && jenis === 'BPMP'); L.push('\t\t\t' + (s === '' && nil ? '<' + x + ' xsi:nil="true"/>' : '<' + x + '>' + esc(s) + '</' + x + '>')); });
      L.push('\t\t</' + j.rec + '>');
    });
    L.push('\t</' + j.list + '>', '</' + j.root + '>');
    return L.join('\r\n');
  }
  /* Nomor baris XML untuk pegawai ke-i (mulai 0) pada file buatan generator ini */
  const barisXml = (jenis, i, x) => { const j = JENIS[jenis]; return 5 + i * (j.urut.length + 2) + (x ? 1 + j.urut.indexOf(x) : 0); };

  /* ---------- 6. MEMBACA XML ---------- */
  const unesc = s => s.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/gi, (m, e) => ({ lt:'<', gt:'>', amp:'&', quot:'"', apos:"'" })[e.toLowerCase()] || (e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : m));
  function urai(teks) {
    const awalBaris = [0]; for (let i = 0; i < teks.length; i++) if (teks[i] === '\n' || (teks[i] === '\r' && teks[i + 1] !== '\n')) awalBaris.push(i + 1);
    const pos = o => { let a = 0, b = awalBaris.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (awalBaris[m] <= o) a = m; else b = m - 1; } return { b:a + 1, k:o - awalBaris[a] + 1 }; };
    const err = [], akar = { n:'#', anak:[], t:'' }, tumpuk = [akar];
    const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^>]*>|<(\/?)([A-Za-z_][\w:.\-]*)((?:\s+[^<>"']*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
    let m, akhir = 0;
    const teksAntara = (a, b) => {
      const s = teks.slice(a, b), kini = tumpuk[tumpuk.length - 1]; if (!s) return;
      const amp = s.search(/&(?!(?:lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);)/); if (amp >= 0) err.push({ o:a + amp, kode:'amp', m:'Tanda & ditulis langsung di dalam XML.', s:'Ganti & dengan kata "dan", atau tulis &amp;.' });
      const lt = s.indexOf('<'); if (lt >= 0) err.push({ o:a + lt, kode:'lt', m:'Ada tanda < yang bukan bagian dari tag, atau tag yang rusak.', s:'Periksa tag di baris ini, mungkin kurang tanda > atau ada spasi di dalam nama tag.' });
      const ctl = s.search(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/); if (ctl >= 0) err.push({ o:a + ctl, kode:'ctl', m:'Ada karakter tersembunyi yang tidak sah.', s:'Hapus isi kolom ini lalu ketik ulang.' });
      if (kini === akar) { if (s.replace(/^\ufeff/, '').trim()) err.push({ o:a + s.search(/[^\s\ufeff]/), kode:'luar', m:'Ada teks di luar struktur XML: "' + s.trim().slice(0, 30) + '".', s:'Hapus teks tersebut. Baris pertama file harus langsung <?xml ...?>.' }); }
      else kini.t += unesc(s);
    };
    while ((m = re.exec(teks))) {
      teksAntara(akhir, m.index); akhir = re.lastIndex;
      const kini = tumpuk[tumpuk.length - 1];
      if (m[1] !== undefined) { kini.t += m[1]; continue; }
      if (!m[3]) continue;
      if (m[2]) {
        if (kini !== akar && kini.n === m[3]) { kini.tutup = m.index; kini.akhir = re.lastIndex; tumpuk.pop(); }
        else {
          const di = tumpuk.map(q => q.n).lastIndexOf(m[3]);
          if (di > 0) { err.push({ o:kini.o, kode:'tag', m:'Tag <' + kini.n + '> tidak ditutup sebelum </' + m[3] + '>.', s:'Tambahkan </' + kini.n + '> di akhir isinya, dan pastikan ejaan serta huruf besar kecilnya sama.' }); while (tumpuk.length > di) { const q = tumpuk.pop(); q.akhir = q.akhir || re.lastIndex; q.tutup = q.tutup || m.index; } }
          else if (kini !== akar && !kini.anak.length) { err.push({ o:kini.o, kode:'tag', m:'Tag <' + kini.n + '> ditutup dengan </' + m[3] + '>.', s:'Tag penutupnya harus </' + kini.n + '>, sama persis termasuk huruf besar kecilnya.' }); kini.tutup = m.index; kini.akhir = re.lastIndex; tumpuk.pop(); }
          else err.push({ o:m.index, kode:'tag', m:'Tag penutup </' + m[3] + '> tidak punya pasangan pembuka.', s:'Hapus tag ini atau perbaiki ejaannya.' });
        }
      } else {
        const q = { n:m[3], attr:m[4] || '', o:m.index, isi:re.lastIndex, anak:[], t:'', nil:/\bnil\s*=\s*["'](true|1)["']/.test(m[4] || ''), induk:kini };
        kini.anak.push(q); if (m[5]) { q.akhir = q.tutup = re.lastIndex; q.kosong = true; } else tumpuk.push(q);
      }
    }
    teksAntara(akhir, teks.length);
    if (tumpuk.length > 1) { const q = tumpuk[tumpuk.length - 1]; err.push({ o:q.o, kode:'putus', m:'File terpotong: tag <' + q.n + '> tidak pernah ditutup.', s:'Kemungkinan file tidak tersalin utuh. Buat ulang XML-nya.' }); while (tumpuk.length > 1) { const z = tumpuk.pop(); z.akhir = z.akhir || teks.length; z.tutup = z.tutup || teks.length; } }
    err.forEach(e => Object.assign(e, pos(e.o)));
    return { akar, err, pos, awalBaris, teks, jmlBaris:awalBaris.length };
  }
  const lokal = n => n.replace(/^.*:/, '');

  /* Membaca XML bupot: struktur diperiksa terhadap urutan XSD DJP, isinya terhadap aturan yang sama dengan generator */
  function bacaXml(teks) {
    const u = urai(teks), masalah = u.err.map(e => ({ lv:'e', b:e.b, k:e.k, m:e.m, s:e.s, i:-1, f:'' }));
    const add = (lv, o, m, s, i, f) => { const q = u.pos(o); masalah.push({ lv, b:q.b, k:q.k, m, s, i:i === undefined ? -1 : i, f:f || '' }); };
    const hasil = { u, masalah, jenis:null, tin:'', rows:[], rek:[] };
    if (/^\ufeff?\s+<\?xml/.test(teks)) add('e', 0, 'Ada spasi atau baris kosong sebelum <?xml.', 'Deklarasi <?xml harus tepat di baris 1 kolom 1.');
    const r = u.akar.anak[0]; if (!r) { if (!masalah.length) add('e', 0, 'Isi file bukan XML.', 'Pastikan yang dipilih file berakhiran .xml, bukan Excel yang diganti namanya.'); return hasil; }
    const kd = Object.keys(JENIS).find(k => JENIS[k].root === lokal(r.n)) || Object.keys(JENIS).find(k => JENIS[k].root.toLowerCase() === lokal(r.n).toLowerCase());
    if (!kd) { add('e', r.o, 'Elemen utama <' + r.n + '> bukan format bukti potong PPh 21.', 'Yang dikenali: A1Bulk (BPA1), A2Bulk (BPA2), MmPayrollBulk (BPMP), dan Bp21Bulk (BP21).'); return hasil; }
    const j = JENIS[kd]; hasil.jenis = kd;
    if (lokal(r.n) !== j.root) add('e', r.o, 'Ejaan <' + r.n + '> harus persis <' + j.root + '>.', 'XML membedakan huruf besar dan kecil.');
    const tin = r.anak.find(q => q.n === 'TIN'), list = r.anak.find(q => q.n === j.list);
    if (!tin) add('e', r.o, 'Tag <TIN> (NPWP pemotong) tidak ada.', 'Letakkan <TIN> tepat sebelum <' + j.list + '>.'); else hasil.tin = tin.t.trim();
    if (!list) { add('e', r.o, 'Tag <' + j.list + '> tidak ada.', 'Struktur file rusak. Buat ulang XML-nya.'); return hasil; }
    if (tin && tin.o > list.o) add('e', tin.o, '<TIN> harus berada sebelum <' + j.list + '>.', 'Pindahkan ke atas.');
    r.anak.forEach(q => { if (q !== tin && q !== list) add('e', q.o, 'Tag <' + q.n + '> tidak dikenal di sini.', 'Hapus tag ini.'); });
    list.anak.forEach(q => {
      if (q.n !== j.rec) return add('e', q.o, 'Tag <' + q.n + '> tidak dikenal, seharusnya <' + j.rec + '>.', 'Perbaiki ejaannya.');
      const i = hasil.rek.length, row = {}, peta = {}; let terakhir = -1;
      j.fields.forEach(f => { row[f.x] = ''; });
      q.anak.forEach(c => {
        const x = c.n, ix = j.urut.indexOf(x);
        if (ix < 0) { const mirip = j.urut.find(z => z.toLowerCase() === x.toLowerCase()); return add('e', c.o, 'Tag <' + x + '> tidak dikenal di ' + j.nama + '.', mirip ? 'Ejaan yang benar: <' + mirip + '>. Huruf besar dan kecil harus sama persis.' : 'Hapus tag ini, atau periksa apakah file ini tercampur dengan jenis bukti potong lain.', i); }
        if (peta[x]) return add('e', c.o, 'Tag <' + x + '> muncul dua kali.', 'Hapus salah satunya.', i, x);
        peta[x] = c; row[x] = c.t.trim();
        if (ix < terakhir) add('e', c.o, 'Urutan <' + x + '> salah.', 'Kolom harus urut sesuai skema. <' + x + '> ditulis setelah <' + (j.urut[ix - 1] || j.rec) + '>.', i, x); else terakhir = ix;
        if (c.anak.length) add('e', c.o, '<' + x + '> tidak boleh berisi tag lain.', 'Periksa tag penutupnya.', i, x);
        const nil = j.f[x].nil || (x === 'CounterpartTin' && kd === 'BPMP') || x === 'DocumentDate';
        if (c.nil && !nil) add('e', c.o, '<' + x + '> tidak boleh dikosongkan (xsi:nil).', 'Isi nilainya.', i, x);
        if (c.nil && c.t.trim()) add('e', c.o, '<' + x + '> ditandai kosong (xsi:nil) tetapi ada isinya.', 'Hapus xsi:nil="true" atau hapus isinya.', i, x);
      });
      j.urut.forEach((x, n) => { if (!peta[x]) add('e', q.o, 'Tag <' + x + '> (' + j.f[x].l + ') tidak ada.', 'Tambahkan setelah <' + (j.urut[n - 1] || j.rec) + '>.' + (j.f[x].nil ? ' Bila kosong, tulis <' + x + ' xsi:nil="true"/>.' : ''), i, x); });
      hasil.rek.push({ node:q, peta }); hasil.rows.push(row);
    });
    if (!hasil.rows.length) add('e', list.o, 'Tidak ada satu pun data di dalam <' + j.list + '>.', 'Isi minimal satu pegawai.');
    const c = periksaSemua(kd, hasil.rows, { tin:hasil.tin }, { apaAdanya:true });
    c.umum.forEach(e => { if (e.f === 'TIN' && tin) add(e.lv, tin.o, e.m, e.s, -1, 'TIN'); });
    c.hasil.forEach((a, i) => a.forEach(e => { const k = hasil.rek[i], n = k.peta[e.f]; if (!n && e.f && j.urut.includes(e.f) && hasil.rows[i][e.f] === '') return; const q = u.pos(n ? n.o : k.node.o); masalah.push(Object.assign({}, e, { i, b:q.b, k:q.k })); }));
    masalah.sort((a, b) => a.b - b.b || a.k - b.k);
    return hasil;
  }

  /* ---------- 7. MEMBACA EXCEL ---------- */
  const alias = {}; Object.keys(JENIS).forEach(k => { const a = alias[k] = {}; JENIS[k].fields.forEach(f => (f.djp || []).concat(f.dulu || []).forEach(d => { a[kunci(d)] = f.x; })); JENIS[k].fields.forEach(f => { a[kunci(f.x)] = f.x; a[kunci(f.l)] = f.x; }); });
  const KEPALA = { npwppemotong:'tin', idtkupemotong:'nitku', tahunpajak:'tahun', masapajakbulan:'masa', masapajak:'masa', tanggalpemotongan:'tanggal' };
  const hurufKolom = n => { let s = ''; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
  /* Letak kolom di sheet DATA converter DJP (sama dengan assets/cetakan, dijaga oleh uji) */
  const LETAK_DJP = {
    A1:{ sheet:'DATA', awal:4, kolom:'WorkForSecondEmployer TaxPeriodMonthStart TaxPeriodMonthEnd TaxPeriodYear CounterpartOpt CounterpartPassport CounterpartTin TaxExemptOpt CounterpartPosition TaxObjectCode StatusOfWithholding NumberOfMonths SalaryPensionJhtTht GrossUpOpt IncomeTaxBenefit OtherBenefit Honorarium InsurancePaidByEmployer Natura TantiemBonusThr PensionContributionJhtThtFee Zakat PrevWhTaxSlip TaxCertificate Article21IncomeTax IDPlaceOfBusinessActivity WithholdingDate' },
    A2:{ sheet:'DATA', awal:4, kolom:'WorkForSecondEmployer TaxPeriodMonthStart TaxPeriodMonthEnd TaxPeriodYear CounterpartTin CounterpartNipNrp TaxExemptOpt CounterpartPosition CounterpartRank TaxObjectCode StatusOfWithholding NumberOfMonths SalaryPensionJhtTht WifeBenefit ChildBenefit IncomeImprovementBenefit StructuralFunctionalBenefit RiceBenefit OtherBenefit OtherRegularIncome PensionContributionJhtThtFee Zakat PrevWhTaxSlip Article21IncomeTax IDPlaceOfBusinessActivity WithholdingDate' },
    BPMP:{ sheet:'DATA', awal:5, kolom:'TaxPeriodMonth TaxPeriodYear CounterpartOpt CounterpartTin CounterpartPassport StatusTaxExemption Position TaxCertificate TaxObjectCode Gross Rate IDPlaceOfBusinessActivity WithholdingDate' },
    BP21:{ sheet:'DATA', awal:4, kolom:'TaxPeriodMonth TaxPeriodYear CounterpartTin IDPlaceOfBusinessActivityOfIncomeRecipient StatusTaxExemption TaxCertificate TaxObjectCode Gross Deemed Rate Document DocumentNumber DocumentDate IDPlaceOfBusinessActivity WithholdingDate' }
  };
  Object.values(LETAK_DJP).forEach(q => { q.kolom = q.kolom.split(' ').reduce((o, x, i) => { o[x] = hurufKolom(i + 2); return o; }, {}); });

  /* Digit ke-16 dan seterusnya hilang bila nomor tersimpan sebagai angka */
  function ambilSel(row, hilang, f, q) {
    const x = f.x; row[x] = normal(f, q.v);
    if (q.t === 'n' && ((f.t === 'nik' && row[x].length === 16 && /0$/.test(row[x])) || (f.t === 'nitku' && row[x].length > 16) || (f.digit && row[x].length > 15))) { row[x] = f.t === 'teks' ? q.v.toLocaleString('en-US', { useGrouping:false }) : row[x]; hilang[x] = true; }
  }

  /* Export daftar bukti potong dari SPT Masa PPh 21 di Coretax. Tidak memuat PTKP, jabatan, masa pajak, dan dokumen. */
  const SPT = { niknpwp:'nik', nama:'nama', nomorbuktipotong:'slip', kodeobjekpajak:'kode', penghasilanbrutorp:'bruto', penghasilanbruto:'bruto', tarifpajak:'tarif', fasilitasperpajakan:'fas', negara:'negara', idtempatkegiatanusaha:'nitku', status:'status' };
  function bacaSpt(sel, rg) {
    for (let r = rg.s.r; r <= Math.min(rg.e.r, 15); r++) {
      const k = {}; for (let c = rg.s.c; c <= rg.e.c; c++) { const q = sel(r, c); if (!q || q.t !== 's') continue; const n = kunci(q.v), x = SPT[n] || (/^tanggalbuktipemotongan/.test(n) ? 'tgl' : ''); if (x && !(x in k)) k[x] = c; }
      if (['nik', 'slip', 'kode', 'bruto'].every(x => x in k)) return { r, k };
    }
    return null;
  }
  function isiSpt(sel, rg, letak, sn, hasil, p) {
    const n = {}, nitku = new Set(), tgl = new Set(), semua = []; let batal = 0;
    for (let r = letak.r + 1; r <= rg.e.r; r++) {
      const q = x => { const c = x in letak.k ? sel(r, letak.k[x]) : null; return c && c.t !== 'e' && !kosong(c.v) ? c : null; }, teks = x => q(x) ? String(q(x).v).trim() : '';
      const m = /(\d{2})\D?(\d{3})\D?(\d{2})/.exec(teks('kode')); if (!q('nik') || !m) continue; // baris jumlah atau kosong
      if (/batal|cancel|dihapus/i.test(teks('status'))) { batal++; continue; }
      const kode = m[1] + '-' + m[2] + '-' + m[3], jenis = OBJ_TETAP.some(o => o[0] === kode) ? 'BPMP' : 'BP21', f = JENIS[jenis].f, row = {}, hilang = {}, isi = (x, dari) => { const c = q(dari); if (c) ambilSel(row, hilang, f[x], c); };
      isi('_nama', 'nama'); isi('CounterpartTin', 'nik'); row.TaxObjectCode = kode; isi('Gross', 'bruto'); isi('TaxCertificate', 'fas'); isi('IDPlaceOfBusinessActivity', 'nitku'); isi('WithholdingDate', 'tgl');
      if (/^tanpafasilitas/.test(kunci(row.TaxCertificate))) row.TaxCertificate = 'N/A';
      if (jenis === 'BPMP' && teks('negara') && !/^(-|id|idn|indonesia)$/i.test(teks('negara'))) row.CounterpartOpt = 'Foreign';
      const t = q('tarif') ? normal({ t:'tarif' }, q('tarif').v) : '';
      row._spt = { slip:teks('slip'), tarif:t, bruto:row.Gross };
      if (row.TaxCertificate === 'ETC' && t) row.Rate = t;
      if (Object.keys(hilang).length) row._hilang = hilang;
      const kol = {}; Object.entries({ _nama:'nama', CounterpartTin:'nik', TaxObjectCode:'kode', Gross:'bruto', Rate:'tarif', TaxCertificate:'fas', IDPlaceOfBusinessActivity:'nitku', WithholdingDate:'tgl' }).forEach(([x, d]) => { if (d in letak.k) kol[x] = hurufKolom(letak.k[d] + 1); });
      row._asal = { sheet:sn, baris:r + 1, kolom:kol };
      nitku.add(row.IDPlaceOfBusinessActivity || ''); tgl.add(row.WithholdingDate || ''); semua.push(row); (hasil[jenis] = hasil[jenis] || []).push(row); n[jenis] = (n[jenis] || 0) + 1;
    }
    // Nilai yang sama di semua baris dipindah ke Data pemotong agar cukup diubah sekali
    const a = [...nitku][0] || '', tin = new Set([...nitku].map(z => z.slice(0, 16)));
    if (tin.size === 1 && /^\d{16}$/.test([...tin][0]) && !semua.some(z => z._hilang && z._hilang.IDPlaceOfBusinessActivity)) { p.tin = [...tin][0]; if (nitku.size === 1) { p.nitku = a === p.tin + NOL22 ? '' : a; semua.forEach(z => { delete z.IDPlaceOfBusinessActivity; }); } }
    if (tgl.size === 1 && isoSah([...tgl][0])) { p.tanggal = [...tgl][0]; p.tahun = p.tanggal.slice(0, 4); semua.forEach(z => { delete z.WithholdingDate; }); }
    return { sheet:sn, spt:true, jumlah:semua.length, batal, per:n };
  }

  /* Export daftar BPMP dari menu eBupot (Sudah Terbit). Memuat bulan dan PPh, tetapi tidak memuat PTKP dan jabatan. */
  const EBUPOT = { masapajakbulan:'TaxPeriodMonth', masapajaktahun:'TaxPeriodYear', nomorpemotongan:'_slip', status:'_status', nitkunomoridentitassubunitorganisasi:'IDPlaceOfBusinessActivity', kodeobjekpajak:'TaxObjectCode', nomoridentitaswp:'CounterpartTin', nama:'_nama', dasarpengenaanpajakrp:'Gross', pajakpenghasilanrp:'_pph', fasilitaspajak:'TaxCertificate' };
  function bacaEbupot(sel, rg) {
    for (let r = rg.s.r; r <= Math.min(rg.e.r, 15); r++) {
      const k = {}; for (let c = rg.s.c; c <= rg.e.c; c++) { const q = sel(r, c), x = q && q.t === 's' && EBUPOT[kunci(q.v)]; if (x && !(x in k)) k[x] = c; }
      if (['TaxPeriodMonth', '_slip', 'CounterpartTin', 'Gross', '_pph'].every(x => x in k)) return { r, k };
    }
    return null;
  }
  function isiEbupot(sel, rg, letak, sn, hasil, p) {
    const f = Object.assign({}, JENIS.BPMP.f, { _pph:{ x:'_pph', t:'uang' }, _slip:{ x:'_slip', t:'teks' }, _status:{ x:'_status', t:'teks' } }), kolom = {}, tin = new Set(); let batal = 0, bukanTetap = 0, jumlah = 0;
    Object.keys(letak.k).forEach(x => { kolom[x] = hurufKolom(letak.k[x] + 1); });
    for (let r = letak.r + 1; r <= rg.e.r; r++) {
      const row = {}, hilang = {}; Object.keys(letak.k).forEach(x => { const q = sel(r, letak.k[x]); if (q && q.t !== 'e' && !kosong(q.v)) ambilSel(row, hilang, f[x], q); });
      if (!row.CounterpartTin && !row._slip) continue;
      if (/batal|cancel|hapus|delete|^diganti|(tidak|in) ?valid/i.test(row._status || '')) { batal++; continue; }
      if (row.TaxObjectCode && !OBJ_TETAP.some(o => o[0] === row.TaxObjectCode)) { bukanTetap++; continue; }
      if (/^tanpafasilitas/.test(kunci(row.TaxCertificate))) row.TaxCertificate = 'N/A';
      if (Object.keys(hilang).length) row._hilang = hilang; row._asal = { sheet:sn, baris:r + 1, kolom };
      if (/^\d{22}$/.test(row.IDPlaceOfBusinessActivity || '')) tin.add(row.IDPlaceOfBusinessActivity.slice(0, 16)); (hasil.BPMP = hasil.BPMP || []).push(row); jumlah++;
    }
    if (tin.size === 1) p.tin = [...tin][0];
    return { sheet:sn, ebupot:true, jumlah, batal, bukanTetap };
  }

  /* Pasangkan data XML dengan baris Excel: NIK dulu, lalu urutannya bila NIK muncul beberapa kali atau tidak ada */
  function pasangExcel(d, baris) {
    const per = {}, pakai = new Set(), hasil = new Array(d.rows.length).fill(null);
    baris.forEach((r, i) => { const n = r.CounterpartTin; if (n) (per[n] = per[n] || []).push(i); });
    d.rows.forEach((r, i) => { const k = (per[r.CounterpartTin] || []).filter(z => !pakai.has(z)); if (!k.length) return; const z = k.find(y => +baris[y].Gross === +r.Gross && r.Gross !== undefined) ; const y = z === undefined ? k[0] : z; pakai.add(y); hasil[i] = baris[y]; });
    if (baris.length === d.rows.length) d.rows.forEach((r, i) => { if (!hasil[i] && !pakai.has(i)) { pakai.add(i); hasil[i] = baris[i]; } });
    return hasil;
  }

  /* ---------- 7b. HITUNGAN PPh DAN TEMPLATE SETAHUN ---------- */
  const bulat = n => Math.round(n), PTKP_RP = {}; PTKP12.forEach(([p]) => { PTKP_RP[p] = 54e6 + (p[0] === 'K' ? 45e5 : 0) + 45e5 * p.slice(-1); });
  const PASAL17 = [[60e6, 5], [250e6, 15], [500e6, 25], [5e9, 30], [Infinity, 35]];
  const pasal17 = pkp => { let t = 0, b = 0; PASAL17.forEach(([a, r]) => { if (pkp > b) t += (Math.min(pkp, a) - b) * r / 100; b = a; }); return bulat(t); };
  /* PPh dipotong satu bukti potong bulanan. v = hasil lengkapi() */
  const pphBulan = (v, ketik) => !kosong(ketik) && !isNaN(+ketik) ? +ketik : kosong(v.Rate) || isNaN(+v.Rate) || isNaN(+v.Gross) ? null : bulat(+(+v.Gross * (v.Deemed === undefined ? 100 : +v.Deemed) / 100 * +v.Rate / 100).toFixed(4));
  /* PPh setahun A1/A2 sebagai pembanding. null bila datanya belum cukup atau PPh-nya digross-up (dihitung Coretax) */
  function pphSetahun(k, v, lalu) {
    const a = +v.TaxPeriodMonthStart, b = +v.TaxPeriodMonthEnd, n = b - a + 1; if (v.GrossUpOpt === 'Yes' || !(v.TaxExemptOpt in PTKP_RP) || !(a >= 1 && b <= 12 && n > 0)) return null;
    const bruto = TAHUNAN[k].komponen.reduce((t, x) => t + (+v[x] || 0), 0), biaya = bulat(Math.min(bruto * 0.05, n * (v.TaxObjectCode === '21-100-02' ? 2e5 : 5e5))), neto = bruto - biaya - (+v.PensionContributionJhtThtFee || 0) - (+v.Zakat || 0), disetahunkan = v.StatusOfWithholding === 'Annualized';
    const pkp = Math.floor(+(Math.max(0, (disetahunkan ? neto * 12 / n : neto) - PTKP_RP[v.TaxExemptOpt]) / 1000).toFixed(6)) * 1000, setahun = bulat(pasal17(pkp) * (disetahunkan ? n / 12 : 1)), ada = !kosong(lalu);
    return { bruto, biaya, neto, ptkp:PTKP_RP[v.TaxExemptOpt], pkp, setahun, lalu:ada ? +lalu : null, kurang:ada ? setahun - lalu : null };
  }

  const isiAda = v => !kosong(v) && !(/^-?[\d.]+$/.test(v) && +v === 0);
  const akhirBulan = (th, m) => new Date(Date.UTC(+th, +m, 0)).toISOString().slice(0, 10);
  const bulanSah = v => /^\d+$/.test(v) && +v >= 1 && +v <= 12;
  const tahunBaru = () => ({ bulan:Object.fromEntries(BULAN.map((_, i) => [i + 1, []])), akhir:[], lewati:{} });
  const jumlahkan = (k, r) => { const a = TAHUNAN[k].komponen.filter(x => !kosong(r[x])); if (a.some(x => isNaN(+r[x]))) return r[a.find(x => isNaN(+r[x]))]; return a.length ? String(+a.reduce((t, x) => t + +r[x], 0).toFixed(2)) : ''; };
  const bulanTerakhir = r => kosong(r.TaxPeriodMonthEnd) ? 12 : bulanSah(r.TaxPeriodMonthEnd) ? +r.TaxPeriodMonthEnd : 0; // 0 = salah tulis, ditampilkan sebagai A1/A2 agar terlihat
  /* Satu masa: siapa mendapat BPMP, siapa mendapat A1/A2, dan siapa yang bulan lalu ada tetapi bulan ini belum */
  function pilah(k, t, m) {
    const henti = {}, a = [], ada = new Set(); t.akhir.forEach(r => { const e = bulanTerakhir(r); if (r.CounterpartTin && !(r.CounterpartTin in henti)) henti[r.CounterpartTin] = e; if (e === m || !e) { a.push([r, r.CounterpartTin]); ada.add(r.CounterpartTin); } });
    const bpmp = t.bulan[m].filter(r => { const n = r.CounterpartTin; if (m === 12 && !(n && n in henti && henti[n] && henti[n] < 12)) { if (!n || !ada.has(n)) { a.push([null, n, r]); if (n) ada.add(n); } return false; } return !(n && ada.has(n)); });
    const kini = new Set(t.bulan[m].map(r => r.CounterpartTin)), belum = m > 1 ? t.bulan[m - 1].filter(r => r.CounterpartTin && !kini.has(r.CounterpartTin) && !(henti[r.CounterpartTin] <= m)) : [];
    return { bpmp, a:a.filter(z => !t.lewati[z[1] + '|' + m]), belum, henti };
  }
  const jumlahMasa = (tahunan, m) => { const n = { BPMP:0, A1:0, A2:0 }; Object.keys(tahunan).forEach(k => { const q = pilah(k, tahunan[k], m); n.BPMP += q.bpmp.length; n[k] += q.a.length; }); return n; };
  const daftarBulan = a => a.map(i => BULAN[i - 1]).join(', ');
  /* Baris BPMP yang dikembalikan adalah baris tab bulanannya sendiri, jadi suntingannya langsung tersimpan di sana.
     Baris A1/A2 adalah hasil penjumlahan; suntingannya dikembalikan lewat serap(). */
  function turunkan(tahunan, m) {
    const hasil = { BPMP:[], A1:[], A2:[] }, belum = [];
    Object.keys(tahunan).forEach(k => {
      const t = tahunan[k], q = pilah(k, t, m), per = {}, T = TAHUNAN[k]; belum.push(...q.belum);
      q.bpmp.forEach(r => { r.Gross = jumlahkan(k, r); r.TaxPeriodMonth = String(m); r._jenisInduk = k; const e = q.henti[r.CounterpartTin]; r._cek = e && e < m ? [{ lv:'w', f:'CounterpartTin', m:'Di tab ' + T.nama + ' bulan terakhirnya ' + BULAN[e - 1] + ', tetapi masih ada penghasilan di ' + BULAN[m - 1] + '.', s:'Perbaiki Bulan Terakhir di tab ' + T.nama + ', atau hapus pegawai ini dari ' + BULAN[m - 1] + '.', fix:null }] : null; hasil.BPMP.push(r); });
      if (!q.a.length) return;
      for (let i = 1; i <= 12; i++) t.bulan[i].forEach(r => { if (r.CounterpartTin) ((per[r.CounterpartTin] = per[r.CounterpartTin] || {})[i] = per[r.CounterpartTin][i] || []).push(r); });
      q.a.forEach(([a, n, tunggal]) => {
        const o = {}, w = a || {}, d = n ? per[n] || {} : tunggal ? { 12:[tunggal] } : {}, bl = Object.keys(d).map(Number), cek = [], add = (f, mm, ss) => cek.push({ lv:'w', f, m:mm, s:ss, fix:null });
        JENIS[k].fields.forEach(f => { o[f.x] = w[f.x] || ''; });
        const mulai = bulanSah(w.TaxPeriodMonthStart) ? +w.TaxPeriodMonthStart : bl[0] || 0, akhir = bulanTerakhir(w) || m, dalam = bl.filter(i => i >= mulai && i <= akhir), semua = dalam.flatMap(i => d[i]), pertama = semua[0], ujung = semua[semua.length - 1];
        let sebagian = false; const isi = (x, v) => { if (kosong(o[x]) && x in o && !kosong(v)) o[x] = v; };
        if (kosong(w.TaxPeriodMonthEnd)) o.TaxPeriodMonthEnd = '12'; if (mulai) isi('TaxPeriodMonthStart', String(mulai));
        if (ujung) {
          isi('CounterpartTin', ujung.CounterpartTin); isi('TaxExemptOpt', (semua.find(r => !kosong(r.StatusTaxExemption)) || {}).StatusTaxExemption);
          const balik = semua.slice().reverse(), akhirnya = x => (balik.find(r => !kosong(r[x])) || {})[x]; isi('_nama', akhirnya('_nama')); isi('CounterpartPosition', akhirnya('Position')); ['CounterpartOpt', 'CounterpartPassport', 'TaxObjectCode', 'TaxCertificate', 'IDPlaceOfBusinessActivity'].forEach(x => isi(x, akhirnya(x)));
          if (akhir === 12) isi('WithholdingDate', (d[12] || [{}])[0].WithholdingDate);
          const diketik = T.komponen.some(x => !kosong(w[x])), jml = q => +q.toFixed(2), bulanan = jml(semua.reduce((z, r) => z + (+jumlahkan(k, r) || 0), 0));
          T.komponen.concat(T.kurang).forEach(x => { if (!kosong(w[x])) return; const salah = semua.find(r => isNaN(+(r[x] || 0))); if (diketik && T.komponen.includes(x) && !semua.some(r => !kosong(r[x]))) return; o[x] = salah ? salah[x] : String(jml(semua.reduce((z, r) => z + (+r[x] || 0), 0))); });
          const bolong = []; for (let i = mulai; i <= akhir; i++) if (!dalam.includes(i)) bolong.push(i);
          if (!diketik && bolong.length) add('SalaryPensionJhtTht', 'Pegawai ini tidak ada di ' + daftarBulan(bolong) + '.', 'Bila bulan itu ada penghasilannya, isi dulu di tab bulannya agar jumlah setahun tidak kurang.');
          // Dibandingkan jumlah brutonya saja: BPMP dari converter DJP tidak merinci komponen
          const setahun = jml(T.komponen.reduce((z, x) => z + (+o[x] || 0), 0)); sebagian = diketik && bolong.some(i => i < akhir);
          if (diketik && (bolong.length ? setahun < bulanan - 1 : Math.abs(setahun - bulanan) >= 1)) add('SalaryPensionJhtTht', 'Bruto setahun yang diketik sendiri ' + rp(setahun) + (bolong.length ? ' lebih kecil dari' : ' berbeda dengan') + ' jumlah bruto bulanannya ' + rp(bulanan) + '.', 'Cocokkan angkanya. Di template taxyapper, salin rumus dari baris lain bila ingin mengikuti tab bulanan.');
        }
        const luar = bl.filter(i => i < mulai || i > akhir); if (luar.length) add('TaxPeriodMonthEnd', 'Ada penghasilan di ' + daftarBulan(luar) + ', di luar masa kerjanya.', 'Masa kerjanya ' + (BULAN[mulai - 1] || '?') + ' sampai ' + BULAN[akhir - 1] + '. Angka itu tidak ikut dihitung.');
        if (o.GrossUpOpt === 'Yes' && +o.IncomeTaxBenefit > 0 && kosong(w.IncomeTaxBenefit)) add('IncomeTaxBenefit', 'Tunjangan PPh dari tab bulanan diabaikan Coretax karena PPh-nya digross-up.', 'Coretax menghitung sendiri tunjangan PPh setahun.');
        let lalu = 0, tahu = false;  for (let i = 1; i < akhir; i++) { if (!kosong(w[P(i)])) { lalu += +w[P(i)] || 0; tahu = true; } else (dalam.includes(i) ? d[i] : []).forEach(r => { const z = pphBulan(lengkapi('BPMP', Object.assign({}, r, { Gross:jumlahkan(k, r) })), r._pph); if (z !== null) { lalu += z; tahu = true; } }); }
        o._lalu = !kosong(w._lalu) ? w._lalu : sebagian ? '' : tahu || (ujung && mulai === akhir) ? String(lalu) : '';
        o._cek = cek.length ? cek : null; o._cekUntuk = o.SalaryPensionJhtTht + '|' + o.TaxPeriodMonthStart + '|' + o.TaxPeriodMonthEnd;
        const hl = Object.assign({}, w._hilang); if (!a && ujung && ujung._hilang && ujung._hilang.CounterpartTin) hl.CounterpartTin = true; if (Object.keys(hl).length) o._hilang = hl;
        o._turun = Object.assign({}, o); o._induk = a; o._jenisInduk = k; o._asal = a ? a._asal : ujung && ujung._asal && Object.assign({}, ujung._asal, { kolom:Object.assign({}, ujung._asal.kolom, { TaxExemptOpt:ujung._asal.kolom.StatusTaxExemption, CounterpartPosition:ujung._asal.kolom.Position }) });
        hasil[k].push(o);
      });
    });
    return { hasil, belum, bpmp:new Set(hasil.BPMP) };
  }
  /* Kembalikan daftar yang sedang dibuka ke data setahun: BPMP yang ditambah atau dihapus, dan isian A1/A2 yang diubah */
  function serap(tahunan, rows, m, turun) {
    const kini = new Set(rows.BPMP || []), punya = k => tahunan[k] = tahunan[k] || tahunBaru(), utama = tahunan.A1 || !tahunan.A2 ? 'A1' : 'A2';
    Object.keys(tahunan).forEach(k => { tahunan[k].bulan[m] = tahunan[k].bulan[m].filter(r => !turun.bpmp.has(r) || kini.has(r)); });
    kini.forEach(r => { if (!turun.bpmp.has(r)) { r._jenisInduk = r._jenisInduk || utama; punya(r._jenisInduk).bulan[m].push(r); turun.bpmp.add(r); } });
    ['A1', 'A2'].forEach(k => (rows[k] || []).forEach(o => {
      const lama = o._turun || {}, beda = JENIS[k].fields.filter(f => (o[f.x] || '') !== (lama[f.x] || '')); if (!beda.length && !(!o._turun && o.CounterpartTin)) return;
      let a = o._induk; if (!a) { a = {}; if (lama.CounterpartTin) a.CounterpartTin = lama.CounterpartTin; punya(k).akhir.push(a); o._induk = a; if (!o._turun && kosong(o.TaxPeriodMonthEnd)) a.TaxPeriodMonthEnd = o.TaxPeriodMonthEnd = String(m); }
      beda.forEach(f => { if (kosong(o[f.x])) delete a[f.x]; else a[f.x] = o[f.x]; if (a._hilang) delete a._hilang[f.x]; }); o._turun = Object.assign({}, o); delete o._turun._turun; delete o._turun._induk;
    }));
    return tahunan;
  }
  /* Daftar biasa (converter DJP, export SPT, isian manual) menjadi data setahun jenis k */
  function keSetahun(rows, p, k) {
    const t = tahunBaru(), ambil = (r, d) => { const o = {}; d.fields.forEach(f => { if (!kosong(r[f.x])) o[f.x] = r[f.x]; }); if (r._hilang) o._hilang = Object.assign({}, r._hilang); return o; }, peta = new Map();
    (rows.BPMP || []).forEach(r => { const o = ambil(r, TAHUNAN[k].bulan), m = +r.TaxPeriodMonth || +p.masa; if (!t.bulan[m]) return; if (o.TaxCertificate !== 'ETC') delete o.Rate; o.SalaryPensionJhtTht = r.Gross || ''; o.Gross = r.Gross || ''; if (o._hilang && o._hilang.Gross) o._hilang.SalaryPensionJhtTht = true; t.bulan[m].push(o); peta.set(r, o); });
    (rows[k] || []).forEach(r => { const o = ambil(r, TAHUNAN[k].akhir); t.akhir.push(o); peta.set(r, o); });
    return { data:t, peta };
  }
  /* longgar: BPMP satu bulan saja atau BPA1 saja juga diterima. */
  /* BPMP beberapa bulan, atau BPMP bersama A1/A2, disatukan menjadi data setahun. null bila masanya tidak lengkap atau tahunnya bercampur. */
  function satukanSetahun(rows, p, longgar) {
    const bp = rows.BPMP || [], a = (rows.A1 || []).concat(rows.A2 || []), bulan = new Set(bp.map(r => +r.TaxPeriodMonth || +p.masa)), tahun = new Set(bp.concat(a).map(r => String(r.TaxPeriodYear || p.tahun || '')));
    if (longgar && !bp.length && !a.every(r => bulanSah(r.TaxPeriodMonthEnd))) return null;
    if ((!bp.length && !(longgar && a.length)) || ![...bulan].every(m => m >= 1 && m <= 12) || tahun.size !== 1 || !/^\d{4}$/.test([...tahun][0]) || (!longgar && bulan.size < 2 && !a.length)) return null;
    const pns = new Set((rows.A2 || []).map(r => r.CounterpartTin)), semuaPns = pns.size && !(rows.A1 || []).length, t = {};
    ['A1', 'A2'].forEach(k => {
      const b = bp.filter(r => (semuaPns || pns.has(r.CounterpartTin)) === (k === 'A2')); if (!b.length && !(rows[k] || []).length) return;
      const { data, peta } = keSetahun({ BPMP:b, [k]:rows[k] }, p, k); t[k] = data; peta.forEach((o, r) => { if (r._asal) o._asal = Object.assign({}, r._asal, { kolom:Object.assign({ SalaryPensionJhtTht:r._asal.kolom.Gross }, r._asal.kolom) }); });
    });
    return { tahunan:t, tahun:[...tahun][0] };
  }
  /* Salin daftar pegawai dan penghasilannya dari bulan sebelumnya ke bulan yang masih kosong. Yang sudah berhenti tidak ikut. */
  function salinBulan(tahunan, dari, ke) {
    let n = 0; Object.keys(tahunan).forEach(k => { const t = tahunan[k], q = pilah(k, t, dari).henti; if (t.bulan[ke].length) return; t.bulan[dari].forEach(r => { if (q[r.CounterpartTin] && q[r.CounterpartTin] < ke) return; const o = {}; TAHUNAN[k].bulan.fields.forEach(f => { if (!kosong(r[f.x]) && !['WithholdingDate', '_pph', 'TantiemBonusThr'].includes(f.x)) o[f.x] = r[f.x]; }); if (r._hilang) o._hilang = Object.assign({}, r._hilang); t.bulan[ke].push(o); n++; }); }); return n;
  }
  const RUMUS_KITA = /^IF\(\$?[A-Z]+\d+="","",/; // semua rumus template diawali pemeriksaan NIK kosong
  function bacaTahunan(sel, rg, sn, hasil) {
    for (let r0 = rg.s.r; r0 <= Math.min(rg.e.r, 15); r0++) {
      const judul = {}; let lama = 0; for (let c = rg.s.c; c <= rg.e.c; c++) { const q = sel(r0, c); if (q && q.t === 's') { const n = kunci(q.v); if (!(n in judul)) judul[n] = c; if (/^bruto/.test(n) && cariBulan(n.slice(5))) lama++; } }
      if (lama > 5) return { info:{ sheet:sn, usang:true, jumlah:0 } };
      const akhir = kunci(TAHUNAN.A1.akhir.f._lalu.l) in judul; if (!akhir && !(kunci('PPh Dipotong') in judul && kunci('Penghasilan Bruto') in judul && kunci('Status PTKP') in judul)) continue;
      const k = kunci(JENIS.A2.f.WifeBenefit.l) in judul ? 'A2' : 'A1', j = TAHUNAN[k][akhir ? 'akhir' : 'bulan'], nb = sn.replace(/^\s*bpmp/i, ''), m = akhir ? 0 : cariBulan(nb) || cariBulan(String((sel(0, 0) || {}).v || '').replace(/^.*?bulan /i, ''));
      if (!akhir && !m) return { info:{ sheet:sn, tanpaBulan:true, jumlah:0 } };
      const t = hasil[k] = hasil[k] || tahunBaru(), rows = akhir ? t.akhir : t.bulan[m], peta = {}, kolom = {}, dipakai = new Set(['cek', 'dibuat']); let ada = 0;
      j.kolom.forEach(f => { const n = !(kunci(f.l) in judul) && f.dulu ? kunci(f.dulu) : kunci(f.l); if (n in judul) { peta[f.x] = judul[n]; kolom[f.x] = hurufKolom(judul[n] + 1); dipakai.add(n); } });
      for (let r = r0 + 1; r <= rg.e.r; r++) {
        const row = {}, hilang = {}; let isi = 0;
        j.fields.forEach(f => {
          if (!(f.x in peta)) return; const q = sel(r, peta[f.x]); if (!q || kosong(q.v) || (f.rumus && q.f && RUMUS_KITA.test(q.f))) return;
          if (q.f && +q.v === 0) { if (f.t === 'uang') row[f.x] = '0'; return; } // rumus yang menunjuk sel kosong
          if (q.t === 'e') row[f.x] = q.w || '#ERROR'; else ambilSel(row, hilang, f, q); isi++;
        });
        if (!isi) continue; if (Object.keys(hilang).length) row._hilang = hilang; if (!akhir) row.Gross = jumlahkan(k, row); row._asal = { sheet:sn, baris:r + 1, kolom }; rows.push(row); ada++;
      }
      return { info:{ sheet:sn, tahunan:k, bulan:m, jumlah:ada, takAda:j.fields.filter(f => f.t !== 'nama' && !(f.x in peta)).map(f => ({ l:f.l, r:!!f.r })), asing:Object.keys(judul).filter(n => !dipakai.has(n)).map(n => String(sel(r0, judul[n]).v).trim()) } };
    }
    return null;
  }

  function bacaExcel(XLSX, wb) {
    const p = {}, hasil = {}, info = [], tahunan = {};
    const isiKepala = (k, c) => {
      if (!c || kosong(c.v) || p[k]) return;
      const t = { tin:'nik', nitku:'nitku', tahun:'tahun', masa:'bulan', tanggal:'tanggal' }[k]; p[k] = normal({ t }, c.v);
      if (c.t === 'n' && k === 'tin' && p.tin.length === 16 && /0$/.test(p.tin)) p.hilangTin = true;
      if (c.t === 'n' && k === 'nitku') delete p.nitku;
    };
    if (wb.SheetNames.includes('Hitung DTP')) return { p, hasil, info:[{ instansi:true, jumlah:1 }], tahunan:null }; // template instansi pemerintah, dibaca instansi.js
    wb.SheetNames.forEach(sn => {
      const ws = wb.Sheets[sn]; if (!ws || !ws['!ref'] || /^(contoh|kamus|keterangan|ref)/i.test(sn.trim())) return;
      const rg = XLSX.utils.decode_range(ws['!ref']), sel = (r, c) => ws[XLSX.utils.encode_cell({ r, c })];
      const eb = bacaEbupot(sel, rg); if (eb) { info.push(isiEbupot(sel, rg, eb, sn, hasil, p)); return; }
      const spt = bacaSpt(sel, rg); if (spt) { info.push(isiSpt(sel, rg, spt, sn, hasil, p)); return; }
      const th = bacaTahunan(sel, rg, sn, tahunan); if (th) { info.push(th.info); return; }
      let baik = null;
      for (let r = rg.s.r; r <= Math.min(rg.e.r, 15); r++) for (const k of Object.keys(JENIS)) {
        const peta = {}; let n = 0;
        for (let c = rg.s.c; c <= rg.e.c; c++) { const q = sel(r, c); if (!q || q.t !== 's') continue; const x = alias[k][kunci(q.v)]; if (x && !Object.values(peta).includes(x)) { peta[c] = x; n++; } }
        if (n >= 6 && (!baik || n > baik.n)) baik = { r, k, n, peta };
      }
      if (!baik && !/^mulai/i.test(sn.trim())) return; // sheet petunjuk milik converter DJP dilewati
      const batas = baik ? baik.r - 1 : Math.min(rg.e.r, 40);
      for (let r = rg.s.r; r <= batas; r++) for (let c = rg.s.c; c <= rg.e.c; c++) {
        const q = sel(r, c); if (!q || q.t !== 's') continue; const k = KEPALA[kunci(q.v)]; if (!k) continue;
        // Nilai ada tepat di sebelah kanan label; bila lebih jauh (converter DJP) harus berbentuk angka
        for (let d = c + 1; d <= Math.min(c + 3, rg.e.c); d++) { const z = sel(r, d); if (z && !kosong(z.v)) { if (d === c + 1 || /^['\d][\d.\-]+$/.test(String(z.v).trim())) isiKepala(k, z); break; } }
      }
      if (!baik) return;
      const j = JENIS[baik.k], rows = hasil[baik.k] = hasil[baik.k] || [], kolom = {}; let ada = 0;
      Object.keys(baik.peta).forEach(c => { kolom[baik.peta[c]] = hurufKolom(+c + 1); });
      for (let r = baik.r + 1; r <= rg.e.r; r++) {
        const row = {}, hilang = {}; let isi = 0;
        Object.keys(baik.peta).forEach(c => {
          const x = baik.peta[c], f = j.f[x], q = sel(r, +c); if (!q || kosong(q.v)) return;
          if (q.t === 'e') { row[x] = q.w || '#ERROR'; isi++; return; }
          ambilSel(row, hilang, f, q); if (!q.f) isi++;
        });
        if (!isi) continue;
        if (Object.keys(hilang).length) row._hilang = hilang;
        row._asal = { sheet:sn, baris:r + 1, kolom }; rows.push(row); ada++;
      }
      // Kolom yang judulnya hilang atau berubah: tanpa peringatan, isinya akan dianggap kosong atau 0
      const dikenal = Object.values(baik.peta), takAda = j.fields.filter(f => f.t !== 'nama' && !dikenal.includes(f.x)).map(f => ({ l:f.l, r:!!f.r })), asing = [];
      for (let c = rg.s.c; c <= rg.e.c; c++) { const q = sel(baik.r, c); if (q && q.t === 's' && !kosong(q.v) && !baik.peta[c] && !/^(cek|dpp|jnstarif|ter[abc]|ps17|harian|pesangon|pensiun)$/.test(kunci(q.v))) asing.push(String(q.v).trim()); }
      info.push({ sheet:sn, jenis:baik.k, jumlah:ada, takAda, asing });
    });
    return { p, hasil, info, tahunan:info.some(q => q.tahunan && q.jumlah) ? tahunan : null };
  }

  /* ---------- 8. PEMBACA ERROR CORETAX ---------- */
  // sumber: 'umum' = pesan baku pembaca XML, 'laporan' = kasus yang pernah diberitakan / dibahas publik
  const KAMUS_ERROR = [
    { re:/data at the root level is invalid/i, j:'Awal file bukan XML yang bersih', a:'Ada karakter, spasi, atau teks sebelum <?xml, atau file yang diunggah sebenarnya Excel yang diganti namanya.', s:['Unduh ulang XML dari generator ini, jangan disimpan ulang lewat Word atau Excel.','Pastikan karakter pertama di file adalah tanda <.'], sumber:'umum' },
    { re:/error in xml document \(1, ?\d{1,2}\)|error in xml document \(2, ?\d{1,3}\)|was not expected/i, j:'Jenis XML tidak cocok dengan menu impor', a:'Coretax menolak sejak elemen pertama. Penyebab tersering: file untuk pegawai tetap diunggah di menu bukti potong lain, atau sebaliknya.', s:['Unggah A1 di menu BPA1, A2 di BPA2, bulanan di BPMP, dan selain pegawai tetap di BP21.'], sumber:'laporan' },
    { re:/error in xml document/i, j:'Coretax gagal membaca satu nilai di dalam XML', a:'Angka dalam kurung adalah (baris, posisi). Biasanya ada nilai yang formatnya salah, misalnya angka memakai koma, tanggal tidak sah, atau pilihan yang tidak dikenal.', s:['Lihat baris yang ditunjuk di bawah. Coretax kadang menunjuk satu baris setelah kolom yang sebenarnya salah.'], sumber:'umum' },
    { re:/input string was not in (a|the) correct format/i, j:'Ada angka yang ditulis salah', a:'Kolom angka berisi huruf, Rp, pemisah ribuan, atau kosong.', s:['Tulis angka polos: 15000000. Desimal tarif memakai titik: 0.25.'], sumber:'umum' },
    { re:/not recognized as a valid datetime|valid date/i, j:'Ada tanggal yang tidak sah', a:'Tanggal di XML harus tahun-bulan-tanggal.', s:['Tulis 2026-12-31, bukan 31/12/2026.'], sumber:'umum' },
    { re:/has incomplete content/i, j:'Ada kolom yang hilang', a:'Kolom yang disebut setelah "expected" belum ada di data tersebut.', s:['Tambahkan kolom itu, atau buat ulang XML lewat generator ini.'], sumber:'umum' },
    { re:/has invalid child element/i, j:'Urutan atau nama kolom salah', a:'Coretax menemukan kolom yang bukan gilirannya. Kolom yang seharusnya ditulis setelah kata "expected".', s:['Jangan mengubah urutan kolom di XML. Buat ulang lewat generator ini.','Pastikan memakai template terbaru.'], sumber:'umum' },
    { re:/enumeration constraint|is not a valid value for|instance validation error/i, j:'Pilihan tidak dikenal', a:'Isian harus persis sama dengan daftar Coretax, termasuk huruf besar kecilnya.', s:['Contoh yang benar: TK/0, FullYear, Resident, N/A, 21-100-01.'], sumber:'umum' },
    { re:/pattern constraint|according to its datatype|minexclusive|mininclusive/i, j:'Isi kolom tidak sesuai jenis datanya', a:'Nilai yang disebut tidak sesuai aturan kolomnya, misalnya NPWP bukan 15 atau 16 digit, atau bruto 0.', s:['Perbaiki nilai pada kolom yang disebut.'], sumber:'umum' },
    { re:/start tag .* does not match the end tag/i, j:'Tag pembuka dan penutup tidak sama', a:'Ada tag yang ejaannya berbeda antara pembuka dan penutup, atau ada yang terhapus.', s:['Biasanya terjadi karena XML disunting manual. Buat ulang lewat generator ini.'], sumber:'umum' },
    { re:/parsing entityname|entity/i, j:'Ada tanda & di dalam isian', a:'Tanda & tidak boleh ditulis langsung di XML.', s:['Ganti & dengan kata "dan".'], sumber:'umum' },
    { re:/hexadecimal value|invalid character/i, j:'Ada karakter tersembunyi', a:'Biasanya terbawa saat menyalin dari aplikasi lain.', s:['Hapus isi kolom yang ditunjuk lalu ketik ulang.'], sumber:'umum' },
    { re:/unexpected end of file|root element is missing/i, j:'File terpotong atau kosong', a:'XML tidak lengkap sampai tag penutup terakhir.', s:['Unduh ulang file XML-nya.'], sumber:'umum' },
    { re:/value cannot be null/i, j:'Ada kolom wajib yang kosong atau tidak sesuai format', a:'Menurut Kring Pajak, pesan ini muncul bila ada kolom wajib yang kosong, isinya tidak sesuai format, atau ada simbol khusus.', s:['Muat XML-nya di sini. Generator akan mencari kolom kosong dan simbol khusus.','Bila semua sudah benar, buat tiket melalui KPP.'], sumber:'laporan' },
    { re:/object reference not set/i, j:'Ada baris atau kolom kosong', a:'Sering disebabkan baris kosong yang ikut terekspor dari Excel.', s:['Hapus baris kosong lalu buat ulang XML.','Bila data sudah benar, coba lagi beberapa saat kemudian.'], sumber:'laporan' },
    { re:/alamat utama tidak ditemukan/i, j:'NIK terdaftar, tetapi belum punya NITKU / alamat utama', a:'NIK pegawai sudah ada di Coretax, tetapi data alamat utamanya belum lengkap. Ini bukan kesalahan format XML.', s:['Minta pegawai melengkapi pendaftaran atau aktivasi NIK di Coretax.','Pisahkan pegawai ini dari XML agar pegawai lain dapat diproses, lalu rekam manual.'], sumber:'laporan', orang:1 },
    { re:/(nik|npwp|wajib pajak|tin|taxpayer).{0,60}(tidak ditemukan|tidak terdaftar|not found|belum terdaftar|tidak valid|invalid)/i, j:'NIK/NPWP tidak dikenal Coretax', a:'Nomor salah ketik, digitnya rusak di Excel, atau NIK pegawai belum terdaftar di Coretax.', s:['Cocokkan 16 digit dengan KTP. Curigai NIK yang berakhir 0.','Bila nomornya benar, minta pegawai mendaftar lewat Coretax (hanya registrasi) atau aktivasi NIK.','Sementara menunggu, keluarkan pegawai ini dari XML agar yang lain bisa terbit.'], sumber:'laporan', orang:1 },
    { re:/kode objek pajak.*tidak (valid|sesuai|berlaku)|taxobjectcode/i, j:'Kode objek pajak tidak cocok', a:'Kode tidak tersedia untuk jenis bukti potong atau masa pajak tersebut.', s:['A1 dan BPMP: 21-100-01, 21-100-02, 21-100-32. A2: 21-100-01, 21-100-02.','Periksa juga masa dan tahun pajaknya.'], f:'TaxObjectCode', sumber:'laporan' },
    { re:/nitku|id ?tku|tempat kegiatan usaha|placeofbusiness/i, j:'ID TKU (NITKU) bermasalah', a:'ID TKU harus 22 digit dan terdaftar sebagai tempat kegiatan usaha.', s:['Susunannya NPWP 16 digit + 6 digit. Kantor pusat memakai 000000.','Cocokkan dengan daftar Tempat Kegiatan Usaha di Profil Coretax.'], f:'IDPlaceOfBusinessActivity', sumber:'umum' },
    { re:/(npwp|nik) pemotong|npwp login|withholder/i, j:'NPWP pemotong tidak sama dengan akun', a:'<TIN> di XML harus sama dengan NPWP yang sedang dipakai di Coretax.', s:['Bila Anda login sebagai pribadi lalu mewakili perusahaan, pastikan sudah berpindah ke akun perusahaan (impersonate).'], f:'TIN', sumber:'umum' },
    { re:/tanggal pemotongan|withholdingdate|tanggal bukti potong/i, j:'Tanggal pemotongan ditolak', a:'Tanggal tidak boleh lebih awal dari masa pajak bukti potong.', s:['Untuk A1 setahun penuh, isi tanggal di bulan Desember tahun pajak tersebut.'], f:'WithholdingDate', sumber:'umum' },
    { re:/sudah ada pemotongan bpmp|batalkan bpmp/i, j:'BPMP dan A1 dibuat di masa yang sama', a:'Di masa pajak terakhir pegawai cukup dibuatkan A1/A2. BPMP untuk masa itu sudah terlanjur dibuat, sehingga A1/A2 ditolak.', s:['Batalkan BPMP pegawai itu untuk masa yang sama, lalu impor lagi A1/A2-nya.','Di template kita, isi NIK dan Bulan Terakhir di tab BPA1/BPA2 agar pegawai ini otomatis dibuatkan A1/A2, bukan BPMP.'], sumber:'laporan', orang:1 },
    { re:/(sudah ada|duplikat|duplicate|already exist)/i, j:'Bukti potong ganda', a:'Bukti potong untuk pegawai dan masa yang sama sudah pernah dibuat, bisa jadi masih berupa draf.', s:['Periksa daftar Belum Terbit dan Telah Terbit.','Hapus draf lama atau lakukan pembetulan, jangan mengimpor ulang seluruh file.'], sumber:'umum', orang:1 },
    { re:/tarif|\brate\b/i, j:'Tarif tidak sesuai', a:'Tarif tidak cocok dengan TER atau kode objek pajaknya.', s:['Kosongkan kolom tarif di generator agar dihitung otomatis.'], f:'Rate', sumber:'umum' },
    { re:/bukti potong sebelumnya|prevwhtaxslip/i, j:'Nomor bukti potong sebelumnya tidak sah', a:'Nomor A1/A2 lama harus benar-benar ada di Coretax.', s:['Cocokkan nomornya, atau kosongkan bila tidak ingin digabung.'], f:'PrevWhTaxSlip', sumber:'umum' },
    { re:/disimpan tidak valid|saved invalid|passphrase|sertifikat|tanda tangan/i, j:'Masalah penandatanganan', a:'XML sudah masuk, tetapi penerbitannya gagal. Penyebab yang pernah dilaporkan: passphrase salah atau kode otorisasi bermasalah.', s:['Buka bukti potongnya, simpan draf ulang, lalu terbitkan kembali.','Bila tetap gagal, minta kode otorisasi baru.'], sumber:'laporan' },
    { re:/could not download file|file could not be found/i, j:'Gangguan pengunduhan', a:'Ini bukan kesalahan data. File bukti potong belum tersedia di server.', s:['Coba unduh lagi beberapa saat kemudian.'], sumber:'laporan' }
  ];
  const semuaNama = Object.keys(JENIS).reduce((o, k) => { JENIS[k].fields.forEach(f => { o[f.x] = f.l; }); return o; }, { TIN:'NPWP Pemotong' });

  /* pesan = teks error, d = hasil bacaXml (boleh null). Mengembalikan penjelasan + lokasi. */
  function bacaError(pesan, d) {
    const s = String(pesan || ''), arti = KAMUS_ERROR.filter(k => k.re.test(s)), lokasi = [], sudah = {};
    const spesifik = arti.length > 1 ? arti.filter((k, i) => !(k.j.startsWith('Coretax gagal membaca') && i > 0)) : arti;
    const tambah = (tipe, b, k) => { const id = tipe + b; if (!sudah[id]) { sudah[id] = 1; lokasi.push({ tipe, b, k:k || 0 }); } };
    let m, re = /(?:line|lineNumber)\D{0,4}(\d+)(?:\D{1,14}(?:position|pos|col(?:umn)?)\D{0,4}(\d+))?/gi; while ((m = re.exec(s))) tambah('xml', +m[1], +m[2]);
    re = /\((\d+)\s*,\s*(\d+)\)/g; while ((m = re.exec(s))) tambah('xml', +m[1], +m[2]);
    re = /(?:baris|row|data|record|pegawai)\s*(?:ke|no\.?|nomor|number|#)?[\s\-:]*(\d{1,6})(?!\d)/gi; while ((m = re.exec(s))) { const n = +m[1], baris = /^(baris|row)/i.test(m[0]), muat = d && d.rek ? d.rek.length : Infinity; if (!baris || n <= muat) tambah('data', n); if (baris && d && d.jenis && d.u.jmlBaris >= n && (n > muat || d.rek.some(r => d.u.pos(r.node.o).b <= n && n <= d.u.pos(r.node.akhir).b))) tambah('mungkin', n); }
    if (!lokasi.length && (m = /^\s*(\d{1,7})(?:\s*[,;:]\s*(\d+))?\s*$/.exec(s))) tambah('xml', +m[1], +m[2]);
    const kolom = Object.keys(semuaNama).filter(x => new RegExp('\\b' + x + '\\b').test(s)); arti.forEach(k => { if (k.f && !kolom.includes(k.f)) kolom.push(k.f); });
    const temuan = [];
    if (d && d.jenis) {
      const j = JENIS[d.jenis], tak = {};
      const taruh = (i, f, b, k, alasan) => { const id = i + '|' + f + '|' + alasan; if (tak[id]) return; tak[id] = 1; temuan.push({ i, f, b, k, alasan }); };
      lokasi.forEach(l => {
        if (l.tipe === 'xml' || l.tipe === 'mungkin') {
          if (l.b > d.u.jmlBaris) return taruh(-1, '', l.b, l.k, 'luar');
          const o = d.u.awalBaris[l.b - 1] + Math.max(0, (l.k || 1) - 1), awal = d.u.awalBaris[l.b - 1], ujung = l.k && d.u.jmlBaris < 5 ? o : (d.u.awalBaris[l.b] || d.u.teks.length) - 1;
          const i = d.rek.findIndex(r => r.node.o <= ujung && r.node.akhir > (l.k && d.u.jmlBaris < 5 ? o : awal));
          let f = ''; if (i >= 0) { const p = d.rek[i].peta; f = Object.keys(p).find(x => l.k && d.u.jmlBaris < 5 ? (p[x].o <= o && p[x].akhir >= o) : (p[x].o >= awal && p[x].o <= ujung)) || ''; }
          else { const t = d.u.akar.anak[0].anak.find(q => q.n === 'TIN'); if (t && d.u.pos(t.o).b === l.b) f = 'TIN'; }
          taruh(i, f, l.b, l.k, l.tipe);
        } else if (d.rek[l.b - 1]) { const r = d.rek[l.b - 1], f = kolom.find(x => r.peta[x]) || '', q = d.u.pos(f ? r.peta[f].o : r.node.o); taruh(l.b - 1, f, q.b, q.k, 'data'); }
        else taruh(-1, '', l.b, 0, 'luar');
      });
      (s.match(/\d{15,22}/g) || []).forEach(n => { d.rows.forEach((r, i) => { const f = j.urut.find(x => /Tin|Business|Passport|Nip|Slip|DocumentNumber/.test(x) && r[x] === n) || (n.length >= 16 && r.CounterpartTin === n.slice(0, 16) ? 'CounterpartTin' : ''); if (f && !(f === 'IDPlaceOfBusinessActivity') && temuan.length < 50) { const q = d.u.pos(d.rek[i].peta[f].o); taruh(i, f, q.b, q.k, 'nomor'); } }); });
    }
    return { arti:spesifik, lokasi, kolom, temuan };
  }

  return { VERSI_TEMPLATE, KET_STATUS, kunci, ambilSel, pasal17, OBJ_TETAP, JENIS, TAHUNAN, TAB_BULAN, PTKP_RP, turunkan, serap, keSetahun, satukanSetahun, salinBulan, jumlahMasa, jumlahkan, tahunBaru, pphBulan, pphSetahun, akhirBulan, BULAN, TER, OBJEK21, KAMUS_ERROR, normal, lengkapi, periksa, periksaSemua, buatXml, barisXml, bacaXml, bacaExcel, bacaError, pasangExcel, LETAK_DJP, hurufKolom, tarifRumus, lepasTarif, golCocok, tarifTer, golTer, labelPilih, kosong, isoSah, namaKolom:semuaNama };
});
