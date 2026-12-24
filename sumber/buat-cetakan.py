"""Menyiapkan file Excel kosong yang dipakai tombol Simpan ke Excel, ditulis sebagai assets/cetakan/*.js.

Halaman tidak boleh mengambil file lewat jaringan (connect-src 'none'), jadi isinya dititipkan di file .js.
Pakai (jalankan ulang setelah template berubah atau DJP menerbitkan converter baru):
  python3 sumber/buat-cetakan.py assets/cetakan template BPA1.xlsx BPA2.xlsx BPMP.xlsx BP21.xlsx
"""
import base64, io, json, re, sys, zipfile

tujuan, templat, *djp = sys.argv[1:]

def huruf(n):
    s = ''
    while n: n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s
def nomor(s):
    n = 0
    for c in s: n = n * 26 + ord(c) - 64
    return n
def baca(f):
    with zipfile.ZipFile(f) as z: return {i.filename: z.read(i) for i in z.infolist()}
def tulis(nama, isi, info):
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for k, v in isi.items(): z.writestr(zipfile.ZipInfo(k, (2026, 1, 1, 0, 0, 0)), v, zipfile.ZIP_DEFLATED)
    info['b64'] = base64.b64encode(b.getvalue()).decode()
    with open(f'{tujuan}/{nama}.js', 'w', encoding='utf-8') as f:
        f.write('(self.CETAKAN=self.CETAKAN||{})[%s]=%s;\n' % (json.dumps(nama), json.dumps(info, separators=(',', ':'))))
    print(nama, len(info['b64']) // 1024, 'KB')

def bersihkan(isi, awal):
    """Buang data contoh, nama pembuat file, dan bagian yang tidak diperlukan converter."""
    for k in [k for k in isi if k.startswith('customXml/') or k in ('xl/calcChain.xml', 'docProps/custom.xml')]: del isi[k]
    def ubah(k, *pasang):
        t = isi[k].decode('utf-8')
        for a, b in pasang: t = re.sub(a, b, t, flags=re.S)
        isi[k] = t.encode('utf-8')
    ubah('[Content_Types].xml', (r'<Override PartName="/(customXml/[^"]*|xl/calcChain\.xml|docProps/custom\.xml)"[^>]*/>', ''))
    ubah('xl/_rels/workbook.xml.rels', (r'<Relationship [^>]*/(calcChain|customXml)"[^>]*/>', ''))
    ubah('_rels/.rels', (r'<Relationship [^>]*/custom-properties"[^>]*/>', ''))
    ubah('docProps/core.xml', (r'(<dc:creator>|<cp:lastModifiedBy>)[^<]*', r'\1DJP'))
    ubah('xl/sharedStrings.xml', (r'(<t[^>]*>)\d{15,22}(</t>)', r'\1\2'))
    ubah('xl/workbook.xml', (r'<calcPr [^>]*/>', '<calcPr calcId="191029" fullCalcOnLoad="1"/>'))
    # hanya baris contoh pertama yang disimpan, sebagai pola format dan rumus
    ubah('xl/worksheets/sheet1.xml', (r'<row r="(\d+)".*?</row>', lambda m: m[0] if int(m[1]) <= awal else ''))
    return isi

ISI = {'A1Bulk': 'A1', 'A2Bulk': 'A2', 'MmPayrollBulk': 'BPMP', 'Bp21Bulk': 'BP21'}
for f in djp:
    isi = baca(f); tabel = isi['xl/tables/table1.xml'].decode('utf-8'); satu = isi['xl/tables/tableSingleCells1.xml'].decode('utf-8')
    kiri, atas = re.search(r' ref="([A-Z]+)(\d+):', tabel).groups(); jalur = re.findall(r'<xmlColumnPr [^>]*xpath="/(\w+)/\w+/\w+/(\w+)"', tabel)
    jenis = ISI[jalur[0][0]]
    kolom = {x: huruf(nomor(kiri) + i) for i, (_, x) in enumerate(jalur)}
    tulis(jenis, bersihkan(isi, int(atas) + 1), {'tin': re.search(r' r="([A-Z]+\d+)"', satu)[1], 'awal': int(atas) + 1, 'kolom': kolom})
for nama, berkas in (('tetap', 'Template-Pegawai-Tetap'), ('pns', 'Template-PNS-TNI-Polri'), ('lain', 'Template-Selain-Pegawai-Tetap'), ('instansi', 'Template-Pegawai-pada-Instansi-Pemerintah')):
    isi = baca(f'{templat}/{berkas}.xlsx')
    tulis(nama, isi, {'lembar': re.findall(r'<sheet [^>]*?name="([^"]*)"', isi['xl/workbook.xml'].decode('utf-8'))})
