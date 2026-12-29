"""Membuat empat template Excel dari definisi kolom di assets/mesin.js.

Pakai:
  node sumber/definisi.js > definisi.json
  python3 sumber/buat-template.py definisi.json template
"""
import json, sys, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.utils import get_column_letter as L
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

D = json.load(open(sys.argv[1], encoding='utf-8'))
TINTA, KORAL, STABILO, KERTAS, ABU = '0E5E5A', 'FF8A65', 'FFB59C', 'FFF6EC', 'E9EEEC'
isi = lambda c: PatternFill('solid', fgColor=c)
huruf = lambda **k: Font(name='Calibri', **k)
garis = Side(style='thin', color='D9CDBE'); kotak = Border(left=garis, right=garis, top=garis, bottom=garis)
tengah = Alignment(horizontal='center', vertical='center', wrap_text=True)
kiri = Alignment(vertical='center', wrap_text=True)
BARIS_KEPALA, AWAL = 5, 6
JANGKAU = 2005  # batas baris yang dijumlahkan rumus BPA1/BPA2; excel.js ikut memakai angka ini


LEBAR = {'nama': 26, 'nik': 21, 'nitku': 27, 'uang': 18, 'tarif': 13, 'bulan': 14, 'tahun': 14, 'bulat': 19, 'tanggal': 18, 'teks': 20, 'pilih': 17}
FORMAT = {'nik': '@', 'nitku': '@', 'teks': '@', 'nama': '@', 'uang': '#,##0', 'tarif': '0.##', 'tanggal': 'dd/mm/yyyy', 'bulan': '0', 'tahun': '0', 'bulat': '0'}
SITUS = 'https://xmlpph21.taxyapper.my.id/'
RUMUS = 'DDEFE3'  # warna kolom yang sudah berisi rumus tetapi boleh ditimpa

def sifat(f):
    if f.get('hitung'): return 'Otomatis, jangan diisi'
    if f.get('rumus'): return 'Otomatis, boleh ditimpa'
    return 'Wajib' if f.get('r') else 'Tidak masuk XML' if f['t'] == 'nama' else 'Boleh kosong, otomatis' if f.get('auto') else 'Isi bila ada'
def warna(f):
    return TINTA if f.get('hitung') else RUMUS if f.get('rumus') else KORAL if f.get('r') else ABU if f.get('auto') or f['t'] == 'nama' else STABILO
def dv(ws, sel, **k):
    d = DataValidation(allow_blank=True, showErrorMessage=True, showInputMessage=False, **k); ws.add_data_validation(d); d.add(sel)


class Buku:
    def __init__(s, berkas, judul, versi=None):
        s.versi = versi
        s.berkas, s.wb = berkas, Workbook(); s.m = s.wb.active; s.m.title = 'Mulai'; s.kamus = s.wb.create_sheet('Kamus'); s.daftar, s.kol, s.bagian = {}, 1, []
        s.wb.properties.creator = 'taxyapper'; s.wb.properties.title = judul; s.judul = judul

    # ---------- Kamus: sumber semua daftar pilihan ----------
    def tulis_daftar(s, kol, judul, nilai):
        c = s.kamus.cell(1, kol, judul); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = kiri
        for i, v in enumerate(nilai): s.kamus.cell(i + 2, kol, v).alignment = kiri
        s.kamus.column_dimensions[L(kol)].width = min(95, max(18, max(len(str(x)) for x in nilai) + 3))
        return f"Kamus!${L(kol)}$2:${L(kol)}${len(nilai) + 1}"
    def ref(s, f):
        n = tuple(f"{a} - {b}"[:200] for a, b in f['e']) if f.get('kodeSaja') else tuple(b for a, b in f['e'])
        if n not in s.daftar: s.daftar[n] = s.tulis_daftar(s.kol, f['l'], n); s.kol += 1
        return s.daftar[n]

    # ---------- Mulai ----------
    def mulai(s, sub, masa, tanggal, tips, warna_kolom, lebar_h=22):
        m = s.m; m.sheet_view.showGridLines = False
        for k, w in zip('ABCDEFGH', (3, 30, 30, 18, 18, 22, 22, lebar_h)): m.column_dimensions[k].width = w
        m['B1'] = s.judul; m['B1'].font = huruf(bold=True, size=20, color=TINTA); m.row_dimensions[1].height = 34
        if s.versi: # dibaca assets/perbarui.js untuk mengenali template lama
            for c, v in ((m['G1'], 'Versi Template'), (m['H1'], s.versi)): c.value = v; c.font = huruf(bold=True); c.fill = isi(KERTAS); c.border = kotak; c.alignment = kiri; c.number_format = '@'
        m['B2'] = sub; m['B2'].font = huruf(color='4A6866')
        c = m['B3']; c.value = 'Buat XML-nya di sini:'; c.font = huruf(bold=True, size=13, color=TINTA); c.fill = isi(STABILO); c.alignment = kiri; m.row_dimensions[3].height = 28
        c = m['C3']; c.value = SITUS; c.hyperlink = SITUS; c.font = huruf(bold=True, size=14, color='14609C', underline='single'); c.alignment = Alignment(vertical='center')
        for q in range(3, 6): m.cell(3, q).fill = isi(STABILO)
        s.bab(4, '1. Isi data pemotong (berlaku untuk semua sheet)')
        isian = [('NPWP Pemotong', '@', 'Wajib. 16 digit, sama dengan NPWP yang dipakai login di Coretax.'), ('ID TKU Pemotong', '@', 'Boleh kosong bila kantor pusat (otomatis NPWP + 000000). Cabang: 22 digit.'), ('Tahun Pajak', '0', 'Contoh 2026.'), ('Masa Pajak (bulan)', '0', masa), ('Tanggal Pemotongan', 'dd/mm/yyyy', tanggal)]
        for i, (a, f, h) in enumerate(z for z in isian if z[2]):
            r = 5 + i; m.row_dimensions[r].height = 24
            c = m.cell(r, 2, a); c.font = huruf(bold=True); c.fill = isi(KERTAS); c.border = kotak; c.alignment = kiri
            c = m.cell(r, 3); c.number_format = f; c.border = Border(*[Side(style='medium', color=TINTA)] * 4); c.font = huruf(bold=True, size=13); c.alignment = Alignment(horizontal='left', vertical='center')
            c = m.cell(r, 4, h); c.font = huruf(color='4A6866'); c.alignment = kiri; m.merge_cells(start_row=r, start_column=4, end_row=r, end_column=8)
        dv(m, 'C5', type='custom', formula1='AND(LEN(C5)=16,ISNUMBER(-C5))', errorTitle='NPWP Pemotong', error='Harus 16 digit angka.')
        dv(m, 'C6', type='custom', formula1='AND(LEN(C6)=22,ISNUMBER(-C6))', errorTitle='ID TKU', error='Harus 22 digit angka.')
        dv(m, 'C7', type='whole', operator='between', formula1='2025', formula2='2100', errorTitle='Tahun Pajak', error='Isi tahun, contoh 2026.')
        if masa: dv(m, 'C8', type='whole', operator='between', formula1='1', formula2='12', errorTitle='Masa Pajak', error='Isi angka 1 sampai 12.')
        if tanggal: dv(m, 'C9', type='date', operator='greaterThan', formula1='45657', errorTitle='Tanggal', error='Isi tanggal, contoh 31/12/2026.')
        r = s.isi_mulai(11 if masa else 9) + 1
        s.bab(r, '3. Arti warna judul kolom')
        for w, t, ket in warna_kolom:
            r += 1; c = m.cell(r, 2, t); c.fill = isi(w); c.border = kotak; c.font = huruf(bold=True, color='FFFFFF' if w == TINTA else '142423'); m.cell(r, 3, ket)
        r += 2; s.bab(r, '4. Cara mengisi dan agar tidak ditolak Coretax')
        for t in tips:
            r += 1; c = m.cell(r, 2, '• ' + t); m.merge_cells(start_row=r, start_column=2, end_row=r, end_column=8); c.alignment = kiri; m.row_dimensions[r].height = 20 if len(t) < 150 else 33
        c = m.cell(r + 2, 2, '© 2026 Andreas Zebua (taxyapper · @tax.in.talk). Template gratis dipakai, termasuk untuk pekerjaan kantor atau klien. Tidak untuk dijual atau diterbitkan ulang sebagai karya sendiri.'); c.font = huruf(size=9, color='4A6866')
    def bab(s, r, t): c = s.m.cell(r, 2, t); c.font = huruf(bold=True, size=13, color=TINTA)
    def tautan(s, r, sheet): c = s.m.cell(r, 2, sheet); c.hyperlink = f"#'{sheet}'!C{AWAL}"; c.font = huruf(bold=True, color='14609C', underline='single')

    # ---------- Sheet data ----------
    def lembar(s, nama_sheet, judul, ket, kolom, rumus, baris, depan=None, contoh=None, tab=TINTA, jelas=True, kunci=None):
        """kunci = {kolom: pilihan Jenis Penghasilan yang menutup kolom itu}. rumus(R, r) mengembalikan {kolom: rumus}; '_cek' dan '_dibuat' untuk kolom di depan. depan = keterangan kolom Dibuat."""
        ws = s.wb.create_sheet(nama_sheet); g0 = mula = 3 if depan else 2; n = len(kolom); huruf_kolom = {f['x']: L(mula + i) for i, f in enumerate(kolom)}
        ws.freeze_panes = f'{L(mula + 2)}{AWAL}'; ws.sheet_properties.tabColor = tab
        ws['A1'] = judul; ws['A1'].font = huruf(bold=True, size=16, color=TINTA); ws['A2'] = ket if not jelas or contoh is not None or 'Keterangan' in ket else ket + ' Penjelasan setiap kolom ada di sheet Keterangan.'; ws['A2'].font = huruf(color='4A6866')
        c = ws['A3']; c.value = SITUS.split('/')[2]; c.hyperlink = SITUS; c.font = huruf(bold=True, color='14609C', underline='single'); c.alignment = Alignment(vertical='center')
        for r, t in ((1, 26), (3, 20), (4, 78), (5, 48)): ws.row_dimensions[r].height = t
        for c, t, w, k in [(1, 'Cek', 27, None)] + ([(2, 'Dibuat', 21, depan)] if depan else []):
            x = ws.cell(BARIS_KEPALA, c, t); x.font = huruf(bold=True, color='FFFFFF'); x.fill = isi(TINTA); x.alignment = tengah; ws.column_dimensions[L(c)].width = w
            if k: x = ws.cell(4, c, k); x.font = huruf(size=9, color='4A6866'); x.alignment = tengah
        for i, f in enumerate(kolom):
            c = mula + i; h = L(c); w = LEBAR[f['t']]
            if f['x'] in ('TaxCertificate', 'Document', 'CounterpartOpt', 'StatusOfWithholding'): w = 22
            if f['x'] == 'TaxObjectCode': w = 34
            cd = ws.column_dimensions[h]; cd.width = w; cd.number_format = FORMAT.get(f['t'], 'General')
            x = ws.cell(BARIS_KEPALA, c, f['l']); x.font = huruf(bold=True, color='FFFFFF' if f.get('hitung') else '142423'); x.fill = isi(warna(f)); x.alignment = tengah; x.border = kotak
            if f.get('bantu') and contoh is None:  # komentar di judul kolom: hanya muncul saat kursor diarahkan, tidak menutupi sel isian
                x.comment = Comment('\n'.join(t + '\n' + '\n'.join('- ' + q for q in a) for _, t, a in f['bantu']), 'taxyapper', width=430, height=300)
            t = ws.cell(4, c, sifat(f).upper() + ('' if f.get('hitung') else '\n' + f['fmt'] + '\nContoh: ' + f['eg'])); t.font = huruf(size=9, color='4A6866'); t.alignment = tengah
            if i + 1 == n or kolom[i + 1].get('g') != f.get('g'):
                b = ws.cell(3, g0, f.get('g')); b.font = huruf(bold=True, color='FFFFFF'); b.alignment = Alignment(horizontal='left', vertical='center')
                for q in range(g0, c + 1): ws.cell(3, q).fill = isi(f.get('w') or TINTA); ws.cell(3, q).border = Border(right=Side(style='thick', color='FFFFFF') if q == c else None)
                g0 = c + 1
            if f.get('hitung'): continue
            sel = f'{h}{AWAL}:{h}10005'; pr = dict(errorTitle=f['l'][:32]); a = f'{h}{AWAL}'  # tanpa petunjuk sel: bubble-nya menutupi sel yang sedang diisi
            if f['t'] == 'pilih': dv(ws, sel, type='list', formula1=s.ref(f), error='Pilih dari daftar.', **pr)
            elif f['t'] == 'nik': dv(ws, sel, type='custom', formula1=f'AND(LEN({a})=16,ISNUMBER(-{a}))', error='Harus 16 digit angka.', **pr)
            elif f['t'] == 'nitku': dv(ws, sel, type='custom', formula1=f'AND(LEN({a})=22,ISNUMBER(-{a}))', error='Harus 22 digit angka.', **pr)
            elif f['x'] in (kunci or {}): dv(ws, sel, type='custom', formula1=f'AND(ISNUMBER({a}),{a}>=0,${huruf_kolom["_jenis"]}{AWAL}<>"{kunci[f["x"]]}")', error=f'Isi angka 0 atau lebih, tanpa Rp. Kolom ini harus kosong bila Jenis Penghasilan pegawai ini {kunci[f["x"]]}. Bila punya keduanya, pilih Campur.', **pr)
            elif f['t'] == 'uang': dv(ws, sel, type='decimal', operator='greaterThanOrEqual', formula1='0', error='Isi angka 0 atau lebih, tanpa Rp.', **pr)
            elif f['t'] == 'tarif': dv(ws, sel, type='decimal', operator='between', formula1='0', formula2='100', error='Isi 0 sampai 100.', **pr)
            elif f['t'] == 'bulan': dv(ws, sel, type='whole', operator='between', formula1='1', formula2='12', error='Isi angka 1 sampai 12, bukan nama bulan. Januari = 1, Mei = 5, Desember = 12.', **pr)
            elif f['t'] == 'bulat': dv(ws, sel, type='whole', operator='between', formula1='0', formula2='12', error='Isi 0 sampai 12.', **pr)
            elif f['t'] == 'tahun': dv(ws, sel, type='whole', operator='between', formula1='2025', formula2='2100', error='Isi tahun, contoh 2026.', **pr)
            elif f['t'] == 'tanggal': dv(ws, sel, type='date', operator='greaterThan', formula1='36526', error='Isi tanggal, contoh 31/12/2026. Bila ditolak, coba 31-Dec-2026.', **pr)
            else: dv(ws, sel, type='textLength', operator='lessThanOrEqual', formula1='100', error='Terlalu panjang.', **pr)
        jenis_kolom = {f['x']: f for f in kolom}; akhir = AWAL + baris - 1
        if contoh is not None:
            for i, b in enumerate(contoh):
                for x, v in b.items():
                    c = ws[f'{huruf_kolom[x]}{AWAL + i}']; c.value = v; c.number_format = FORMAT.get(jenis_kolom[x]['t'], 'General')
                    if jenis_kolom[x].get('hitung') or jenis_kolom[x].get('rumus'): c.font = huruf(bold=bool(jenis_kolom[x].get('hitung')), color=TINTA)
            return ws
        for r in range(AWAL, akhir + 1):
            for x, t in rumus(lambda k: f'{huruf_kolom[k]}{r}', r).items():
                c = ws[f'{"A" if x == "_cek" else "B" if x == "_dibuat" else huruf_kolom[x]}{r}']; c.value = t
                if x in jenis_kolom: c.number_format = FORMAT.get(jenis_kolom[x]['t'], 'General').replace('@', 'General'); c.font = huruf(bold=bool(jenis_kolom[x].get('hitung')), color=TINTA)
                else: c.font = huruf(bold=True)
                if x == '_dibuat': c.alignment = tengah
        rg = f'A{AWAL}:A{akhir}'
        ws.conditional_formatting.add(rg, FormulaRule(formula=[f'A{AWAL}="OK"'], fill=isi('DDEFE3'), font=Font(color='1D5B37', bold=True)))
        ws.conditional_formatting.add(rg, FormulaRule(formula=[f'LEN(A{AWAL})>2'], fill=isi('FDE2DF'), font=Font(color='8E1D16', bold=True)))
        # Bagian yang ditutup Jenis Penghasilan pegawai itu menjadi abu-abu di barisnya
        for x, t in [(x, t) for x, t in (kunci or {}).items() if x in huruf_kolom]: ws.conditional_formatting.add(f'{huruf_kolom[x]}{AWAL}:{huruf_kolom[x]}{akhir}', FormulaRule(formula=[f'${huruf_kolom["_jenis"]}{AWAL}="{t}"'], fill=isi('C9D1CF'), font=Font(color='8A9694')))
        if depan:
            for t, w in (('BPMP', 'DDEFE3'), ('BPA', STABILO)): ws.conditional_formatting.add(f'B{AWAL}:B{akhir}', FormulaRule(formula=[f'LEFT(B{AWAL},{len(t)})="{t}"'], fill=isi(w)))
        return ws

    # ---------- Keterangan: penjelasan lengkap setiap kolom ----------
    def keterangan(s, bagian):
        ket = s.wb.create_sheet('Keterangan', 1); ket.sheet_view.showGridLines = False; ket.sheet_properties.tabColor = STABILO
        ket['A1'] = 'Keterangan setiap kolom'; ket['A1'].font = huruf(bold=True, size=16, color=TINTA); ket.row_dimensions[1].height = 26
        for a, w in zip('ABCDE', (40, 24, 36, 30, 95)): ket.column_dimensions[a].width = w
        r = 3
        for judul, kolom in bagian:
            c = ket.cell(r, 1, judul); c.font = huruf(bold=True, size=13, color=TINTA); r += 1
            for i, t in enumerate(['Kolom', 'Sifat', 'Format isian', 'Contoh', 'Penjelasan']):
                c = ket.cell(r, i + 1, t); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = kiri
            r += 1
            for f in kolom:
                for i, t in enumerate([f['l'], sifat(f), '' if f.get('hitung') else f['fmt'], '' if f.get('hitung') else f['eg'], f.get('h') or '']):
                    c = ket.cell(r, i + 1, t); c.alignment = Alignment(vertical='top', wrap_text=True); c.border = kotak; c.number_format = '@'
                ket.cell(r, 1).font = huruf(bold=True); c = ket.cell(r, 2); c.fill = isi(warna(f)); c.font = huruf(color='FFFFFF' if f.get('hitung') else '142423')
                ket.row_dimensions[r].height = 15.5 * max(1, -(-len(f.get('h') or '') // 95), -(-len(f['fmt']) // 34), -(-len(f['l']) // 38)) + 3; r += 1
            r += 1
    def simpan(s):
        s.kamus.freeze_panes = 'A2'; s.wb.move_sheet('Kamus', len(s.wb.sheetnames)); s.wb.save(f'{sys.argv[2]}/{s.berkas}.xlsx')


SUB = 'Isi file ini, simpan, lalu impor di alamat di bawah untuk mengunduh XML-nya. Datanya tidak diunggah ke internet. Bukan aplikasi resmi DJP.'
TIPS = ['Kolom NIK, NPWP, ID TKU, dan NIP sudah berformat Teks. Saat menyalin dari file lain, pakai Tempel Khusus > Nilai (Paste Values) agar formatnya tidak berubah.',
        'NIK yang tersimpan sebagai angka akan rusak: digit ke-16 berubah menjadi 0. Generator akan memperingatkan bila ini terjadi.',
        'Isi angka tanpa Rp. Tarif ditulis tanpa tanda persen: 5 berarti 5%, 0,25 berarti 0,25%.',
        'Jangan mengubah judul kolom dan nama sheet. Penjelasan setiap kolom ada di sheet Keterangan. Sheet Contoh tidak ikut dibaca.']
WARNA = [(KORAL, 'Wajib diisi', 'Kolom ini tidak boleh kosong.'), (STABILO, 'Isi bila ada', 'Kosong dianggap 0 atau tidak ada.'), (ABU, 'Boleh kosong, otomatis', 'Diisi sendiri oleh generator. Isi hanya bila berbeda dari biasanya.')]
def cek(R, nik, wajib, tambahan, isi_baris, r):
    u = [f'IF(TRIM({nik})="","NIK belum diisi"', f'IF(LEN({nik})<>16,"NIK harus 16 digit"', f'IF(ISNUMBER({nik}),"NIK harus format Teks"'] + [f'IF({R(f["x"])}="","Isi: {f["l"][:24]}"' for f in wajib] + tambahan
    return f'=IF({isi_baris}=0,"",' + ','.join(u) + ',"OK"' + ')' * len(u) + ')'


# ========== Pegawai tetap dan PNS: tab per bulan, lalu BPA1 / BPA2 ==========
def setahun(k, berkas, judul, BARIS=500):
    T = D['T'][k]; TAB = D['TAB']; nm = T['nama']; b = Buku(berkas, judul, D['VT']['tetap'] if k == 'A1' else None); bk, ak = T['bulan']['kolom'], T['akhir']['kolom']
    hb = {f['x']: L(3 + i) for i, f in enumerate(bk)}; ha = {f['x']: L(2 + i) for i, f in enumerate(ak)}; END = AWAL + BARIS - 1; komp = T['komponen']
    B = lambda i, x: f"{TAB[i]}!${hb[x]}${AWAL}:${hb[x]}${JANGKAU}"      # kolom x di tab bulan ke-i (0 = Januari)
    A = lambda x: f"'{nm}'!${ha[x]}${AWAL}:${ha[x]}${JANGKAU}"
    # Tabel PTKP dan TER di sheet Kamus
    q = 30; pt = list(D['PTKP'].items())
    kp = b.tulis_daftar(q, 'Status PTKP (hitung)', [p for p, _ in pt]); kr = b.tulis_daftar(q + 1, 'PTKP setahun (Rp)', [v for _, v in pt]); kg = b.tulis_daftar(q + 2, 'Kelompok TER', ['ABC'.index(D['GOL'][p]) + 1 for p, _ in pt]); bawah, tarif = [], []
    for i, g in enumerate('ABC'):
        t = D['TER'][g]; bawah.append(b.tulis_daftar(q + 3 + 2 * i, f'TER {g}: bruto di atas', [-1] + [x[0] for x in t[:-1]])); tarif.append(b.tulis_daftar(q + 4 + 2 * i, f'TER {g}: tarif (%)', [x[1] for x in t]))
    # Pembanding NIK memakai = dan MATCH, bukan COUNTIF/SUMIF: dua fungsi itu membaca NIK sebagai angka 15 digit sehingga NIK yang mirip tercampur
    def rumus_bulan(i):
        def f(R, r):
            n = R('CounterpartTin'); m = i + 1; henti = f'IFERROR(INDEX({A("TaxPeriodMonthEnd")},MATCH({n},{A("CounterpartTin")},0)),-1)'
            if m < 12: dibuat = f'=IF({n}="","",IF({henti}={m},"{nm}","BPMP"))'
            else: dibuat = f'=IF({n}="","",IF({henti}=-1,"{nm}, tambahkan ke tab {nm}",IF(AND({henti}>0,{henti}<12),"BPMP","{nm}")))'
            gol = f'INDEX({kg},MATCH({R("StatusTaxExemption")},{kp},0))'
            tambahan = [f'IF(N({R("Gross")})<=0,"Isi penghasilan bruto"', f'IF(SUMPRODUCT(--(${hb["CounterpartTin"]}${AWAL}:${hb["CounterpartTin"]}${JANGKAU}={n}))>1,"NIK ganda di bulan ini"', f'IF(AND(N({henti})>0,N({henti})<{m}),"Sudah lewat Bulan Terakhir"', f'IF(AND(LEFT({R("CounterpartOpt")},3)="WNA",{R("CounterpartPassport")}=""),"WNA: isi nomor paspor"']
            return {'_cek': cek(R, n, [x for x in bk if x.get('r') and x['x'] != 'CounterpartTin'], tambahan, f'COUNTA({R("_nama")}:{R(komp[-1])})', r), '_dibuat': dibuat,
                    'Gross': f'=IF({n}="","",SUM({R(komp[0])}:{R(komp[-1])}))',
                    'Rate': f'=IF({n}="","",IF(B{r}<>"BPMP","",IFERROR(INDEX(CHOOSE({gol},{",".join(tarif)}),MATCH({R("Gross")}-0.001,CHOOSE({gol},{",".join(bawah)}),1)),"")))',
                    '_pph': f'=IF({n}="","",IF(B{r}<>"BPMP","Lihat {nm}",IF({R("Rate")}="","",ROUND({R("Gross")}*{R("Rate")}/100,0))))'}
        return f
    def rumus_akhir(R, r):
        n = R('CounterpartTin'); nk = f'${ha["CounterpartTin"]}{r}'; henti = f'IF({R("TaxPeriodMonthEnd")}="",12,{R("TaxPeriodMonthEnd")})'
        cocok = lambda i: f'MATCH({nk},{B(i, "CounterpartTin")},0)'
        def cari(x, urut):
            t = '""'
            for i in reversed(urut): t = f'IFERROR(INDEX({B(i, x)},{cocok(i)}),{t})'
            return f'=IF({n}="","",{t}&"")'
        mulai = '""'
        for i in reversed(range(12)): mulai = f'IF(ISNUMBER({cocok(i)}),{i + 1},{mulai})'
        jumlah = lambda x: f'=IF({n}="","",' + '+'.join(f'SUMPRODUCT(--({B(i, "CounterpartTin")}={nk}),{B(i, x)})' for i in range(12)) + ')'
        bln = f'({henti}-N({R("TaxPeriodMonthStart")})+1)'; setahunkan = f'{R("StatusOfWithholding")}="Disetahunkan"'; pkp = R('_pkp')
        lapis = '+'.join(f'MAX(0,MIN({pkp},{a})-{z})*{t}%' for z, a, t in [(0, 60000000, 5), (60000000, 250000000, 15), (250000000, 500000000, 25), (500000000, 5000000000, 30), (5000000000, '9E+99', 35)])
        gross = f'{R("GrossUpOpt")}="Ya"' if 'GrossUpOpt' in ha else 'FALSE'
        tambahan = [f'IF({R("TaxPeriodMonthStart")}="","NIK tidak ada di tab bulanan"', f'IF(N({R("TaxPeriodMonthStart")})>{henti},"Bulan terakhir < mulai"', f'IF(SUMPRODUCT(--(${ha["CounterpartTin"]}${AWAL}:${ha["CounterpartTin"]}${JANGKAU}={nk}))>1,"NIK ganda"', f'IF(OR({R("TaxExemptOpt")}="",{R("TaxExemptOpt")}=0),"PTKP belum diisi"', f'IF(N({R("_bruto")})<=0,"Bruto masih 0"', f'IF(AND({R("StatusOfWithholding")}="",{bln}<12),"Pilih Partial / Annualized"']
        o = {'_cek': cek(R, n, [], tambahan, f'COUNTA({n},{R("TaxPeriodMonthEnd")})', r), '_nama': cari('_nama', range(11, -1, -1)), 'TaxExemptOpt': cari('StatusTaxExemption', range(12)), 'CounterpartPosition': cari('Position', range(11, -1, -1)), 'TaxObjectCode': cari('TaxObjectCode', range(11, -1, -1)),
             'TaxPeriodMonthStart': f'=IF({n}="","",{mulai})', **{x: jumlah(x) for x in komp + T['kurang']},
             '_bruto': f'=IF({n}="","",SUM({R(komp[0])}:{R(komp[-1])}))',
             '_biaya': f'=IF({n}="","",ROUND(MIN({R("_bruto")}*5%,{bln}*IF(LEFT({R("TaxObjectCode")},9)="21-100-02",200000,500000)),0))',
             '_neto': f'=IF({n}="","",{R("_bruto")}-{R("_biaya")}-N({R("PensionContributionJhtThtFee")})-N({R("Zakat")}))',
             '_ptkp': f'=IF({n}="","",IFERROR(INDEX({kr},MATCH({R("TaxExemptOpt")},{kp},0)),""))',
             '_pkp': f'=IF({n}="","",IF({R("_ptkp")}="","",ROUNDDOWN(ROUND(MAX(0,IF({setahunkan},{R("_neto")}*12/{bln},{R("_neto")})-{R("_ptkp")})/1000,6),0)*1000))',
             '_setahun': f'=IF({n}="","",IF({gross},"Dihitung Coretax",IF({pkp}="","",ROUND(ROUND({lapis},0)*IF({setahunkan},{bln}/12,1),0))))',
             **{f'_p{i + 1}': f'=IF({n}="","",IF({i + 1}>={henti},"",SUMPRODUCT(--({B(i, "CounterpartTin")}={nk}),{B(i, "_pph")})))' for i in range(11)},
             '_lalu': f'=IF({n}="","",SUM({R("_p1")}:{R("_p11")}))', '_kurang': f'=IF({n}="","",IF(ISNUMBER({R("_setahun")}),{R("_setahun")}-N({R("_lalu")}),""))'}
        return o
    for i, t in enumerate(TAB):
        ket = f'Isi penghasilan bulan {D["B"][i]} saja. Mulai bulan berikutnya, salin data pegawai dari tab bulan sebelumnya (kecuali kolom Penghasilan Bruto, Tarif, dan PPh), lalu ubah angkanya.' if i < 11 else f'Isi penghasilan bulan Desember saja. Bulan ini tidak dibuatkan BPMP: angkanya dijumlahkan ke tab {nm}.'
        b.lembar(t, f'BPMP bulan {D["B"][i]}' if i < 11 else 'Penghasilan bulan Desember', ket, bk, rumus_bulan(i), BARIS, f'OTOMATIS\n{nm} bila ini bulan terakhirnya', tab=TINTA if i < 11 else KORAL)
    b.lembar(nm, f'{nm} masa pajak terakhir', 'Cukup isi NIK. Bulan Terakhir diisi bila pegawai berhenti sebelum Desember. Kolom hijau menarik dan menjumlahkan data dari tab bulanan.', ak, rumus_akhir, BARIS, tab=KORAL)
    b.lembar('Contoh BPMP', 'CONTOH PENGISIAN: BPMP bulan Maret', 'Sari berhenti di bulan Maret, jadi di bulan ini ia masuk ' + nm + ' dan PPh-nya dihitung di sana. Sheet contoh tidak ikut dibaca.', bk, None, 0, 'OTOMATIS', D['C'][k]['bpmp'], ABU)
    for r, t in ((AWAL, 'BPMP'), (AWAL + 1, nm)): b.wb['Contoh BPMP'][f'B{r}'] = t; b.wb['Contoh BPMP'][f'B{r}'].alignment = tengah
    b.lembar('Contoh ' + nm, 'CONTOH PENGISIAN: ' + nm, 'Yang diketik hanya NIK dan Bulan Terakhir Sari. Angka lainnya hasil penjumlahan tab bulanan. Sheet contoh tidak ikut dibaca.', ak, None, 0, None, D['C'][k]['akhir'], ABU)
    def rekap(r0):
        m = b.m; b.bab(r0, '2. Buka tab bulan yang mau diisi (jumlahnya terisi sendiri)')
        for i, t in enumerate(['Tab', 'Isi', 'Jumlah BPMP', 'Jumlah ' + nm, 'Total PPh BPMP', 'PPh masa terakhir ' + nm]):
            c = m.cell(r0 + 1, 2 + i, t); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = kiri
        for i, t in enumerate(TAB):
            r = r0 + 2 + i; b.tautan(r, t); h = i + 1; m.cell(r, 3, f'BPMP {D["B"][i]}' if i < 11 else f'Dijumlahkan ke {nm}')
            kode = f'{TAB[i]}!$B${AWAL}:$B${JANGKAU}'; e = A('TaxPeriodMonthEnd'); saring = f'--({A("CounterpartTin")}<>""),--({e}={h})' if i < 11 else f'--({A("CounterpartTin")}<>""),(({e}="")+({e}=12))'
            m.cell(r, 4, f'=COUNTIF({kode},"BPMP")'); m.cell(r, 5, f'=SUMPRODUCT({saring})'); m.cell(r, 6, f'=SUMIF({kode},"BPMP",{B(i, "_pph")})'); m.cell(r, 7, f'=SUMPRODUCT({saring},{A("_kurang")})')
            for c in range(2, 8): m.cell(r, c).border = kotak
            for c in (6, 7): m.cell(r, c).number_format = '#,##0'
        r = r0 + 14; b.tautan(r, nm); m.cell(r, 3, 'Pegawai di masa terakhirnya')
        m.cell(r, 4, f'=IF(COUNTIF({TAB[11]}!$B${AWAL}:$B${JANGKAU},"*tambahkan*")=0,"",COUNTIF({TAB[11]}!$B${AWAL}:$B${JANGKAU},"*tambahkan*")&" pegawai Desember belum ada di tab {nm}. Salin NIK-nya ke sana.")').font = huruf(bold=True, color='8E1D16')
        return r + 1
    b.isi_mulai = rekap
    b.mulai(SUB, None, None,
        [f'Setiap bulan, isi tab bulannya. Tarif TER dan PPh dipotong terhitung sendiri. Untuk bulan berikutnya, salin isi kolom Nama sampai sebelum Penghasilan Bruto dari tab bulan sebelumnya, lalu kolom Pengurang. Kolom hijau tidak perlu disalin karena sudah berumus.',
         f'Pegawai berhenti, misalnya Maret: isi penghasilan Maret di tab BPMP_Mar, lalu ketik NIK-nya di tab {nm} dengan Bulan Terakhir 3. Ia mendapat {nm}, bukan BPMP Maret.',
         'Masa pajak dipilih di halaman web. Tanggal pemotongan otomatis akhir bulan, atau isi di baris pegawainya.',
         f'Akhir tahun: isi tab Desember, lalu salin semua NIK-nya ke tab {nm}. Penghasilan setahun dan PPh Januari sampai November terjumlah sendiri menurut NIK.',
         f'Baru mulai memakai file ini di tengah tahun? Kolom hijau di tab {nm} boleh ditimpa: ketik jumlah setahunnya dan jumlah PPh BPMP sebelumnya.',
         f'Rumus tersedia untuk {BARIS} pegawai. Lebih dari itu, tarik rumus baris terakhir ke bawah, paling jauh sampai baris {JANGKAU}.'] + TIPS,
        WARNA + [(RUMUS, 'Otomatis, boleh ditimpa', 'Sudah berisi rumus. Ketik angka hanya bila hasilnya perlu diganti.'), (TINTA, 'Otomatis, jangan diisi', 'Hasil hitungan untuk mencocokkan.')])
    b.keterangan([('Tab bulanan', bk), ('Tab ' + nm, ak)]); b.simpan()


# ========== Selain pegawai tetap ==========
def lain():
    J = D['J']['BP21']; b = Buku('Template-Selain-Pegawai-Tetap', 'Template selain pegawai tetap (BP21)', D['VT']['lain']); fs = J['fields']
    def rumus(R, r): return {'_cek': cek(R, R('CounterpartTin'), [f for f in fs if f.get('r') and f['x'] != 'CounterpartTin'], [], f'COUNTA({R(fs[0]["x"])}:{R(fs[-1]["x"])})', r)}
    b.lembar(J['sheet'], J['judul'], J['ket'] + '. Penjelasan setiap kolom ada di sheet Keterangan.', fs, rumus, 1000)
    b.lembar('Contoh BP21', 'CONTOH PENGISIAN: ' + J['judul'], 'Data di sheet contoh ini tidak ikut terbaca generator.', fs, None, 0, None, [{'_nama': 'Rina (contoh), pengajar', 'CounterpartTin': '3273015708950002', 'StatusTaxExemption': 'TK/0', 'TaxObjectCode': '21-100-18 - Imbalan kepada Penasihat, Pengajar, Pelatih, Penceramah, Penyuluh, dan Moderator', 'Gross': 5000000, 'Document': 'Kontrak', 'DocumentNumber': 'KTR-001/2026', 'DocumentDate': datetime.date(2026, 10, 1)}], ABU)
    def buka(r): b.bab(r, '2. Buka sheet yang sesuai'); b.tautan(r + 1, J['sheet']); b.m.cell(r + 1, 3, 'BP21'); b.m.cell(r + 1, 4, J['ket']); return r + 2
    b.isi_mulai = buka
    b.mulai(SUB, 'Isi ANGKA 1-12, bukan nama bulan (1 = Januari, 12 = Desember).', 'Hari/bulan/tahun, contoh 31/12/2026.', ['Satu baris untuk satu pembayaran. Nomor dan tanggal dokumen wajib diisi.'] + TIPS, WARNA)
    b.keterangan([(J['sheet'], fs)]); r0 = b.kol + 1
    for i, (t, nilai) in enumerate([('Kode BP21', [o[0] for o in D['O']]), ('Jenis penghasilan', [o[1] for o in D['O']]), ('DPP (%)', [o[2] for o in D['O']]), ('Cara tarif', [{'TER': 'TER bulanan', 'PS17': 'Tarif Pasal 17', 'HARIAN': 'TER harian 0% / 0,5%', 'PESANGON': 'Final pesangon', 'PENSIUN': 'Final 0% / 5%'}.get(o[3], f'Final {o[3]}%') for o in D['O']])]): b.tulis_daftar(r0 + i, t, nilai)
    b.simpan()

# ========== Instansi pemerintah: DTP dan non-DTP dalam satu pegawai ==========
def instansi(BARIS=200):
    IP = D['IP']; TAB = D['TAB']; KB, KS, KH = (IP['KOL'][k]['kolom'] for k in ('bulan', 'setahun', 'akhir')); SET, HIT = IP['TAB']['setahun'], IP['TAB']['akhir']; NON, DTP = IP['NON'], IP['DTP']
    b = Buku('Template-Pegawai-pada-Instansi-Pemerintah', 'Pegawai pada Instansi Pemerintah', D['VT']['instansi']); END = JANGKAU; NOL, NIK = 'PensionContributionJhtThtFee', 'CounterpartTin'
    LJ = dict(IP['JENIS']); KUNCI = {**{x: LJ['dtp'] for x in NON + ['_nb', '_nt', '_np']}, **{x: LJ['non'] for x in DTP + ['_db', '_dt', '_dp']}}
    lebih = lambda R, xs, p, j, nama: f'IF(AND({R("_jenis")}="{LJ[j]}",SUM({R(xs[0])}:{R(xs[-1])})+N({R(p)})>0),"Bagian {nama} harus kosong"'; jenis = lambda R: [lebih(R, NON, '_np', 'dtp', 'non-DTP'), lebih(R, DTP, '_dp', 'non', 'DTP')]
    # Jenis Penghasilan mengikuti status kepegawaian sampai pengguna memilih sendiri
    bawaan = lambda R: f'=IF({R("_status")}="","",' + ''.join(f'IF({R("_status")}="{st}","{LJ[j]}",' for st, j in IP['BAWAAN'].items()) + '""' + ')' * (len(IP['BAWAAN']) + 1)
    kol = lambda f, mula: {x['x']: L(mula + i) for i, x in enumerate(f)}
    bantu = [dict(x=x, l=l, t='bulat', g='Pembantu rumus, jangan diubah', hitung=1, h='') for x, l in [('_ms', 'Baris Jumlah Setahun'), ('_mp', 'Baris Jumlah Setahun Terisi'), ('_akh', 'Bulan Akhir'), ('_lm', 'Bulan Data Terakhir'), ('_kode', 'Kode'), ('_k1', 'Urutan BPA1'), ('_k2', 'Urutan BPA2')] + [(f'_m{i}', f'Baris {TAB[i]}') for i in range(12)]]
    # Satu NIK boleh beberapa baris dalam sebulan. Kunci berawalan huruf, karena SUMIF membaca NIK 16 digit sebagai angka 15 digit
    KBB = KB + [dict(x=x, l=l, t='teks' if x == '_kunci' else 'bulat', g='Pembantu rumus, jangan diubah', hitung=1, h='') for x, l in (('_kunci', 'Kunci NIK'), ('_ke', 'Baris ke berapa'))]
    HK = KH + bantu; hb, hs, hh = kol(KBB, 3), kol(KS, 2), kol(HK, 2)
    B = lambda i, x: f'{TAB[i]}!${hb[x]}${AWAL}:${hb[x]}${END}'
    JB = lambda i, x, nik, baris: f'IF(ISNUMBER({baris}),SUMIF({B(i, "_kunci")},"N"&{nik},{B(i, x)}),0)'  # jumlah semua baris NIK itu di satu bulan
    S = lambda x: f"'{SET}'!${hs[x]}${AWAL}:${hs[x]}${END}"
    H = lambda x: f"'{HIT}'!${hh[x]}${AWAL}:${hh[x]}${END}"
    q = 30; pt = list(D['PTKP'].items())
    kp = b.tulis_daftar(q, 'Status PTKP (hitung)', [p for p, _ in pt]); kr = b.tulis_daftar(q + 1, 'PTKP setahun (Rp)', [v for _, v in pt]); kg = b.tulis_daftar(q + 2, 'Kelompok TER', ['ABC'.index(D['GOL'][p]) + 1 for p, _ in pt]); bawah, tarif = [], []
    for i, g in enumerate('ABC'):
        t = D['TER'][g]; bawah.append(b.tulis_daftar(q + 3 + 2 * i, f'TER {g}: bruto di atas', [-1] + [x[0] for x in t[:-1]])); tarif.append(b.tulis_daftar(q + 4 + 2 * i, f'TER {g}: tarif (%)', [x[1] for x in t]))
    ptkp = lambda x: f'INDEX({kr},MATCH({x},{kp},0))'; bpa1 = lambda s: f'OR({s}="PPPK",{s}="Pegawai tetap lain")'

    def rumus_bulan(i):
        m = i + 1
        def f(R, r):
            n = R(NIK); cocok = f'MATCH({n},{H(NIK)},0)'; henti = f'IFERROR(IF(INDEX({H("TaxPeriodMonthEnd")},{cocok})="",12,INDEX({H("TaxPeriodMonthEnd")},{cocok})),0)'; akhir = f'IF({bpa1(R("_status"))},"BPA1","BPA2")'
            bp = f'IF(AND({R("_nb")}>0,{R("_db")}>0),"2 BPMP","BPMP")'
            dibuat = f'IF({henti}={m},{akhir},{bp})' if m < 12 else f'IF({henti}=0,{akhir}&", tambahkan ke {HIT}",IF({henti}<12,{bp},{akhir}))'
            sama = '*'.join(f'(${hb[x]}${AWAL}:${hb[x]}${END}={R(x)})' for x in (NIK, '_nb', '_db')); kunci = f'${hb["_kunci"]}${AWAL}:${hb["_kunci"]}${END}'; banyak = f'COUNTIF({kunci},{R("_kunci")})'
            dibuat = f'{dibuat}&IF({banyak}>1,", baris "&{R("_ke")}&" dari "&{banyak},"")'
            tambahan = jenis(R) + [f'IF({R("_nb")}+{R("_db")}<=0,"Isi penghasilan"', f'IF(SUMPRODUCT({sama})>1,"Ada baris yang sama persis"', f'IF(AND({henti}>0,{henti}<{m}),"Sudah lewat Bulan Terakhir"', f'IF(AND({R("_status")}="PPPK",{R("_jenis")}<>"{LJ["dtp"]}",N({R("d1")})>0),"Gaji PPPK biasanya non-DTP"']
            o = {'_cek': cek(R, n, [x for x in KB if x.get('r') and x['x'] != NIK], tambahan, f'COUNTA({R("_nama")}:{R("Position")})', r), '_dibuat': f'=IF({n}="","",{dibuat})', '_jenis': bawaan(R), '_kunci': f'=IF({n}="","","N"&{n})', '_ke': f'=IF({n}="","",COUNTIF(${hb["_kunci"]}${AWAL}:{R("_kunci")},{R("_kunci")}))'}
            for ks, nb, nt, np in ((NON, '_nb', '_nt', '_np'), (DTP, '_db', '_dt', '_dp')):
                gol = f'INDEX({kg},MATCH({R("StatusTaxExemption")},{kp},0))'
                o[nb] = f'=IF({n}="","",SUM({R(ks[0])}:{R(ks[-1])}))'
                o[nt] = f'=IF({n}="","",IF(OR({R(nb)}=0,ISNUMBER(SEARCH("BPA",B{r}))),"",IFERROR(INDEX(CHOOSE({gol},{",".join(tarif)}),MATCH({R(nb)}-0.001,CHOOSE({gol},{",".join(bawah)}),1)),"")))'
                o[np] = f'=IF({n}="","",IF(ISNUMBER(SEARCH("BPA",B{r})),"Lihat {HIT}",IF({R(nb)}=0,0,IF({R(nt)}="","",ROUND({R(nb)}*{R(nt)}/100,0)))))'
            return o
        return f
    def rumus_setahun(R, r):
        n = R(NIK); return {'_cek': cek(R, n, [], jenis(R) + [f'IF(SUMPRODUCT(--(${hs[NIK]}${AWAL}:${hs[NIK]}${END}={n}))>1,"NIK ganda"', f'IF(ISNA(MATCH({n},{H(NIK)},0)),"Tambahkan ke {HIT}"', f'IF(N(INDEX({H("_ab")},MATCH({n},{H(NIK)},0)))=0,"Isi penghasilan setahun"', f'IF(AND({R("StatusOfWithholding")}="",OR(N({R("TaxPeriodMonthStart")})>1,AND(N({R("TaxPeriodMonthEnd")})>0,N({R("TaxPeriodMonthEnd")})<12))),"Pilih Partial / Annualized"'], f'SUMPRODUCT(LEN({R("_nama")}:{R("d9")}))', r), '_jenis': bawaan(R),
            **{t: f'=IF({n}="","",SUM({R(k[0])}:{R(k[-1])}))' for t, k in (('_nb', NON), ('_db', DTP))}}
    def rumus_hitung(R, r):
        n = R(NIK); ak = R('_akh'); ada = lambda f: f'=IF({n}="","",IF(AND({R("_lm")}=0,{R("_ms")}=""),"",{f}))'; ms, mp = R('_ms'), R('_mp'); awal = f'IF({R("_mulai")}="",1,{R("_mulai")})'
        # Jumlah setahun dipakai bila penghasilannya terisi; selain itu tab bulanan dijumlahkan sampai bulan terakhir
        jml = lambda xs: f'IF({mp}<>"",' + '+'.join(f'N(INDEX({S(x)},{mp}))' for x in xs) + ',' + '+'.join(JB(i, x, n, R(f'_m{i}')) for x in xs for i in range(12)) + ')'
        # Bruto setahun diketik tetapi bulan sebelumnya tidak lengkap: PPh-nya tidak ditebak, KB/LB dikosongkan
        pph = lambda x, bruto: f'IF(IF({ms}="","",INDEX({S(x)},{ms})&"")<>"",N(INDEX({S(x)},{ms})),IF({bruto}=0,0,IF(AND({mp}<>"",COUNT({R("_m0")}:{R("_m11")})-({R("_lm")}={ak})<{ak}-{awal}),"",' + '+'.join(f'{JB(i, x, n, R(f"_m{i}"))}*({i + 1}<{ak})' for i in range(11)) + ')))'
        pilih = lambda x, urut: f'IF(N({urut})=0,INDEX({S(x)},{ms}),CHOOSE({urut},' + ','.join(f'INDEX({B(i, x)},{R(f"_m{i}")})' for i in range(12)) + '))'
        bulan1 = '0'
        for i in reversed(range(12)): bulan1 = f'IF(ISNUMBER({R(f"_m{i}")}),{i + 1},{bulan1})'
        lapis = lambda p: 'ROUND(' + '+'.join(f'MAX(0,MIN({p},{a})-{z})*{t}%' for z, a, t in [(0, 60000000, 5), (60000000, 250000000, 15), (250000000, 500000000, 25), (500000000, 5000000000, 30), (5000000000, '9E+99', 35)]) + ',0)'
        bln = f'({ak}-{awal}+1)'; th = f'{R("StatusOfWithholding")}="Disetahunkan"'; biaya = lambda x: f'ROUND(MIN({x}*5%,{bln}*IF(LEFT({R("_kode")},9)="21-100-02",200000,500000)),0)'
        pkp = lambda net: f'ROUNDDOWN(ROUND(MAX(0,({net})*IF({th},12/{bln},1)-{ptkp(R("_ptkp"))})/1000,6),0)*1000'; pajak = lambda k: f'ROUND({lapis(k)}*IF({th},{bln}/12,1),0)'; dua = f'COUNT({R("_neto1")},{R("_pph1")})'
        bolong = f'COUNT({R("_m0")}:{R("_m11")})<>{bln}'
        tambahan = [f'IF(AND({R("_lm")}=0,{ms}=""),"NIK tidak ada di tab bulanan"', f'IF(SUMPRODUCT(--(${hh[NIK]}${AWAL}:${hh[NIK]}${END}={n}))>1,"NIK ganda"', f'IF({R("_status")}="","Isi status kepegawaian"', f'IF(ISERROR({R("_ap")}),"Periksa PTKP"',
            f'IF(AND({dua}>0,{R("_form")}="BPA1"),"Dua instansi: bukan untuk PPPK"', f'IF(AND({dua}>0,{R("_bb")}>0),"Dua instansi: harus semua DTP"', f'IF(AND({dua}>0,{th}),"Dua instansi: jangan disetahunkan"', f'IF(AND({dua}>0,OR({dua}<2,{R("PrevWhTaxSlip")}="")),"Lengkapi data BPA2 gaji pokok"', f'IF(AND({dua}=0,{R("PrevWhTaxSlip")}<>""),"Isi neto dan PPh BPA2 itu"', f'IF({R("_ab")}=0,"Isi penghasilan setahun"', f'IF(AND({mp}="",{bolong}),"Ada bulan yang kosong"', f'IF(AND({R("StatusOfWithholding")}="",{bln}<12),"Pilih Partial / Annualized"']
        o = {'_cek': cek(R, n, [], tambahan, f'LEN({n}&{R("TaxPeriodMonthEnd")})', r), NIK: f'=IF(INDEX({S(NIK)},ROW()-{AWAL - 1})="","",INDEX({S(NIK)},ROW()-{AWAL - 1}))',
             **{x: f'=IF({n}="","",IF({ms}="","",IF(INDEX({S(x)},{ms})="","",INDEX({S(x)},{ms}))))' for x in ('TaxPeriodMonthEnd', 'StatusOfWithholding', 'CounterpartNipNrp', 'CounterpartRank')}, '_akh': f'=IF({n}="","",IF({R("TaxPeriodMonthEnd")}="",12,{R("TaxPeriodMonthEnd")}))', '_ms': f'=IF({n}="","",IFERROR(MATCH({n},{S(NIK)},0),""))', '_mp': f'=IF({n}="","",IF({ms}="","",IF(N(INDEX({S("_nb")},{ms}))+N(INDEX({S("_db")},{ms}))>0,{ms},"")))',
             **{f'_m{i}': f'=IF({n}="","",IF({i + 1}>{ak},"",IFERROR(MATCH({n},{B(i, NIK)},0),"")))' for i in range(12)}, '_lm': f'=IF({n}="","",MAX(' + ','.join(f'IF(ISNUMBER({R(f"_m{i}")}),{i + 1},0)' for i in range(12)) + '))',
             '_mulai': ada(f'IF(IF({ms}="",0,N(INDEX({S("TaxPeriodMonthStart")},{ms})))>0,INDEX({S("TaxPeriodMonthStart")},{ms}),IF({mp}<>"",1,MAX(1,{bulan1})))'), '_nama': ada(pilih('_nama', R('_lm')) + '&""'), '_status': ada(pilih('_status', R('_lm')) + '&""'), '_kode': ada(pilih('TaxObjectCode', R('_lm')) + '&""'), '_ptkp': ada(pilih('StatusTaxExemption', f'({bulan1})') + '&""'), '_form': ada(f'IF({bpa1(R("_status"))},"BPA1","BPA2")'),
             '_ab': ada(jml(['_nb', '_db'])), '_aj': ada(biaya(R('_ab'))), '_iz': ada(jml([NOL, 'Zakat'])), '_an': ada(f'{R("_ab")}-{R("_aj")}-{R("_iz")}+N({R("_neto1")})'), '_ak': ada(pkp(R('_an'))), '_ap': ada(f'{pajak(R("_ak"))}-N({R("_pph1")})'),
             '_bb': ada(jml(['_nb'])), '_bj': ada(biaya(R('_bb'))), '_bk': ada(pkp(f'{R("_bb")}-{R("_bj")}-{R("_iz")}')), '_bp': ada(pajak(R('_bk'))), '_bs': ada(pph('_np', R('_bb'))), '_bl': ada(f'IF({R("_bs")}="","",{R("_bp")}-{R("_bs")})'),
             '_dp': ada(f'{R("_ap")}-{R("_bp")}'), '_ds': ada(pph('_dp', f'({R("_ab")}-{R("_bb")})')), '_dl': ada(f'IF({R("_ds")}="","",{R("_dp")}-{R("_ds")})'), '_jum': ada(f'IF(OR({R("_bl")}="",{R("_dl")}=""),"",{R("_bl")}+{R("_dl")})'),
             '_t1': ada(f'IF({R("_bl")}="","Lihat KB/LB di Coretax",IF({R("_bl")}>0,"Potong "&FIXED({R("_bl")},0),IF({R("_bl")}<0,"Kembalikan "&FIXED(-{R("_bl")},0),"Nihil")))'), '_t2': ada(f'IF({R("_dl")}="","Lihat KB/LB di Coretax",IF({R("_dl")}>0,"Tambahan DTP "&FIXED({R("_dl")},0),IF({R("_dl")}<0,"LB DTP "&FIXED(-{R("_dl")},0)&", tidak dikembalikan","Nihil")))'),
             **{f'_k{j}': ada(f'IF({R("_form")}="BPA{j}",COUNTIF(${hh["_form"]}${AWAL}:{R("_form")},"BPA{j}"),"")') for j in (1, 2)}}
        return o
    for i, t in enumerate(TAB):
        ket = 'Isi bagian NON-DTP, bagian DTP, atau keduanya, bulan ini saja. Bila keduanya terisi, pegawai mendapat dua BPMP dengan TER masing-masing. NIK yang sama boleh ditulis lagi di baris lain: satu baris menjadi BPMP tersendiri.' + ('' if i < 11 else f' Desember tidak dibuatkan BPMP, hasilnya ada di tab {HIT}.')
        w = b.lembar(t, f'Penghasilan bulan {D["B"][i]}', ket, KBB, rumus_bulan(i), BARIS, 'OTOMATIS\nBPA1 atau BPA2 bila ini bulan terakhirnya', tab=TINTA if i < 11 else KORAL, kunci=KUNCI)
        for x in ('_kunci', '_ke'): w.column_dimensions[hb[x]].hidden = True
    b.lembar(SET, 'Jumlah setahun (cara cepat membuat BPA1 dan BPA2)', 'Isi di sini saja bila BPMP sudah dibuat di Coretax: BPA1 dan BPA2 terisi sendiri, tab bulanan boleh kosong. Bila tab bulanan juga terisi, angka di sini yang dipakai.', KS, rumus_setahun, BARIS, tab=KORAL, kunci=KUNCI)
    w = b.lembar(HIT, 'Hitung DTP dan non-DTP di masa pajak terakhir', 'NIK dari tab Jumlah setahun masuk sendiri. Bila memakai tab bulanan, salin NIK-nya ke sini. Kode A6 sampai A14 mengikuti format catatan di Lampiran PER-11/PJ/2025.', HK, rumus_hitung, BARIS, tab=KORAL)
    uang = '#,##0;[Red](#,##0);0'
    for r in range(AWAL, AWAL + BARIS):
        for x in ('_bl', '_dl', '_jum'): w[f'{hh[x]}{r}'].number_format = uang
    for f in bantu: w.column_dimensions[hh[f['x']]].hidden = True
    w.column_dimensions[hh['_t1']].width = 26; w.column_dimensions[hh['_t2']].width = 40

    def judul_b(w):
        # Kolom A hanya nomor pembantu, jadi disembunyikan dan judulnya dipindah ke kolom B
        for r in (1, 2): w[f'B{r}'] = w[f'A{r}'].value; w[f'B{r}'].font = w[f'A{r}'].font.copy(); w[f'A{r}'] = None
        w.column_dimensions['A'].hidden = True
    def bpa(k):
        nm = f'BPA{k}'; f0 = D['J'][f'A{k}']['f']; peta = IP['PETA'][f'A{k}']; U = lambda x, l, g, h='', t='uang': dict(x=x, l=l, t=t, g=g, h=h, hitung=1)
        ks = [U('nik', 'NIK', 'Pegawai', '', 'nik'), U('nama', 'Nama', 'Pegawai', '', 'nama'), U('ptkp', 'PTKP', 'Pegawai', '', 'teks'), U('jab', 'Jabatan', 'Pegawai', '', 'teks'), U('mul', 'Bulan Mulai', 'Pegawai', '', 'bulan'), U('akh', 'Bulan Terakhir', 'Pegawai', '', 'bulan')] + [U(x, f0[x]['l'].replace(' (total masa kerja)', ''), 'Penghasilan bruto setahun, DTP dan non-DTP') for x in peta] + \
             [U('bru', 'Jumlah Bruto', 'Penghasilan bruto setahun, DTP dan non-DTP'), U('bj', 'Biaya Jabatan', 'Perhitungan'), U('iur', 'Iuran Pensiun / JHT', 'Perhitungan'), U('zak', 'Zakat', 'Perhitungan'), U('net', 'Penghasilan Neto', 'Perhitungan')] + ([U('n1', 'Neto dari Instansi Gaji Pokok', 'Perhitungan')] if k == 2 else []) + [U('pt', 'PTKP Setahun', 'Perhitungan'), U('pk', 'PKP', 'Perhitungan'), U('tr', 'PPh Terutang', 'PPh')] + ([U('p1', 'PPh di Instansi Gaji Pokok', 'PPh')] if k == 2 else []) + \
             [U('sd', 'Dipotong dan DTP Sebelumnya', 'PPh'), U('kr', 'KB / (LB) Masa Terakhir', 'PPh'), U('kp', 'Bagian Pegawai', 'PPh', 'Minus dikembalikan ke pegawai.'), U('kd', 'Bagian DTP', 'PPh', 'Minus tidak dikembalikan.')]
        def rumus(R, r):
            u = f'ROW()-{AWAL - 1}'; mt = f'MATCH({u},{H(f"_k{k}")},0)'; hv = lambda x: f'INDEX({H(x)},$A{r})'; ada = lambda f: f'=IF($A{r}="","",{f})'
            jum = lambda xs: f'IF({hv("_mp")}<>"",' + '+'.join(f'N(INDEX({S(x)},{hv("_mp")}))' for x in xs) + ',' + '+'.join(JB(i, x, f'$B{r}', hv(f'_m{i}')) for x in xs for i in range(12)) + ')'
            # Kelompok terbesar dihitung sebagai sisa agar rumusnya tidak melewati batas panjang rumus Excel
            besar = max(peta, key=lambda x: len(peta[x])); isi_ = {x: ada(jum(v)) if x != besar else ada(hv('_ab') + ''.join(f'-{R(y)}' for y in peta if y != besar)) for x, v in peta.items()}
            jab = f'IF({hv("_lm")}=0,INDEX({S("Position")},{hv("_ms")}),CHOOSE({hv("_lm")},' + ','.join(f'INDEX({B(i, "Position")},{hv(f"_m{i}")})' for i in range(12)) + '))&""'
            o = {'_cek': f'=IFERROR({mt},"")', 'nik': ada(hv(NIK)), 'nama': ada(hv('_nama')), 'ptkp': ada(hv('_ptkp')), 'jab': ada(jab), 'mul': ada(hv('_mulai')), 'akh': ada(hv('_akh')), **isi_, 'bru': ada(hv('_ab')), 'bj': ada(hv('_aj')), 'iur': ada(jum([NOL])), 'zak': ada(jum(['Zakat'])), 'net': ada(f'{R("bru")}-{R("bj")}-{R("iur")}-{R("zak")}'), 'pt': ada(ptkp(hv('_ptkp'))), 'pk': ada(hv('_ak')), 'tr': ada(f'{hv("_ap")}+N({hv("_pph1")})'), 'sd': ada(f'IF(OR({hv("_bs")}="",{hv("_ds")}=""),"",{hv("_bs")}+{hv("_ds")})'), 'kr': ada(hv('_jum')), 'kp': ada(hv('_bl')), 'kd': ada(hv('_dl'))}
            if k == 2: o.update({'n1': ada(f'N({hv("_neto1")})'), 'p1': ada(f'N({hv("_pph1")})')})
            return o
        w = b.lembar(nm, f'{nm} masa pajak terakhir', f'Terisi sendiri dari tab {SET} atau tab bulanan, untuk mencocokkan dengan Coretax. Jangan mengetik di sini, karena tidak ikut terbaca. KB/LB kosong berarti PPh BPMP sebelumnya belum ada di file ini.', ks, rumus, BARIS, tab=KORAL, jelas=False); judul_b(w)
        for r in range(AWAL, AWAL + BARIS):
            for x in ('kr', 'kp', 'kd'): w[f'{kol(ks, 2)[x]}{r}'].number_format = uang
    bpa(1); bpa(2)
    # Catatan pemotongan: satu baris per pegawai, urutannya sama dengan tab Hitung DTP
    kc = [dict(x=f'c{i}', l=t, t=['bulat', 'nik', 'nama', 'teks', 'tanggal'][i] if i < 5 else 'uang', g='Bukti pemotongan' if i < 5 else 'PPh Pasal 21 DTP dan non-DTP' if i < 8 else 'PPh Pasal 21 DTP' if i < 11 else 'PPh Pasal 21 non-DTP', h='', w=None if i < 8 else IP['KOL']['akhir']['f']['_dl' if i < 11 else '_bl']['w'], fmt='Dari Coretax' if i == 3 else 'Tanggal' if i == 4 else '', eg='Setelah BPA terbit' if i == 3 else '31/12/2026', **({} if i == 3 else {'rumus': 1} if i == 4 else {'hitung': 1})) for i, t in enumerate(IP['CATATAN'])]
    def rumus_catatan(R, r):
        s = lambda x: f"'{HIT}'!{hh[x]}{r}"; ada = lambda f: f'=IF({s("_nama")}="","",{f})'
        return {'c0': ada(f'ROW()-{AWAL - 1}'), 'c1': ada(s(NIK)), 'c2': ada(s('_nama')), 'c4': ada(f'IF({s("WithholdingDate")}="","",{s("WithholdingDate")})'), 'c5': ada(s('_ap')), 'c6': ada(f'IF(OR({s("_bs")}="",{s("_ds")}=""),"",{s("_bs")}+{s("_ds")})'), 'c7': ada(s('_jum')), 'c8': ada(s('_dp')), 'c9': ada(s('_ds')), 'c10': ada(s('_dl')), 'c11': ada(s('_bp')), 'c12': ada(s('_bs')), 'c13': ada(s('_bl'))}
    w = b.lembar('Catatan', 'Catatan pemotongan PPh Pasal 21 DTP dan non-DTP', f'Format Lampiran PER-11/PJ/2025. Terisi dari tab {HIT}. Ketik nomor bukti potong setelah BPA1 atau BPA2 terbit.', kc, rumus_catatan, BARIS, tab=STABILO, jelas=False); judul_b(w)
    for r in range(AWAL, AWAL + BARIS):
        for i in (7, 10, 13): w[f'{L(2 + i)}{r}'].number_format = uang
    def rekap(r0):
        m = b.m; b.bab(r0, '2. Buka tab bulan yang mau diisi (jumlahnya terisi sendiri)')
        for i, t in enumerate(['Tab', 'Isi', 'Pegawai', 'Punya 2 BPMP atau lebih', 'PPh dipotong pegawai', 'PPh DTP', 'Keterangan']):
            c = m.cell(r0 + 1, 2 + i, t); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = kiri
        for i, t in enumerate(TAB):
            r = r0 + 2 + i; b.tautan(r, t); m.cell(r, 3, f'BPMP {D["B"][i]}' if i < 11 else f'Dihitung di tab {HIT}'); m.cell(r, 4, f'=COUNTIF({B(i, "_ke")},1)'); m.cell(r, 5, f'=COUNTIF({TAB[i]}!$B${AWAL}:$B${END},"2 BPMP")+COUNTIF({B(i, "_ke")},2)'); m.cell(r, 6, f'=SUM({B(i, "_np")})'); m.cell(r, 7, f'=SUM({B(i, "_dp")})')
            c = m.cell(r, 8); c.fill = isi(KERTAS); c.alignment = kiri; c.number_format = '@'
            for c in range(2, 9): m.cell(r, c).border = kotak
            for c in (6, 7): m.cell(r, c).number_format = '#,##0'
        r = r0 + 14
        for t, k in ((SET, 'Cara cepat: langsung jadi BPA1/BPA2'), (HIT, 'KB atau LB di masa pajak terakhir'), ('BPA1', 'PPPK dan pegawai tetap lain'), ('BPA2', 'PNS, TNI, Polri, pejabat negara'), ('Catatan', 'Catatan pemotongan A1 sampai A14')): b.tautan(r, t); m.cell(r, 3, k); r += 1
        for t, x in (('KB pegawai, dipotong', '>0'), ('LB pegawai, dikembalikan', '<0')): m.cell(r, 2, t).font = huruf(bold=True); c = m.cell(r, 6, f'=ABS(SUMIF({H("_bl")},"{x}"))'); c.number_format = '#,##0'; c.font = huruf(bold=True); r += 1
        return r
    b.isi_mulai = rekap
    b.mulai('Untuk ASN (PNS dan PPPK), TNI, Polri, pejabat negara, dan pegawai tetap lain di instansi pemerintah. ' + SUB, None, None,
        ['Jenis Penghasilan terisi sendiri menurut status: PPPK Campur; PNS, TNI, Polri, dan pejabat negara DTP; pegawai tetap lain Non-DTP. Bila berbeda, pilih sendiri di baris pegawainya. Bagian yang tidak dipakai menjadi abu-abu.', 'Masa pajak dipilih di halaman web. Tanggal pemotongan otomatis akhir bulan, atau isi di baris pegawainya. Kolom Keterangan di atas untuk catatan Anda sendiri dan tidak masuk XML.', 'PPPK: gaji, tunjangan, dan tukin biasanya di bagian NON-DTP; THR dan gaji ketiga belas di bagian DTP. PNS, TNI, Polri: gaji, tunjangan, tukin, dan THR dari APBN atau APBD di bagian DTP.', 'DTP di file ini berarti PPh-nya ditanggung instansi lewat SP2D atau UP. Bukti potongnya tetap tanpa fasilitas.', 'Bila satu bulan punya DTP dan non-DTP, halaman web membuat dua BPMP: satu untuk setiap bagian, dengan TER masing-masing.',
         f'BPMP sudah dibuat di Coretax dan hanya perlu BPA1/BPA2? Cukup isi tab {SET}. Tab bulanan dan tab {HIT} tidak perlu diisi.', f'Bila memakai tab bulanan, di akhir tahun isi tab Desember, lalu salin semua NIK ke tab {HIT}. Yang berhenti sebelum Desember diisi Bulan Terakhirnya.', 'LB bagian pegawai dikembalikan ke pegawai. LB bagian DTP tidak dikembalikan (PMK 168/2023 Pasal 21 dan 22).', f'Pegawai dibayar dua instansi dan seluruh PPh-nya DTP: yang menggabungkan adalah instansi yang BUKAN pembayar gaji pokok. Isi nomor BPA2, neto, dan PPh dari instansi pembayar gaji pokok di tab {HIT} (PMK 168/2023 Pasal 18).',
         f'Rumus tersedia untuk {BARIS} pegawai. Untuk lebih dari itu, impor filenya di halaman web lalu simpan lagi: rumusnya ditambah otomatis.'] + TIPS,
        WARNA + [(RUMUS, 'Otomatis, boleh ditimpa', 'Sudah berisi rumus. Ketik angka hanya bila hasilnya perlu diganti.'), (TINTA, 'Otomatis, jangan diisi', 'Hasil hitungan untuk mencocokkan.')], 48)
    b.keterangan([('Tab bulanan', KB), ('Tab ' + SET, KS), ('Tab ' + HIT, KH)]); b.simpan()

setahun('A1', 'Template-Pegawai-Tetap', 'Template pegawai tetap setahun (BPMP dan BPA1)')
setahun('A2', 'Template-PNS-TNI-Polri', 'Template PNS, TNI, Polri setahun (BPMP dan BPA2)')
lain()
instansi()
