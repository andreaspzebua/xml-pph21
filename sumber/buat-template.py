"""Membuat dua template (pegawai tetap setahun, dan selain pegawai tetap) dari definisi kolom di assets/mesin.js.

Pakai:
  node -e "const M=require('./assets/mesin.js');console.log(JSON.stringify({J:M.JENIS,T:M.TAHUNAN,O:M.OBJEK21,B:M.BULAN}))" > definisi.json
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
BARIS_KEPALA, AWAL, CEK_SAMPAI, SAMPAI = 5, 6, 1005, 10005

for TETAP, berkas, jenis in ((True, 'Template-Pegawai-Tetap', D['T']), (False, 'Template-Selain-Pegawai-Tetap', {'BP21': D['J']['BP21']})):
  J = jenis; wb = Workbook()

  # ---------- Kamus: sumber semua daftar pilihan ----------
  kamus = wb.create_sheet('Kamus'); daftar = {}
  def tulis_daftar(kol, judul, nilai):
      c = kamus.cell(1, kol, judul); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = kiri
      for i, v in enumerate(nilai): kamus.cell(i + 2, kol, v).alignment = kiri
      return f"Kamus!${L(kol)}$2:${L(kol)}${len(nilai) + 1}"
  def pilihan(f):
      if f.get('kodeSaja'): return [f"{a} - {b}"[:200] for a, b in f['e']]
      return [b for a, b in f['e']]
  kol = 1
  def ref(f):
      global kol
      n = tuple(pilihan(f))
      if n not in daftar:
          judul = f['l'] + (' (BP21)' if n and f['x'] in ('TaxObjectCode', 'TaxCertificate', 'StatusTaxExemption') and len(n) in (32, 4, 8) else '')
          daftar[n] = tulis_daftar(kol, judul, n)
          kamus.column_dimensions[L(kol)].width = min(95, max(18, max(len(x) for x in n) + 3)); kol += 1
      return daftar[n]

  # ---------- Mulai ----------
  m = wb.active; m.title = 'Mulai'; m.sheet_view.showGridLines = False
  for k, w in zip('ABCD', (3, 30, 34, 78)): m.column_dimensions[k].width = w
  m['B1'] = 'Template pegawai tetap, setahun (BPMP, A1, A2)' if TETAP else 'Template selain pegawai tetap (BP21)'; m['B1'].font = huruf(bold=True, size=20, color=TINTA); m.row_dimensions[1].height = 34
  m['B2'] = 'Isi file ini, buka di halaman Generator XML PPh 21, lalu unduh XML-nya. Datanya tidak diunggah ke internet. Bukan aplikasi resmi DJP.'; m['B2'].font = huruf(color='4A6866')
  m['B4'] = '1. Isi data pemotong (berlaku untuk semua sheet)'; m['B4'].font = huruf(bold=True, size=13, color=TINTA)
  data = [('NPWP Pemotong', '@', 'Wajib. 16 digit, sama dengan NPWP yang dipakai login di Coretax.'),
          ('ID TKU Pemotong', '@', 'Boleh kosong bila kantor pusat (otomatis NPWP + 000000). Cabang: 22 digit.'),
          ('Tahun Pajak', '0', 'Contoh 2026.'),
          ('Masa Pajak (bulan)', '0', ('Bulan yang mau dibuatkan XML. ' if TETAP else '') + 'Isi ANGKA 1-12, bukan nama bulan (1 = Januari, 12 = Desember).' + (' Bisa juga dipilih di halaman web.' if TETAP else '')),
          ('Tanggal Pemotongan', 'dd/mm/yyyy', 'Hari/bulan/tahun, contoh 31/12/2026.' + (' Boleh kosong: otomatis akhir bulan masa pajak.' if TETAP else ''))]
  for i, (a, f, h) in enumerate(data):
      r = 5 + i; m.row_dimensions[r].height = 24
      c = m.cell(r, 2, a); c.font = huruf(bold=True); c.fill = isi(KERTAS); c.border = kotak; c.alignment = kiri
      c = m.cell(r, 3); c.number_format = f; c.border = Border(*[Side(style='medium', color=TINTA)] * 4); c.font = huruf(bold=True, size=13); c.alignment = Alignment(horizontal='left', vertical='center')
      c = m.cell(r, 4, h); c.font = huruf(color='4A6866'); c.alignment = kiri
  def dv(ws, sel, **k):
      d = DataValidation(allow_blank=True, showErrorMessage=True, showInputMessage=True, **k); ws.add_data_validation(d); d.add(sel); return d
  dv(m, 'C5', type='custom', formula1='AND(LEN(C5)=16,ISNUMBER(-C5))', errorTitle='NPWP Pemotong', error='Harus 16 digit angka.')
  dv(m, 'C6', type='custom', formula1='AND(LEN(C6)=22,ISNUMBER(-C6))', errorTitle='ID TKU', error='Harus 22 digit angka.')
  dv(m, 'C7', type='whole', operator='between', formula1='2025', formula2='2100', errorTitle='Tahun Pajak', error='Isi tahun, contoh 2026.')
  dv(m, 'C8', type='whole', operator='between', formula1='1', formula2='12', errorTitle='Masa Pajak', error='Isi angka 1 sampai 12.')
  dv(m, 'C9', type='date', operator='greaterThan', formula1='45657', errorTitle='Tanggal', error='Isi tanggal, contoh 31/12/2026.')
  m['B11'] = '2. Buka sheet yang sesuai'; m['B11'].font = huruf(bold=True, size=13, color=TINTA)
  for i, k in enumerate(J):
      r = 12 + i; c = m.cell(r, 2, J[k]['sheet']); c.hyperlink = f"#'{J[k]['sheet']}'!C{AWAL}"; c.font = huruf(bold=True, color='14609C', underline='single')
      m.cell(r, 3, 'BPMP dan ' + J[k]['nama'] if TETAP else J[k]['nama']); m.cell(r, 4, J[k]['ket'])
  if TETAP:
      m['B15'] = 'Hasil masa pajak di atas'; m['B15'].font = huruf(bold=True); m['B15'].fill = isi(KERTAS)
      hitung = lambda t: '+'.join(f"COUNTIF('{J[k]['sheet']}'!$B$6:$B$1005,\"{t}\")" for k in J)
      m['C15'] = f'=IF(C8="","Isi Masa Pajak dulu",{hitung("BPMP")}&" BPMP, "&{hitung("BPA1")}&" A1, "&{hitung("BPA2")}&" A2")'; m['C15'].font = huruf(bold=True, size=13, color='1D5B37')
      m['D15'] = f'=IF(C8="","",IF({hitung("Bruto kosong")}>0,{hitung("Bruto kosong")}&" pegawai belum diisi brutonya untuk masa ini.",""))'; m['D15'].font = huruf(bold=True, color='8E1D16')
  m['B17'] = '3. Arti warna judul kolom'; m['B17'].font = huruf(bold=True, size=13, color=TINTA)
  for i, (w, t, ket) in enumerate([(KORAL, 'Wajib diisi', 'Kolom ini tidak boleh kosong.'), (STABILO, 'Isi bila ada', 'Kosong dianggap 0 atau tidak ada.'), (ABU, 'Boleh kosong, otomatis', 'Diisi sendiri oleh generator. Isi hanya bila berbeda dari biasanya.')]):
      c = m.cell(18 + i, 2, t); c.fill = isi(w); c.border = kotak; c.font = huruf(bold=True); m.cell(18 + i, 3, ket); m.merge_cells(start_row=18 + i, start_column=3, end_row=18 + i, end_column=4)
  m['B22'] = '4. Agar tidak ditolak Coretax'; m['B22'].font = huruf(bold=True, size=13, color=TINTA)
  for i, t in enumerate(['Kolom NIK, NPWP, ID TKU, dan NIP sudah berformat Teks. Saat menyalin dari file lain, pakai Tempel Khusus > Nilai (Paste Values) agar formatnya tidak berubah.',
                         'NIK yang tersimpan sebagai angka akan rusak: digit ke-16 berubah menjadi 0. Generator akan memperingatkan bila ini terjadi.',
                         'Isi angka tanpa Rp. Desimal boleh.' + (' Kolom Bruto Januari sampai Desember diisi per bulan, kolom Rincian setahun diisi jumlah setahun.' if TETAP else ''),
                         'Pegawai yang berhenti: isi Bulan Berhenti (angka 1-12). Di bulan itu otomatis dibuatkan A1/A2, bukan BPMP.' if TETAP else 'Satu baris untuk satu pembayaran. Nomor dan tanggal dokumen wajib diisi.',
                         'Tarif ditulis tanpa tanda persen: 5 berarti 5%, 0,25 berarti 0,25%. Mengetik 5% akan terbaca 0,05.',
                         'Setiap kolom dijelaskan lengkap di sheet Keterangan. Contoh yang sudah terisi ada di sheet Contoh.',
                         'Jangan mengubah judul kolom dan nama sheet. Urutan kolom boleh berubah.',
                         'Nama pegawai hanya untuk memudahkan Anda dan tidak ikut masuk ke XML.']):
      c = m.cell(23 + i, 2, '• ' + t); m.merge_cells(start_row=23 + i, start_column=2, end_row=23 + i, end_column=4); c.alignment = kiri; m.row_dimensions[23 + i].height = 20

  m['B32'] = '© 2026 Andreas Zebua (taxyapper · @tax.in.talk). Template gratis dipakai, termasuk untuk pekerjaan kantor atau klien. Tidak untuk dijual atau diterbitkan ulang sebagai karya sendiri.'; m['B32'].font = huruf(size=9, color='4A6866')
  wb.properties.creator = 'taxyapper'; wb.properties.title = berkas.replace('-', ' ')

  # ---------- Sheet data ----------
  LEBAR = {'nama': 26, 'nik': 21, 'nitku': 27, 'uang': 18, 'tarif': 17, 'bulan': 19, 'tahun': 14, 'bulat': 19, 'tanggal': 18, 'teks': 20, 'pilih': 17}
  FORMAT = {'nik': '@', 'nitku': '@', 'teks': '@', 'nama': '@', 'uang': '#,##0', 'tarif': '0.##', 'tanggal': 'dd/mm/yyyy', 'bulan': '0', 'tahun': '0', 'bulat': '0'}
  def petunjuk(f):
      # Excel membatasi petunjuk sel 255 karakter; potong di akhir kalimat, versi lengkap ada di sheet Keterangan
      p = f"Format: {f['fmt']}. Contoh: {f['eg']}."
      for k in (f.get('h') or '').replace('. ', '.|').split('|'):
          if k and len(p) + len(k) + 1 <= 250: p += (' ' if '\n' in p else '\n') + k
          elif k: break
      return p
  def sifat(f): return 'Wajib' if f.get('r') else 'Tidak masuk XML' if f['t'] == 'nama' else 'Boleh kosong, otomatis' if f.get('auto') else 'Isi bila ada'
  def lembar(k, nama_sheet, contoh=None):
      # Template setahun punya dua kolom rumus di depan (Cek, Dibuat untuk masa ini) dan Total bruto setelah Desember
      ws = wb.create_sheet(nama_sheet); fs = J[k]['fields']; n = len(fs); akhir = L(n + 3 if TETAP else n + 1); b12 = next((i for i, f in enumerate(fs) if f['x'] == '_b12'), None)
      letak = lambda i: i + 2 + (TETAP and 1) + (1 if b12 is not None and i > b12 else 0)
      ws.sheet_view.showGridLines = True; ws.freeze_panes = f'{"E" if TETAP else "D"}{AWAL}'; ws.sheet_properties.tabColor = ABU if contoh else KORAL if k == 'A1' else TINTA
      ws['A1'] = ('CONTOH PENGISIAN: ' if contoh else '') + J[k]['judul']; ws['A1'].font = huruf(bold=True, size=16, color=TINTA)
      ws['A2'] = 'Data di sheet contoh ini tidak ikut terbaca generator.' if contoh else J[k]['ket'] + '. Klik sel untuk melihat petunjuk kolomnya.'
      ws['A2'].font = huruf(color='4A6866'); ws.row_dimensions[1].height = 26; ws.row_dimensions[3].height = 20; ws.row_dimensions[4].height = 78; ws.row_dimensions[5].height = 48
      c = ws.cell(BARIS_KEPALA, 1, 'Cek'); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = tengah; ws.column_dimensions['A'].width = 27
      def tambahan(c, t, w, ket):
          x = ws.cell(BARIS_KEPALA, c, t); x.font = huruf(bold=True, color='FFFFFF'); x.fill = isi(TINTA); x.alignment = tengah; ws.column_dimensions[L(c)].width = w
          x = ws.cell(4, c, ket); x.font = huruf(size=9, color='4A6866'); x.alignment = tengah
      if TETAP: tambahan(2, 'Dibuat untuk masa ini', 16, 'OTOMATIS\nmengikuti Masa Pajak di sheet Mulai'); tambahan(letak(b12) + 1, 'Total bruto', 18, 'OTOMATIS'); ws.column_dimensions[L(letak(b12) + 1)].number_format = '#,##0'
      kolom = {}; g0 = letak(0)
      for i, f in enumerate(fs):
          c = letak(i); h = L(c); kolom[f['x']] = h
          w = LEBAR[f['t']]
          if f['x'] in ('TaxCertificate', 'Document', 'CounterpartOpt', 'StatusOfWithholding'): w = 22
          if f['x'] == 'TaxObjectCode': w = 34
          cd = ws.column_dimensions[h]; cd.width = w
          if f['t'] in FORMAT: cd.number_format = FORMAT[f['t']]
          warna = KORAL if f.get('r') else ABU if f.get('auto') or f['t'] == 'nama' else STABILO
          x = ws.cell(BARIS_KEPALA, c, f['l']); x.font = huruf(bold=True, color='142423'); x.fill = isi(warna); x.alignment = tengah; x.border = kotak
          t = ws.cell(4, c, sifat(f).upper() + '\n' + f['fmt'] + '\nContoh: ' + f['eg']); t.font = huruf(size=9, color='4A6866'); t.alignment = tengah
          if i + 1 == n or fs[i + 1].get('g') != f.get('g'):
              b = ws.cell(3, g0, f.get('g')); b.font = huruf(bold=True, color='FFFFFF'); b.alignment = Alignment(horizontal='left', vertical='center')
              for q in range(g0, c + 1): ws.cell(3, q).fill = isi(TINTA); ws.cell(3, q).border = Border(right=Side(style='thick', color='FFFFFF') if q == c else None)
              g0 = letak(i + 1)
          sel = f'{h}{AWAL}:{h}{SAMPAI}'; pr = dict(promptTitle=f['l'][:32], prompt=petunjuk(f), errorTitle=f['l'][:32]); a = f'{h}{AWAL}'
          if f['t'] == 'pilih': dv(ws, sel, type='list', formula1=ref(f), error='Pilih dari daftar.', **pr)
          elif f['t'] == 'nik': dv(ws, sel, type='custom', formula1=f'AND(LEN({a})=16,ISNUMBER(-{a}))', error='Harus 16 digit angka.', **pr)
          elif f['t'] == 'nitku': dv(ws, sel, type='custom', formula1=f'AND(LEN({a})=22,ISNUMBER(-{a}))', error='Harus 22 digit angka.', **pr)
          elif f['t'] == 'uang': dv(ws, sel, type='decimal', operator='greaterThanOrEqual', formula1='0', error='Isi angka 0 atau lebih, tanpa Rp.', **pr)
          elif f['t'] == 'tarif': dv(ws, sel, type='decimal', operator='between', formula1='0', formula2='100', error='Isi 0 sampai 100.', **pr)
          elif f['t'] == 'bulan': dv(ws, sel, type='whole', operator='between', formula1='1', formula2='12', error='Isi angka 1 sampai 12, bukan nama bulan. Januari = 1, Mei = 5, Desember = 12.', **pr)
          elif f['t'] == 'bulat': dv(ws, sel, type='whole', operator='between', formula1='0', formula2='12', error='Isi 0 sampai 12.', **pr)
          elif f['t'] == 'tahun': dv(ws, sel, type='whole', operator='between', formula1='2025', formula2='2100', error='Isi tahun, contoh 2026.', **pr)
          elif f['t'] == 'tanggal': dv(ws, sel, type='date', operator='greaterThan', formula1='36526', error='Isi tanggal, contoh 31/12/2026. Bila ditolak, coba 31-Dec-2026.', **pr)
          else: dv(ws, sel, type='textLength', operator='lessThanOrEqual', formula1='100', error='Terlalu panjang.', **pr)
      # Kolom Cek: pemeriksaan ringan langsung di Excel
      def rumus(r):
          R = lambda x: f'{kolom[x]}{r}'
          u = [f'IF(TRIM({R("CounterpartTin")})="","NIK belum diisi"', f'IF(LEN({R("CounterpartTin")})<>16,"NIK harus 16 digit"', f'IF(ISNUMBER({R("CounterpartTin")}),"NIK harus format Teks"']
          for f in fs:
              if f.get('r') and f['x'] != 'CounterpartTin': u.append(f'IF({R(f["x"])}="","Isi: {f["l"][:24]}"')
          if TETAP: u.append(f'IF(AND({R("TaxPeriodMonthEnd")}<>"",{R("TaxPeriodMonthStart")}>{R("TaxPeriodMonthEnd")}),"Bulan berhenti < mulai"'); u.append(f'IF(B{r}="Bruto kosong","Isi bruto masa ini"')
          elif 'TaxPeriodMonthStart' in kolom: u.append(f'IF({R("TaxPeriodMonthStart")}>{R("TaxPeriodMonthEnd")},"Bulan selesai < mulai"')
          if 'CounterpartOpt' in kolom: u.append(f'IF(AND(LEFT({R("CounterpartOpt")},3)="WNA",{R("CounterpartPassport")}=""),"WNA: isi nomor paspor"')
          return f'=IF(COUNTA({kolom["_nama"]}{r}:{kolom["_b12"] if TETAP else akhir}{r})=0,"",' + ','.join(u) + ',"OK"' + ')' * len(u) + ')'
      for r in range(AWAL, (AWAL + 3 if contoh else CEK_SAMPAI + 1)):
          c = ws.cell(r, 1, rumus(r)); c.font = huruf(bold=True)
          if not TETAP: continue
          R = lambda x: f'{kolom[x]}{r}'; masa, bln = 'Mulai!$C$8', f'{R("_b1")}:{R("_b12")}'
          henti = f'IF({R("TaxPeriodMonthEnd")}="",12,{R("TaxPeriodMonthEnd")})'
          c = ws.cell(r, 2, f'=IF(COUNTA({R("_nama")}:{R("_b12")})=0,"",IF({masa}="","Isi masa di Mulai",IF({masa}>{henti},"Sudah berhenti",IF(OR(AND({R("TaxPeriodMonthStart")}<>"",{masa}<{R("TaxPeriodMonthStart")}),AND({R("TaxPeriodMonthStart")}="",SUM({bln})>0,SUM({R("_b1")}:INDEX({bln},1,{masa}))=0)),"Belum masuk",IF({masa}={henti},IF(AND(INDEX({bln},1,{masa})="",{R("SalaryPensionJhtTht")}="",{R("TaxPeriodMonthEnd")}=""),"Bruto kosong","{J[k]["nama"]}"),IF(N(INDEX({bln},1,{masa}))=0,"Bruto kosong","BPMP"))))))'); c.font = huruf(bold=True); c.alignment = tengah
          c = ws.cell(r, letak(b12) + 1, f'=IF(COUNT({bln})=0,"",SUM({bln}))'); c.number_format = '#,##0'; c.font = huruf(bold=True)
      rg = f'A{AWAL}:A{CEK_SAMPAI}'
      ws.conditional_formatting.add(rg, FormulaRule(formula=[f'A{AWAL}="OK"'], fill=isi('DDEFE3'), font=Font(color='1D5B37', bold=True)))
      ws.conditional_formatting.add(rg, FormulaRule(formula=[f'LEN(A{AWAL})>2'], fill=isi('FDE2DF'), font=Font(color='8E1D16', bold=True)))
      if TETAP:
          for t, w in (('BPMP', 'DDEFE3'), (J[k]['nama'], STABILO), ('Bruto kosong', 'FDE2DF')): ws.conditional_formatting.add(f'B{AWAL}:B{CEK_SAMPAI}', FormulaRule(formula=[f'B{AWAL}="{t}"'], fill=isi(w)))
      for i, b in enumerate(contoh or []):
          for x, v in b.items():
              c = ws[f'{kolom[x]}{AWAL + i}']; f = J[k]['f'][x]; c.value = v
              if f['t'] in FORMAT: c.number_format = FORMAT[f['t']]
      return ws
  for k in J: lembar(k, J[k]['sheet'])
  if TETAP:
      bruto = lambda awal, akhir, n, **k: {**{f'_b{i}': n for i in range(awal, akhir + 1)}, **k}
      lembar('A1', 'Contoh Pegawai Tetap', [
          {'_nama': 'Budi (contoh), masih bekerja', 'CounterpartTin': '3273011205900001', 'TaxExemptOpt': 'K/1', 'CounterpartPosition': 'Staf Keuangan', **bruto(1, 12, 9000000, _b3=17000000), 'TantiemBonusThr': 8000000, 'PensionContributionJhtThtFee': 2880000},
          {'_nama': 'Sari (contoh), berhenti Maret', 'CounterpartTin': '3273015708950002', 'TaxExemptOpt': 'TK/0', 'CounterpartPosition': 'Operator', 'TaxPeriodMonthEnd': 3, **bruto(1, 3, 5700000), 'PensionContributionJhtThtFee': 450000},
          {'_nama': 'Dewi (contoh), masuk Mei', 'CounterpartTin': '3273014505980003', 'TaxExemptOpt': 'TK/0', 'CounterpartPosition': 'Admin', **bruto(5, 12, 6000000)}])
  else:
      lembar('BP21', 'Contoh BP21', [
          {'_nama': 'Rina (contoh), pengajar', 'CounterpartTin': '3273015708950002', 'StatusTaxExemption': 'TK/0', 'TaxObjectCode': '21-100-18 - Imbalan kepada Penasihat, Pengajar, Pelatih, Penceramah, Penyuluh, dan Moderator', 'Gross': 5000000, 'Document': 'Kontrak', 'DocumentNumber': 'KTR-001/2026', 'DocumentDate': datetime.date(2026, 10, 1)}])

  # ---------- Keterangan: penjelasan lengkap setiap kolom ----------
  ket = wb.create_sheet('Keterangan', 1); ket.sheet_view.showGridLines = False; ket.sheet_properties.tabColor = STABILO
  ket['A1'] = 'Keterangan setiap kolom'; ket['A1'].font = huruf(bold=True, size=16, color=TINTA); ket.row_dimensions[1].height = 26
  for a, w in zip('ABCDE', (40, 24, 36, 30, 95)): ket.column_dimensions[a].width = w
  r = 3
  for k in J:
      c = ket.cell(r, 1, J[k]['sheet']); c.font = huruf(bold=True, size=13, color=TINTA); r += 1
      for i, t in enumerate(['Kolom', 'Sifat', 'Format isian', 'Contoh', 'Penjelasan']):
          c = ket.cell(r, i + 1, t); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA); c.alignment = kiri
      r += 1
      for f in J[k]['fields']:
          for i, t in enumerate([f['l'], sifat(f), f['fmt'], f['eg'], f.get('h') or '']):
              c = ket.cell(r, i + 1, t); c.alignment = Alignment(vertical='top', wrap_text=True); c.border = kotak; c.number_format = '@'
          ket.cell(r, 1).font = huruf(bold=True); ket.cell(r, 2).fill = isi(KORAL if f.get('r') else ABU if f.get('auto') or f['t'] == 'nama' else STABILO)
          ket.row_dimensions[r].height = 15.5 * max(1, -(-len(f.get('h') or '') // 95), -(-len(f['fmt']) // 34), -(-len(f['l']) // 38)) + 3
          r += 1
      r += 1

  # ---------- Kamus: tabel kode BP21 ----------
  if not TETAP:
    kol += 1; r0 = kol
    for i, t in enumerate(['Kode BP21', 'Jenis penghasilan', 'DPP (%)', 'Cara tarif']):
        c = kamus.cell(1, r0 + i, t); c.font = huruf(bold=True, color='FFFFFF'); c.fill = isi(TINTA)
    cara = {'TER': 'TER bulanan', 'PS17': 'Tarif Pasal 17', 'HARIAN': 'TER harian 0% / 0,5%', 'PESANGON': 'Final pesangon', 'PENSIUN': 'Final 0% / 5%'}
    for i, o in enumerate(D['O']):
        for q, v in enumerate([o[0], o[1], o[2], cara.get(o[3], f'Final {o[3]}%')]): kamus.cell(i + 2, r0 + q, v).alignment = kiri
    for i, w in enumerate((13, 95, 10, 24)): kamus.column_dimensions[L(r0 + i)].width = w
  kamus.freeze_panes = 'A2'; wb.move_sheet('Kamus', len(wb.sheetnames))
  wb.save(f'{sys.argv[2]}/{berkas}.xlsx')
