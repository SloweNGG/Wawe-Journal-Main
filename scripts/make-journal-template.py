# Ücretsiz trading journal şablonunu üretir: public/downloads/wawe-trading-journal-template.xlsx
# Çalıştır: uv run --with openpyxl python3 scripts/make-journal-template.py
#
# İlk sayfa (Trades) bilerek yalnızca veri sütunu içerir, formül yok: Wawe Journal'ın CSV/Excel importu ilk sayfayı okur,
# sütun adları /integrations/csv-excel'deki "her zaman çalışan" düzenle aynıdır. Formüller Calc ve Stats sayfalarında.
# 2026-12-02 doğrulandı: (1) formüller pycel ile hesaplatıldı, elle hesaplanan değerlerle aynı; (2) dosya quick-add.js'teki
# fileToCsvText gibi xlsx@0.18.5 sheet_to_json(raw:true) ile okunup parseCsvByBroker'dan geçirildi: 5 örnek satır, 0 hata,
# tarih Excel seri sayısından doğru okundu. Sütun ekler / adını değiştirirsen bu iki kontrolü tekrarla.
# "Setup" sütunu importta okunmaz (uygulamada eşleşen alan yok); yalnızca Stats sayfasındaki kurulum tablosu için.
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.formatting.rule import CellIsRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.utils import get_column_letter
from datetime import datetime
import sys, os

OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/downloads/wawe-trading-journal-template.xlsx'
N = 1000                 # şablondaki işlem satırı sayısı (2..N+1)
LAST = N + 1

INK = '1F2430'; MUTED = '6B7280'; ACCENT = '2F6FED'; LINE = 'E5E7EB'; HEAD_BG = 'F3F4F6'
GREEN = '15803D'; RED = 'B91C1C'
head_font = Font(bold=True, color=INK)
head_fill = PatternFill('solid', fgColor=HEAD_BG)
thin = Border(bottom=Side(style='thin', color=LINE))

COLS = [  # (başlık, genişlik, sayı biçimi, açıklama)
    ('Close Time', 18, 'yyyy-mm-dd hh:mm', 'When the trade closed. Required.'),
    ('Symbol', 11, '@', 'EURUSD, XAUUSD, BTCUSDT, NAS100… Required.'),
    ('Side', 8, '@', 'Buy or Sell (Long / Short also work). Required.'),
    ('Quantity', 10, '0.00', 'Lots for forex, gold and indices; units or contracts otherwise. Required.'),
    ('Entry Price', 12, '0.00000', 'Required.'),
    ('Exit Price', 12, '0.00000', 'Required.'),
    ('Stop Loss', 12, '0.00000', 'Your initial stop. Needed for the R multiple.'),
    ('Take Profit', 12, '0.00000', 'Your initial target.'),
    ('Profit', 11, '#,##0.00;[Red]-#,##0.00', 'P&L in account currency, as your broker shows it, before commission.'),
    ('Commission', 12, '#,##0.00', 'Fees for the trade (positive or negative, both work).'),
    ('Setup', 16, '@', 'Your setup or strategy name, e.g. Breakout, London open.'),
    ('Notes', 40, '@', 'Why you took it, how you felt, what you would do differently.'),
]
C = {name: get_column_letter(i + 1) for i, (name, *_ ) in enumerate(COLS)}

SAMPLES = [  # "Sample" notu: kullanıcı silsin diye
    (datetime(2026, 1, 5, 10, 42), 'EURUSD', 'Buy', 0.50, 1.08420, 1.08710, 1.08270, 1.08720, 145.00, -3.50, 'London open', 'Sample row: delete before you start.'),
    (datetime(2026, 1, 5, 15, 18), 'XAUUSD', 'Sell', 0.20, 2655.40, 2661.90, 2662.00, 2642.00, -130.00, -2.80, 'Breakout', 'Sample row: delete before you start.'),
    (datetime(2026, 1, 6, 9, 55), 'GBPUSD', 'Buy', 0.30, 1.25110, 1.25480, 1.24930, 1.25480, 111.00, -2.10, 'London open', 'Sample row: delete before you start.'),
    (datetime(2026, 1, 7, 16, 3), 'NAS100', 'Sell', 1.00, 21480.0, 21512.5, 21515.0, 21400.0, -32.50, -1.00, 'NY reversal', 'Sample row: delete before you start.'),
    (datetime(2026, 1, 8, 11, 27), 'EURUSD', 'Sell', 0.50, 1.08950, 1.08640, 1.09100, 1.08640, 155.00, -3.50, 'Breakout', 'Sample row: delete before you start.'),
]

wb = Workbook()

# ---------------- Trades (ilk sayfa, import edilen) ----------------
ws = wb.active
ws.title = 'Trades'
for i, (name, width, fmt, note) in enumerate(COLS, start=1):
    cell = ws.cell(row=1, column=i, value=name)
    cell.font = head_font; cell.fill = head_fill; cell.border = thin
    cell.alignment = Alignment(vertical='center')
    ws.column_dimensions[get_column_letter(i)].width = width
    for r in range(2, LAST + 1):
        ws.cell(row=r, column=i).number_format = fmt
ws.row_dimensions[1].height = 22
ws.freeze_panes = 'B2'
for r, row in enumerate(SAMPLES, start=2):
    for i, v in enumerate(row, start=1):
        ws.cell(row=r, column=i, value=v)

dv = DataValidation(type='list', formula1='"Buy,Sell"', allow_blank=True, showErrorMessage=False)
dv.add(f'{C["Side"]}2:{C["Side"]}{LAST}')
ws.add_data_validation(dv)
pr = f'{C["Profit"]}2:{C["Profit"]}{LAST}'
ws.conditional_formatting.add(pr, CellIsRule(operator='greaterThan', formula=['0'], font=Font(color=GREEN)))
ws.conditional_formatting.add(pr, CellIsRule(operator='lessThan', formula=['0'], font=Font(color=RED)))

# ---------------- Calc (satır başına yardımcı formüller) ----------------
cs = wb.create_sheet('Calc')
calc_heads = ['Net P&L', 'Equity', 'Peak', 'Drawdown', 'R multiple', 'Setup']
for i, h in enumerate(calc_heads, start=1):
    c = cs.cell(row=1, column=i, value=h); c.font = head_font; c.fill = head_fill; c.border = thin
    cs.column_dimensions[get_column_letter(i)].width = 13
T = "Trades!"
for r in range(2, LAST + 1):
    p, f = f'{T}{C["Profit"]}{r}', f'{T}{C["Commission"]}{r}'
    e, x, s = f'{T}{C["Entry Price"]}{r}', f'{T}{C["Exit Price"]}{r}', f'{T}{C["Stop Loss"]}{r}'
    cs[f'A{r}'] = f'=IF({p}="","",{p}-ABS(N({f})))'
    cs[f'B{r}'] = f'=IF(A{r}="","",SUM($A$2:A{r}))'
    cs[f'C{r}'] = f'=IF(B{r}="","",MAX(0,MAX($B$2:B{r})))'
    cs[f'D{r}'] = f'=IF(B{r}="","",C{r}-B{r})'
    # (exit - entry) / (entry - stop): buy ve sell için aynı sonucu verir
    cs[f'E{r}'] = f'=IF(OR({e}="",{x}="",{s}="",{e}={s},A{r}=""),"",({x}-{e})/({e}-{s}))'
    cs[f'F{r}'] = f'=IF(A{r}="","",{T}{C["Setup"]}{r})'
    for col, fmt in zip('ABCDE', ['#,##0.00', '#,##0.00', '#,##0.00', '#,##0.00', '0.00"R"']):
        cs[f'{col}{r}'].number_format = fmt
cs.freeze_panes = 'A2'
cs.sheet_properties.tabColor = 'D1D5DB'

# ---------------- Stats ----------------
st = wb.create_sheet('Stats', 1)  # Trades'ten hemen sonra
st.column_dimensions['A'].width = 30; st.column_dimensions['B'].width = 16; st.column_dimensions['C'].width = 62
st['A1'] = 'Trading journal stats'; st['A1'].font = Font(bold=True, size=16, color=INK)
st['A2'] = 'Everything below updates from the Trades sheet. Net P&L = Profit minus Commission.'
st['A2'].font = Font(color=MUTED)
NET = f'Calc!$A$2:$A${LAST}'
R = f'Calc!$E$2:$E${LAST}'
rows = [
    ('Trades', f'=COUNT({NET})', '0', 'Closed trades with a Profit value.'),
    ('Wins', f'=COUNTIF({NET},">0")', '0', ''),
    ('Losses', f'=COUNTIF({NET},"<0")', '0', ''),
    ('Win rate', '=IF(B4=0,"",B5/B4)', '0.0%', 'Wins ÷ trades. wawejournal.com/glossary/win-rate'),
    ('Net P&L', f'=SUM({NET})', '#,##0.00;[Red]-#,##0.00', ''),
    ('Gross profit', f'=SUMIF({NET},">0")', '#,##0.00', ''),
    ('Gross loss', f'=-SUMIF({NET},"<0")', '#,##0.00', ''),
    ('Profit factor', '=IF(B10=0,"",B9/B10)', '0.00', 'Gross profit ÷ gross loss. Above 1 = profitable. wawejournal.com/glossary/profit-factor'),
    ('Average win', f'=IF(B5=0,"",AVERAGEIF({NET},">0"))', '#,##0.00', ''),
    ('Average loss', f'=IF(B6=0,"",AVERAGEIF({NET},"<0"))', '#,##0.00;[Red]-#,##0.00', ''),
    ('Payoff ratio', '=IF(OR(B12="",B13=""),"",B12/ABS(B13))', '0.00', 'Average win ÷ average loss. wawejournal.com/glossary/payoff-ratio'),
    ('Expectancy per trade', '=IF(B4=0,"",B8/B4)', '#,##0.00;[Red]-#,##0.00', 'What an average trade makes. wawejournal.com/glossary/expectancy'),
    ('Max drawdown', f'=MAX(0,MAX(Calc!$D$2:$D${LAST}))', '#,##0.00', 'Deepest fall from a running equity peak. wawejournal.com/glossary/max-drawdown'),
    ('Average R multiple', f'=IF(COUNT({R})=0,"",AVERAGE({R}))', '0.00"R"', 'Needs Stop Loss. wawejournal.com/glossary/r-multiple'),
    ('Best trade', f'=IF(B4=0,"",MAX({NET}))', '#,##0.00', ''),
    ('Worst trade', f'=IF(B4=0,"",MIN({NET}))', '#,##0.00;[Red]-#,##0.00', ''),
]
for i, (label, formula, fmt, note) in enumerate(rows, start=4):
    st[f'A{i}'] = label; st[f'A{i}'].font = Font(color=INK)
    st[f'B{i}'] = formula; st[f'B{i}'].number_format = fmt; st[f'B{i}'].font = Font(bold=True, color=INK)
    st[f'C{i}'] = note; st[f'C{i}'].font = Font(color=MUTED)
    for col in 'ABC':
        st[f'{col}{i}'].border = thin

sr = 4 + len(rows) + 2
st[f'A{sr}'] = 'By setup'; st[f'A{sr}'].font = Font(bold=True, size=13, color=INK)
st[f'A{sr+1}'] = 'Type your setup names in column A, exactly as in the Trades sheet.'; st[f'A{sr+1}'].font = Font(color=MUTED)
hdr = sr + 2
for col, h in zip('ABCDE', ['Setup', 'Trades', 'Win rate', 'Net P&L', 'Avg R']):
    c = st[f'{col}{hdr}']; c.value = h; c.font = head_font; c.fill = head_fill; c.border = thin
st.column_dimensions['D'].width = 14; st.column_dimensions['E'].width = 12
SET = f'Calc!$F$2:$F${LAST}'
for k, name in enumerate(['London open', 'Breakout', 'NY reversal', '', '', '', '', ''], start=hdr + 1):
    st[f'A{k}'] = name or None
    st[f'B{k}'] = f'=IF(A{k}="","",COUNTIF({SET},A{k}))'
    st[f'C{k}'] = f'=IF(OR(A{k}="",B{k}=0),"",COUNTIFS({SET},A{k},{NET},">0")/B{k})'
    st[f'D{k}'] = f'=IF(A{k}="","",SUMIF({SET},A{k},{NET}))'
    st[f'E{k}'] = f'=IF(OR(A{k}="",SUMPRODUCT(({SET}=A{k})*ISNUMBER({R}))=0),"",AVERAGEIF({SET},A{k},{R}))'
    st[f'B{k}'].number_format = '0'; st[f'C{k}'].number_format = '0.0%'
    st[f'D{k}'].number_format = '#,##0.00;[Red]-#,##0.00'; st[f'E{k}'].number_format = '0.00"R"'

# ---------------- Read me ----------------
rm = wb.create_sheet('Read me')
rm.column_dimensions['A'].width = 110
lines = [
    ('Free trading journal template by Wawe Journal', Font(bold=True, size=16, color=INK)),
    ('wawejournal.com/trading-journal-template', Font(color=ACCENT)),
    ('', None),
    ('How to use it', Font(bold=True, size=13, color=INK)),
    ('1. Delete the five sample rows on the Trades sheet.', None),
    ('2. Add one row per closed trade. Close Time, Symbol, Side, Quantity, Entry Price and Exit Price are required.', None),
    ('3. Copy Profit from your broker, before commission. Put fees in Commission.', None),
    ('4. Fill in Stop Loss to get the R multiple, and Setup to compare your setups on the Stats sheet.', None),
    ('5. Open the Stats sheet: win rate, profit factor, expectancy, max drawdown and per-setup results update by themselves.', None),
    ('', None),
    ('Google Sheets', Font(bold=True, size=13, color=INK)),
    ('Upload the file to Google Drive and open it with Google Sheets, or use File → Import → Upload. The formulas work there too.', None),
    ('', None),
    ('Outgrowing the spreadsheet?', Font(bold=True, size=13, color=INK)),
    ('The Trades sheet uses the same column names as the Wawe Journal importer. Sign up free at wawejournal.com,', None),
    ('open Add Trade → CSV Import and drop this file in: every trade comes across, with an AI coach, prop firm rule tracking', None),
    ('and auto-sync for MetaTrader and cTrader on top.', None),
    ('', None),
    ('Notes', Font(bold=True, size=13, color=INK)),
    ('The template has room for 1,000 trades. Calc is a helper sheet: you do not need to edit it.', None),
    ('Trading involves risk. This template is a record-keeping tool, not investment advice.', Font(color=MUTED)),
]
for i, (text, font) in enumerate(lines, start=1):
    rm[f'A{i}'] = text
    if font: rm[f'A{i}'].font = font
    rm[f'A{i}'].alignment = Alignment(wrap_text=True)

# Sayfa sırası: Trades, Stats, Read me, Calc
wb.move_sheet('Read me', offset=-(len(wb.sheetnames) - 3))
wb.properties.title = 'Trading journal template'
wb.properties.creator = 'Wawe Journal'
wb.active = 0

os.makedirs(os.path.dirname(OUT), exist_ok=True)
wb.save(OUT)
print('saved', OUT, wb.sheetnames)
