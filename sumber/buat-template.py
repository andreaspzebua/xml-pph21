"""Membuat tiga template Excel dari definisi kolom di assets/mesin.js.

Pakai:
  node sumber/definisi.js > definisi.json
  python3 sumber/buat-template.py definisi.json template
"""
import json, sys, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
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
    def __init__(s, berkas, judul):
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
    def mulai(s, sub, masa, tanggal, tips, warna_kolom):
        m = s.m; m.sheet_view.showGridLines = False
        for k, w in zip('ABCDEFGH', (3, 30, 30, 18, 18, 22, 22, 22)): m.column_dimensions[k].width = w
        m['B1'] = s.judul; m['B1'].font = huruf(bold=True, size=20, color=TINTA); m.row_dimensions[1].height = 34
        m['B2'] = sub; m['B2'].font = huruf(color='4A6866')
        c = m['B3']; c.value = 'Buat XML-nya di sini:'; c.font = huruf(bold=True, size=13, color=TINTA); c.fill = isi(STABILO); c.alignment = kiri; m.row_dimensions[3].height = 28
        c = m['C3']; c.value = SITUS; c.hyperlink = SITUS; c.font = huruf(bold=True, size=14, color='14609C', underline='single'); c.alignment = Alignment(vertical='center')
        for q in range(3, 6): m.cell(3, q).fill = isi(STABILO)
        s.bab(4, '1. Isi data pemotong (berlaku untuk semua sheet)')
        for i, (a, f, h) in enumerate([('NPWP Pemotong', '@', 'Wajib. 16 digit, sama dengan NPWP yang dipakai login di Coretax.'), ('ID TKU Pemotong', '@', 'Boleh kosong bila kantor pusat (otomatis NPWP + 000000). Cabang: 22 digit.'), ('Tahun Pajak', '0', 'Contoh 2026.'), ('Masa Pajak (bulan)', '0', masa), ('Tanggal Pemotongan', 'dd/mm/yyyy', tanggal)]):
            r = 5 + i; m.row_dimensions[r].height = 24
            c = m.cell(r, 2, a); c.font = huruf(bold=True); c.fill = isi(KERTAS); c.border = kotak; c.alignment = kiri
            c = m.cell(r, 3); c.number_format = f; c.border = Border(*[Side(style='medium', color=TINTA)] * 4); c.font = huruf(bold=True, size=13); c.alignment = Alignment(horizontal='left', vertical='center')
            c = m.cell(r, 4, h); c.font = huruf(color='4A6866'); c.alignment = kiri; m.merge_cells(start_row=r, start_column=4, end_row=r, end_column=8)
        dv(m, 'C5', type='custom', formula1='AND(LEN(C5)=16,ISNUMBER(-C5))', errorTitle='NPWP Pemotong', error='Harus 16 digit angka.')
        dv(m, 'C6', type='custom', formula1='AND(LEN(C6)=22,ISNUMBER(-C6))', errorTitle='ID TKU', error='Harus 22 digit angka.')
        dv(m, 'C7', type='whole', operator='between', formula1='2025', formula2='2100', errorTitle='Tahun Pajak', error='Isi tahun, contoh 2026.')
        dv(m, 'C8', type='whole', operator='between', formula1='1', formula2='12', errorTitle='Masa Pajak', error='Isi angka 1 sampai 12.')
        dv(m, 'C9', type='date', operator='greaterThan', formula1='45657', errorTitle='Tanggal', error='Isi tanggal, contoh 31/12/2026.')
        r = s.isi_mulai(11) + 1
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
    def lembar(s, nama_sheet, judul, ket, kolom, rumus, baris, depan=None, contoh=None, tab=TINTA):
        """rumus(R, r) mengembalikan {kolom: rumus}; '_cek' dan '_dibuat' untuk kolom di depan. depan = keterangan kolom Dibuat."""
        ws = s.wb.create_sheet(nama_sheet); g0 = mula = 3 if depan else 2; n = len(kolom); huruf_kolom = {f['x']: L(mula + i) for i, f in enumerate(kolom)}
        ws.freeze_panes = f'{L(mula + 2)}{AWAL}'; ws.sheet_properties.tabColor = tab
        ws['A1'] = judul; ws['A1'].font = huruf(bold=True, size=16, color=TINTA); ws['A2'] = ket if contoh is not None or 'Keterangan' in ket else ket + ' Penjelasan setiap kolom ada di sheet Keterangan.'; ws['A2'].font = huruf(color='4A6866')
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
            t = ws.cell(4, c, sifat(f).upper() + ('' if f.get('hitung') else '\n' + f['fmt'] + '\nContoh: ' + f['eg'])); t.font = huruf(size=9, color='4A6866'); t.alignment = tengah
            if i + 1 == n or kolom[i + 1].get('g') != f.get('g'):
                b = ws.cell(3, g0, f.get('g')); b.font = huruf(bold=True, color='FFFFFF'); b.alignment = Alignment(horizontal='left', vertical='center')
                for q in range(g0, c + 1): ws.cell(3, q).fill = isi(TINTA); ws.cell(3, q).border = Border(right=Side(style='thick', color='FFFFFF') if q == c else None)
                g0 = c + 1
            if f.get('hitung'): continue
            sel = f'{h}{AWAL}:{h}10005'; pr = dict(errorTitle=f['l'][:32]); a = f'{h}{AWAL}'  # tanpa petunjuk sel: bubble-nya menutupi sel yang sedang diisi
            if f['t'] == 'pilih': dv(ws, sel, type='list', formula1=s.ref(f), error='Pilih dari daftar.', **pr)
            elif f['t'] == 'nik': dv(ws, sel, type='custom', formula1=f'AND(LEN({a})=16,ISNUMBER(-{a}))', error='Harus 16 digit angka.', **pr)
            elif f['t'] == 'nitku': dv(ws, sel, type='custom', formula1=f'AND(LEN({a})=22,ISNUMBER(-{a}))', error='Harus 22 digit angka.', **pr)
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
    T = D['T'][k]; TAB = D['TAB']; nm = T['nama']; b = Buku(berkas, judul); bk, ak = T['bulan']['kolom'], T['akhir']['kolom']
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
        tambahan = [f'IF({R("TaxPeriodMonthStart")}="","NIK tidak ada di tab bulanan"', f'IF(N({R("TaxPeriodMonthStart")})>{henti},"Bulan terakhir < mulai"', f'IF(SUMPRODUCT(--(${ha["CounterpartTin"]}${AWAL}:${ha["CounterpartTin"]}${JANGKAU}={nk}))>1,"NIK ganda"', f'IF(OR({R("TaxExemptOpt")}="",{R("TaxExemptOpt")}=0),"PTKP belum diisi"', f'IF(N({R("_bruto")})<=0,"Bruto masih 0"']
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
    b.mulai(SUB, 'Bulan yang mau dibuatkan XML. Isi ANGKA 1-12, bukan nama bulan (1 = Januari, 12 = Desember). Bisa juga dipilih di halaman web.', 'Hari/bulan/tahun, contoh 31/12/2026. Boleh kosong: otomatis akhir bulan masa pajak.',
        [f'Setiap bulan, isi tab bulannya. Tarif TER dan PPh dipotong terhitung sendiri. Untuk bulan berikutnya, salin isi kolom Nama sampai sebelum Penghasilan Bruto dari tab bulan sebelumnya, lalu kolom Pengurang. Kolom hijau tidak perlu disalin karena sudah berumus.',
         f'Pegawai berhenti, misalnya Maret: isi penghasilan Maret di tab BPMP_Mar, lalu ketik NIK-nya di tab {nm} dengan Bulan Terakhir 3. Ia mendapat {nm}, bukan BPMP Maret.',
         f'Akhir tahun: isi tab Desember, lalu salin semua NIK-nya ke tab {nm}. Penghasilan setahun dan PPh Januari sampai November terjumlah sendiri menurut NIK.',
         f'Baru mulai memakai file ini di tengah tahun? Kolom hijau di tab {nm} boleh ditimpa: ketik jumlah setahunnya dan jumlah PPh BPMP sebelumnya.',
         f'Rumus tersedia untuk {BARIS} pegawai. Lebih dari itu, tarik rumus baris terakhir ke bawah, paling jauh sampai baris {JANGKAU}.'] + TIPS,
        WARNA + [(RUMUS, 'Otomatis, boleh ditimpa', 'Sudah berisi rumus. Ketik angka hanya bila hasilnya perlu diganti.'), (TINTA, 'Otomatis, jangan diisi', 'Hasil hitungan untuk mencocokkan.')])
    b.keterangan([('Tab bulanan', bk), ('Tab ' + nm, ak)]); b.simpan()


# ========== Selain pegawai tetap ==========
def lain():
    J = D['J']['BP21']; b = Buku('Template-Selain-Pegawai-Tetap', 'Template selain pegawai tetap (BP21)'); fs = J['fields']
    def rumus(R, r): return {'_cek': cek(R, R('CounterpartTin'), [f for f in fs if f.get('r') and f['x'] != 'CounterpartTin'], [], f'COUNTA({R(fs[0]["x"])}:{R(fs[-1]["x"])})', r)}
    b.lembar(J['sheet'], J['judul'], J['ket'] + '. Penjelasan setiap kolom ada di sheet Keterangan.', fs, rumus, 1000)
    b.lembar('Contoh BP21', 'CONTOH PENGISIAN: ' + J['judul'], 'Data di sheet contoh ini tidak ikut terbaca generator.', fs, None, 0, None, [{'_nama': 'Rina (contoh), pengajar', 'CounterpartTin': '3273015708950002', 'StatusTaxExemption': 'TK/0', 'TaxObjectCode': '21-100-18 - Imbalan kepada Penasihat, Pengajar, Pelatih, Penceramah, Penyuluh, dan Moderator', 'Gross': 5000000, 'Document': 'Kontrak', 'DocumentNumber': 'KTR-001/2026', 'DocumentDate': datetime.date(2026, 10, 1)}], ABU)
    def buka(r): b.bab(r, '2. Buka sheet yang sesuai'); b.tautan(r + 1, J['sheet']); b.m.cell(r + 1, 3, 'BP21'); b.m.cell(r + 1, 4, J['ket']); return r + 2
    b.isi_mulai = buka
    b.mulai(SUB, 'Isi ANGKA 1-12, bukan nama bulan (1 = Januari, 12 = Desember).', 'Hari/bulan/tahun, contoh 31/12/2026.', ['Satu baris untuk satu pembayaran. Nomor dan tanggal dokumen wajib diisi.'] + TIPS, WARNA)
    b.keterangan([(J['sheet'], fs)]); r0 = b.kol + 1
    for i, (t, nilai) in enumerate([('Kode BP21', [o[0] for o in D['O']]), ('Jenis penghasilan', [o[1] for o in D['O']]), ('DPP (%)', [o[2] for o in D['O']]), ('Cara tarif', [{'TER': 'TER bulanan', 'PS17': 'Tarif Pasal 17', 'HARIAN': 'TER harian 0% / 0,5%', 'PESANGON': 'Final pesangon', 'PENSIUN': 'Final 0% / 5%'}.get(o[3], f'Final {o[3]}%') for o in D['O']])]): b.tulis_daftar(r0 + i, t, nilai)
    b.simpan()

setahun('A1', 'Template-Pegawai-Tetap', 'Template pegawai tetap setahun (BPMP dan BPA1)')
setahun('A2', 'Template-PNS-TNI-Polri', 'Template PNS, TNI, Polri setahun (BPMP dan BPA2)')
lain()
