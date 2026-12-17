// ============================================================
// QUICK MODAL I18N - Hızlı İşlem Modal'ı Çevirileri
// Dil: İngilizce (varsayılan), Türkçe, Almanca
// ⭐ Emoji temizlendi - ikonlar JS ICONS objesinden geliyor
// ⭐ Date picker için yeni key'ler eklendi
// ============================================================

const quickTranslations = {
  en: {
    "quickmodal.sym_mine": "My symbols",
    "quickmodal.sym_mine_hint": "Type a symbol (e.g. USOIL, EURUSD.m) and add it to keep it here.",
    "quickmodal.sym_add": "Add \"{{symbol}}\" to my symbols",
    "quickmodal.sym_remove": "Remove",
    "quickmodal.sym_recent": "Recent",
    "quickmodal.csv_drop_title": "Drag and drop your file here",
    "quickmodal.bulk_use_example": "Add example",
    "quickmodal.bulk_format_label": "Format",
    "quickmodal.bulk_example_label": "Example",
    "quickmodal.bulk_lines": "{{count}} lines",
    "quickmodal.title": "Add Trade",
    "quickmodal.tab_quick": "Quick Add",
    "quickmodal.tab_price": "Price Based",
    "quickmodal.tab_csv": "CSV Import",
    "quickmodal.tab_bulk": "Bulk Paste",
    "quickmodal.map_title": "We don't recognise this file's format",
    "quickmodal.map_desc": "Pick which column holds what, or let AI map it. The mapping is kept in this browser, so the same format is recognised next time.",
    "quickmodal.map_ai": "Map with AI",
    "quickmodal.map_ai_busy": "Mapping…",
    "quickmodal.map_apply": "Apply Mapping",
    "quickmodal.map_fill_based": "Each row is a single buy or sell (a fill); pair them into trades",
    "quickmodal.map_missing": "Required fields missing: {{fields}}",
    "quickmodal.map_no_rows": "No trades could be read with this mapping. Check the columns.",
    "quickmodal.map_saved": "{{count}} trades read. Mapping saved; this format will be recognised next time.",
    "quickmodal.map_pnl": "P&L",
    "quickmodal.map_ticket": "Trade ID",
    "quickmodal.map_comment": "Comment",
    "quickmodal.map_column": "Column {{n}}",
    "quickmodal.map_ai_privacy": "AI only sees the headers and the first 5 rows.",
    "quickmodal.tab_ai": "Add with AI",
    "quickmodal.tab_reorder_hint": "Drag to reorder, or use the order button on the right.",
    "quickmodal.tab_order_title": "Tab order",
    "quickmodal.tab_order_note": "The first tab opens by default.",
    "quickmodal.tab_order_reset": "Reset",
    "quickmodal.tab_order_default": "Opens first",
    "quickmodal.tab_order_up": "Move {{name}} up",
    "quickmodal.tab_order_down": "Move {{name}} down",
    "quickmodal.ai_drop_hint": "Drop the image",
    "quickmodal.ai_drop_title": "Paste or drop screenshots",
    "quickmodal.ai_drop_desc": "MT4/MT5, cTrader, TradingView, your broker app or a prop firm dashboard. You can also paste with Ctrl+V.",
    "quickmodal.ai_choose_image": "Choose Image",
    "quickmodal.ai_remove_image": "Remove image",
    "quickmodal.ai_pasted_image": "Pasted image",
    "quickmodal.ai_text_label": "or describe it",
    "quickmodal.ai_text_placeholder": "e.g. Gold 0.5 lot long, in at 2350, out at 2365, stop 2340",
    "quickmodal.ai_privacy": "Wawe does not store the image; it is sent to an AI provider to be read, so crop out your name and account number. You check everything before saving.",
    "quickmodal.ai_usage": "AI today: {{used}}/{{limit}}",
    "quickmodal.ai_read": "Read with AI",
    "quickmodal.ai_reading": "Reading…",
    "quickmodal.ai_need_input": "Add a screenshot or describe the trade.",
    "quickmodal.ai_missing": "Not shown on the screen: {{fields}}. Fill in before saving.",
    "quickmodal.ai_uncertain": "Not certain, please check: {{fields}}.",
    "quickmodal.ai_size_converted": "The size was shown in units or money and was converted; check the lot.",
    "quickmodal.ai_max_images": "At most {{count}} images at once.",
    "quickmodal.fix_title": "Complete the missing fields",
    "quickmodal.fix_desc": "The screen does not show everything for these trades. Fill in the gaps and they join the list; trades left empty are not imported.",
    "quickmodal.fix_waiting": "{{count}} trade(s) wait for a missing field.",
    "quickmodal.ai_none": "No trade found.",
    "quickmodal.text_filled": "The form was filled from your text (no AI used). Check the values, then save.",
    "quickmodal.text_found_many": "{{count}} trades read from your text",
    "quickmodal.pasted_table": "Pasted table",
    "quickmodal.ai_filled": "AI filled in the form. Check the values, then save.",
    "quickmodal.ai_found_many": "AI read {{count}} trades",
    "quickmodal.ai_no_exit": "No exit price was found; enter it before saving.",
    "quickmodal.ai_no_lot_single": "The size was not found; check the lot.",
    "quickmodal.ai_check_multiplier": "Unknown instrument: \"Other\" is selected, enter its multiplier.",
    "quickmodal.ai_pnl_mismatch": "#{{n}} {{symbol}}: the P&L read ({{pnl}}) does not match the prices ({{calc}}). Check it.",
    "quickmodal.ai_no_lot": "#{{n}} {{symbol}}: size not found, skipped.",
    "quickmodal.ai_open_waiting": "{{count}} open position(s): type the exit price above once closed and they join the list.",
    "quickmodal.fix_open": "open position",
    "quickmodal.fix_all_symbol": "Symbol for all {{count}} trades without one",
    "quickmodal.ai_price_calc": "{{fields}} was not on the screen: calculated from the P&L shown, please check.",
    "quickmodal.fix_calc": "calculated from P&L",
    "quickmodal.fix_no_price": "Prices are not on the screen: save {{count}} trade(s) with their P&L only",
    "quickmodal.ai_binary": "Binary option, lot = stake",
    "quickmodal.ai_guide_title": "Which screen should I capture?",
    "quickmodal.ai_guide_lead": "The list of closed trades reads best: symbol, side, size, entry, exit and P&L should be visible.",
    "quickmodal.ai_guide_search": "Find your platform: MT5, Binance, Tradovate…",
    "quickmodal.ai_guide_none": "This platform is not in the list yet. Try its closed trades screen (History, Closed positions).",
    "quickmodal.guide_tip_closed": "Each row is a whole trade; all of them are read.",
    "quickmodal.guide_tip_wide": "All columns must be visible; widen the window or take two screenshots.",
    "quickmodal.guide_tip_fills": "Buys and sells are separate rows; both rows of a trade must be in the picture.",
    "quickmodal.guide_tip_detail": "The list shows no prices; open the trade and capture its details.",
    "quickmodal.guide_tip_noexit": "No exit price on this screen; it is calculated from the P&L, please check it.",
    "quickmodal.guide_tip_noentry": "No entry price on this screen; it is calculated from the P&L or asked for.",
    "quickmodal.guide_tip_open": "Open positions; once closed, you type the exit price yourself.",
    "quickmodal.guide_tip_symbol": "The symbol is not on the screen; you are asked once.",
    "quickmodal.guide_tip_side": "The side is not printed; it is taken from prices and P&L, please check it.",
    "quickmodal.guide_tip_csv": "The file export holds more; you can also try the CSV tab.",
    "quickmodal.guide_tip_totals": "Cost and proceeds are totals; entry and exit are worked out from the quantity, please check them.",
    "quickmodal.guide_untested": "We have not tested this screen yet; please check the result.",
    "quickmodal.guide_tip_binary": "Open the trade so that the opening and closing price are visible.",
    "quickmodal.ai_no_date": "{{count}} trade(s) have no date; today is used.",
    "quickmodal.ai_limit": "You have used today's AI limit (shared with the AI coach). It resets tomorrow; Pro gives you more per day.",
    "quickmodal.ai_busy": "The AI is busy right now. Try again in a minute.",
    "quickmodal.ai_error": "The AI could not read it. Try again.",
    "quickmodal.ai_bad_image": "This image cannot be used. Use a PNG, JPG or WEBP screenshot.",
    "quickmodal.ai_login": "Sign in to use AI.",

    // Quick Mode
    "quickmodal.mode_quick": "Quick Entry",
    "quickmodal.mode_price": "Price Calculation",
    "quickmodal.symbol": "Symbol *",
    "quickmodal.symbol_hint": "Enter symbol manually",
    "quickmodal.side": "Direction *",
    "quickmodal.buy": "Buy",
    "quickmodal.sell": "Sell",
    "quickmodal.pnl": "P&L *",
    "quickmodal.risk_reward": "Risk / Reward",
    "quickmodal.strategy": "Strategy",
    "quickmodal.no_strategy": "— No Strategy —",
    "quickmodal.create_strategy": "New",
    "quickmodal.saving": "Saving...",
    "quickmodal.strategy_placeholder": "Select a strategy",

    // Price Mode
    "quickmodal.instrument": "Instrument *",
    "quickmodal.instrument_forex": "Forex",
    "quickmodal.instrument_gold": "Gold",
    "quickmodal.instrument_index": "Index",
    "quickmodal.instrument_crypto": "Crypto",
    "quickmodal.instrument_other": "Other",
    "quickmodal.custom_multiplier": "Manual Multiplier *",
    "quickmodal.entry_price": "Entry Price *",
    "quickmodal.exit_price": "Exit Price",
    "quickmodal.stop_loss": "Stop Loss",
    "quickmodal.take_profit": "Take Profit",
    "quickmodal.lot": "Lot *",
    "quickmodal.commission": "Commission",
    "quickmodal.swap": "Swap",
    "quickmodal.gross": "Gross",
    "quickmodal.net": "Net",
    "quickmodal.comm_auto_hint": "Auto",
    "quickmodal.estimated_pnl": "Est. P&L",
    "quickmodal.rr_calculated": "R:R",
    "quickmodal.calculate_from_price": "Calculate from price",
    "quickmodal.enter_manually": "Enter manually",

    // Notes & Date
    "quickmodal.notes": "Notes",
    "quickmodal.notes_placeholder": "Notes...",
    "quickmodal.date": "Date",
    "quickmodal.date_placeholder": "Select date",
    "quickmodal.date_prev_month": "Previous month",
    "quickmodal.date_next_month": "Next month",
    "quickmodal.date_today": "Today",
    "quickmodal.date_clear": "Clear",
    "quickmodal.loading_saving": "Saving trade...",

    // Strategy Chip Grid
    "quickmodal.select_strategy": "Select Strategy",
    "quickmodal.refresh": "Refresh",
    "quickmodal.clear": "Clear",
    "quickmodal.loading_strategies": "Loading strategies...",
    "quickmodal.no_strategies": "No strategies added yet.",
    "quickmodal.create_strategy_link": "Create a strategy →",
    "quickmodal.strategy_selected": "Strategy selected",
    "quickmodal.strategy_cleared": "Strategy cleared",

    // CSV Import
    "quickmodal.csv_import_title": "CSV Import",
    "quickmodal.csv_import_desc": "Upload your export from MT4/MT5, cTrader, Tradovate, Binance, Bybit or Excel",
    "quickmodal.csv_choose_file": "Choose File",
    "quickmodal.csv_file_selected": "File selected: {{filename}}",
    "quickmodal.csv_no_file": "No file selected",
    "quickmodal.csv_processing": "Processing...",
    "quickmodal.csv_importing": "Importing...",
    "quickmodal.csv_import_success": "{{count}} trades imported successfully!",
    "quickmodal.csv_all_duplicates": "All {{count}} trades are already imported! No duplicates added.",
    "quickmodal.csv_duplicates_skipped": "{{count}} new trades imported ({{skipped}} duplicates skipped).",
    "quickmodal.csv_import_error": "{{success}} imported, {{failed}} errors!",
    "quickmodal.csv_no_data": "No data found in CSV file!",
    "quickmodal.csv_unsupported_type": "Unsupported file type. Upload a CSV, Excel or HTML file.",
    "quickmodal.csv_one_trade_file": "Select one trade file at a time. Only a Tradovate Cash History file can go with it.",
    "quickmodal.csv_cash_attached": "Cash History added: commissions are now in the preview.",
    "quickmodal.csv_commission_updated": "Commissions added to {{count}} trades already in your journal.",
    "quickmodal.tv_no_commission": "Tradovate's Performance and Orders files have no commissions, so P&L is before fees. To add them, download the Cash History report for the same dates from Tradovate and select it together with this file, or drop it here.",
    "quickmodal.tv_cash_only": "This is a Tradovate Cash History file. It holds commissions, not trades. Select it together with your Performance or Orders file, or load that file first and then drop this one.",
    "quickmodal.tv_fees_applied": "Commissions and fees from Cash History added: ${{amount}} across {{count}} trades. P&L is after fees.",
    "quickmodal.tv_fees_unmatched": "${{amount}} in fees did not match a trade in this file (an open position or a trade the file does not include) and was not added.",
    "quickmodal.tv_fees_none": "The Cash History file does not match these trades (different account or dates), so no commissions were added.",
    "quickmodal.tv_fees_account": "The Cash History file has {{count}} accounts. Fees were taken from {{account}}, the one that matches these trades.",
    "quickmodal.tv_open_positions": "{{count}} positions are still open at the end of the file (no closing order) and were not imported.",
    "quickmodal.tv_unknown_multiplier": "The point value of {{roots}} is not known, so P&L was calculated in points. Edit the trade to check it.",
    "quickmodal.tv_multi_account": "The file has {{count}} Tradovate accounts and all of them go into the selected journal. To keep them apart, export one account at a time.",
    "quickmodal.tv_row_invalid_perf": "Row {{line}}: symbol, quantity or price is missing or invalid; skipped.",
    "quickmodal.tv_row_invalid_orders": "Row {{line}}: side, contract or price is missing or invalid; skipped.",
    "quickmodal.csv_required_fields": "Missing required fields in row {{row}}",
    "quickmodal.csv_invalid_date": "Invalid date format in row {{row}}",
    "quickmodal.csv_drop_hint": "Drop the file",
    "quickmodal.records": "trades",
    "quickmodal.more_records": "...and {{count}} more trades",
    "quickmodal.more_errors": "...and {{count}} more errors",

    // Bulk Paste
    "quickmodal.bulk_title": "Bulk Add Trades",
    "quickmodal.bulk_desc": "Enter one trade per line in the following format:",
    "quickmodal.bulk_format": "symbol,direction,lot,entry,exit,date,notes",
    "quickmodal.bulk_example": "EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,First trade",
    "quickmodal.bulk_placeholder": "EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,First trade\nXAUUSD,SHORT,0.05,2450.00,2440.00,2026-01-15,Gold trade",
    "quickmodal.bulk_processing": "Processing...",
    "quickmodal.bulk_progress": "{{current}} / {{total}} trades added ({{failed}} failed)",
    "quickmodal.bulk_complete": "{{success}} trades added successfully!",
    "quickmodal.bulk_error": "{{success}} added, {{failed}} errors!",
    "quickmodal.bulk_required": "Please enter at least one trade!",
    "quickmodal.bulk_invalid_format": "Invalid format in line {{line}}: {{error}}",
    "quickmodal.bulk_today_tag": "today",
    "quickmodal.bulk_today_hint": "{{count}} line(s) have no date and will use today's date ({{date}}): {{rows}}",

    // Validation
    "quickmodal.error_symbol_required": "Please enter a symbol!",
    "quickmodal.error_pnl_required": "Please enter a valid P&L!",
    "quickmodal.error_pnl_invalid": "P&L must be a number!",
    "quickmodal.error_entry_required": "Entry price is required!",
    "quickmodal.error_entry_invalid": "Please enter a valid entry price!",
    "quickmodal.error_exit_invalid": "Please enter a valid exit price! Only closed trades can be added.",
    "quickmodal.error_lot_required": "Lot is required!",
    "quickmodal.error_lot_invalid": "Please enter a valid lot size!",
    "quickmodal.error_instrument_required": "Please select an instrument!",
    "quickmodal.error_multiplier_required": "Manual multiplier is required!",
    "quickmodal.error_auth_required": "Please login first!",
    "quickmodal.error_connection": "No system connection!",
    "quickmodal.error_save": "Save error: {{message}}",
    "quickmodal.error_general": "An error occurred. Please try again.",

    // Success
    "quickmodal.success_saved": "Trade added successfully!",

    // Buttons
    "quickmodal.cancel": "Cancel",
    "quickmodal.save": "Save",
    "quickmodal.import": "Import",
    "quickmodal.paste_add": "Add Trades",

    // Commission Modal
    "quickmodal.comm_modal_title": "Commission & Swap Templates",
    "quickmodal.comm_presets_title": "PRESETS",
    "quickmodal.comm_template_name": "TEMPLATE NAME",
    "quickmodal.comm_template_name_ph": "e.g. cTrader Raw",
    "quickmodal.comm_rate_per_lot": "COMMISSION PER LOT",
    "quickmodal.comm_auto_toggle": "Calculate automatically by lot in future trades",
    "quickmodal.comm_delete": "Delete Template",
    "quickmodal.comm_save_apply": "Save & Apply",
    "quickmodal.comm_new_template": "+ New Template",
    "quickmodal.comm_zero_label": "Zero Commission",
    "quickmodal.comm_updated_msg": "Commission template updated: ",
    "quickmodal.comm_deleted_msg": "Template deleted.",
    "quickmodal.dismiss": "Cancel"
  },

  tr: {
    "quickmodal.sym_mine": "Sembollerim",
    "quickmodal.sym_mine_hint": "Kutuya bir sembol yazıp ekle (ör. USOIL, EURUSD.m), hep burada dursun.",
    "quickmodal.sym_add": "\"{{symbol}}\" sembollerime ekle",
    "quickmodal.sym_remove": "Kaldır",
    "quickmodal.sym_recent": "Son kullanılanlar",
    "quickmodal.csv_drop_title": "Dosyanı buraya sürükleyip bırak",
    "quickmodal.csv_drop_hint": "Dosyayı bırak",
    "quickmodal.records": "işlem",
    "quickmodal.more_records": "...ve {{count}} işlem daha",
    "quickmodal.more_errors": "...ve {{count}} hata daha",
    "quickmodal.bulk_use_example": "Örnek ekle",
    "quickmodal.bulk_format_label": "Format",
    "quickmodal.bulk_example_label": "Örnek",
    "quickmodal.bulk_lines": "{{count}} satır",
    "quickmodal.title": "İşlem Ekle",
    "quickmodal.tab_quick": "Hızlı Ekle",
    "quickmodal.tab_price": "Fiyattan Hesapla",
    "quickmodal.tab_csv": "CSV İçe Aktar",
    "quickmodal.tab_bulk": "Toplu Metin",
    "quickmodal.map_title": "Bu dosyanın formatını tanımadık",
    "quickmodal.map_desc": "Hangi sütunun ne olduğunu seç ya da AI'ya eşlet. Eşleme bu tarayıcıda saklanır; aynı format bir dahaki sefere otomatik tanınır.",
    "quickmodal.map_ai": "AI ile Eşle",
    "quickmodal.map_ai_busy": "Eşleniyor…",
    "quickmodal.map_apply": "Eşlemeyi Uygula",
    "quickmodal.map_fill_based": "Her satır tek bir alış ya da satış (dolum); bunları işlemlere eşleştir",
    "quickmodal.map_missing": "Zorunlu alanlar eksik: {{fields}}",
    "quickmodal.map_no_rows": "Bu eşlemeyle işlem okunamadı. Sütunları kontrol et.",
    "quickmodal.map_saved": "{{count}} işlem okundu. Eşleme kaydedildi; bu format bir dahaki sefere otomatik tanınır.",
    "quickmodal.map_pnl": "K/Z",
    "quickmodal.map_ticket": "İşlem No",
    "quickmodal.map_comment": "Yorum",
    "quickmodal.map_column": "Sütun {{n}}",
    "quickmodal.map_ai_privacy": "AI'ya yalnızca başlıklar ve ilk 5 satır gider.",
    "quickmodal.tab_ai": "AI ile Ekle",
    "quickmodal.tab_reorder_hint": "Sürükleyerek ya da sağdaki sıralama butonuyla yerini değiştir.",
    "quickmodal.tab_order_title": "Sekme sırası",
    "quickmodal.tab_order_note": "İlk sıradaki sekme açılışta seçili gelir.",
    "quickmodal.tab_order_reset": "Sıfırla",
    "quickmodal.tab_order_default": "İlk açılan",
    "quickmodal.tab_order_up": "{{name}} yukarı",
    "quickmodal.tab_order_down": "{{name}} aşağı",
    "quickmodal.ai_drop_hint": "Görseli bırak",
    "quickmodal.ai_drop_title": "Ekran görüntülerini yapıştır veya bırak",
    "quickmodal.ai_drop_desc": "MT4/MT5, cTrader, TradingView, broker uygulaması ya da prop firma paneli. Ctrl+V ile de yapıştırabilirsin.",
    "quickmodal.ai_choose_image": "Görsel Seç",
    "quickmodal.ai_remove_image": "Görseli kaldır",
    "quickmodal.ai_pasted_image": "Yapıştırılan görsel",
    "quickmodal.ai_text_label": "veya yazarak anlat",
    "quickmodal.ai_text_placeholder": "örn: Altın 0.5 lot long, 2350'den girdim 2365'te kapattım, stop 2340",
    "quickmodal.ai_privacy": "Wawe görseli saklamaz; okunması için AI sağlayıcısına gönderilir, adını ve hesap numaranı kırp. Kaydetmeden önce sen kontrol edersin.",
    "quickmodal.ai_usage": "Bugünkü AI hakkı: {{used}}/{{limit}}",
    "quickmodal.ai_read": "AI ile Oku",
    "quickmodal.ai_reading": "Okunuyor…",
    "quickmodal.ai_need_input": "Bir ekran görüntüsü ekle ya da işlemi yaz.",
    "quickmodal.ai_missing": "Ekranda görünmüyor: {{fields}}. Kaydetmeden önce gir.",
    "quickmodal.ai_uncertain": "Emin olunamadı, kontrol et: {{fields}}.",
    "quickmodal.ai_size_converted": "Boyut birim ya da para olarak yazıyordu, çevrildi; lotu kontrol et.",
    "quickmodal.ai_max_images": "Tek seferde en çok {{count}} görsel.",
    "quickmodal.fix_title": "Eksik alanları tamamla",
    "quickmodal.fix_desc": "Bu işlemlerin bazı bilgileri ekranda görünmüyor. Eksiği yazınca listeye eklenir; boş bırakılan işlem içe aktarılmaz.",
    "quickmodal.fix_waiting": "{{count}} işlem eksik alan bekliyor.",
    "quickmodal.ai_none": "İşlem bulunamadı.",
    "quickmodal.text_filled": "Form yazından dolduruldu (AI kullanılmadı). Değerleri kontrol edip kaydet.",
    "quickmodal.text_found_many": "Yazından {{count}} işlem okundu",
    "quickmodal.pasted_table": "Yapıştırılan tablo",
    "quickmodal.ai_filled": "AI formu doldurdu. Değerleri kontrol edip kaydet.",
    "quickmodal.ai_found_many": "AI {{count}} işlem okudu",
    "quickmodal.ai_no_exit": "Çıkış fiyatı bulunamadı; kaydetmeden önce gir.",
    "quickmodal.ai_no_lot_single": "Lot bulunamadı; lotu kontrol et.",
    "quickmodal.ai_check_multiplier": "Enstrüman tanınmadı: \"Diğer\" seçildi, çarpanı gir.",
    "quickmodal.ai_pnl_mismatch": "#{{n}} {{symbol}}: okunan K/Z ({{pnl}}) fiyatlarla ({{calc}}) tutmuyor. Kontrol et.",
    "quickmodal.ai_no_lot": "#{{n}} {{symbol}}: lot bulunamadı, atlandı.",
    "quickmodal.ai_open_waiting": "{{count}} açık pozisyon: kapattıysan çıkış fiyatını yukarıya yaz, listeye eklenir.",
    "quickmodal.fix_open": "açık pozisyon",
    "quickmodal.fix_all_symbol": "Sembolü olmayan {{count}} işlemin hepsi için sembol",
    "quickmodal.ai_price_calc": "{{fields}} ekranda yoktu: görünen K/Z'den hesaplandı, kontrol et.",
    "quickmodal.fix_calc": "K/Z'den hesaplandı",
    "quickmodal.fix_no_price": "Fiyatlar ekranda yok: {{count}} işlemi yalnızca K/Z'siyle kaydet",
    "quickmodal.ai_binary": "İkili opsiyon, lot = yatırılan tutar",
    "quickmodal.ai_guide_title": "Hangi ekranı çekmeliyim?",
    "quickmodal.ai_guide_lead": "En iyi sonuç kapanmış işlemler listesinden gelir: sembol, yön, lot, giriş, çıkış ve K/Z görünsün.",
    "quickmodal.ai_guide_search": "Platformunu ara: MT5, Binance, Tradovate…",
    "quickmodal.ai_guide_none": "Bu platform henüz listede yok. Kapanmış işlemler ekranını dene (History, Closed positions).",
    "quickmodal.guide_tip_closed": "Her satır tam bir işlem; hepsi okunur.",
    "quickmodal.guide_tip_wide": "Tüm sütunlar görünsün; pencereyi genişlet ya da iki görüntü çek.",
    "quickmodal.guide_tip_fills": "Alım ve satım ayrı satırlarda; bir işlemin iki satırı da görüntüde olsun.",
    "quickmodal.guide_tip_detail": "Liste fiyat göstermiyor; işlemi açıp detayını çek.",
    "quickmodal.guide_tip_noexit": "Çıkış fiyatı bu ekranda yok; K/Z'den hesaplanır, kontrol et.",
    "quickmodal.guide_tip_noentry": "Giriş fiyatı bu ekranda yok; K/Z'den hesaplanır ya da sorulur.",
    "quickmodal.guide_tip_open": "Açık pozisyonlar; kapattıysan çıkış fiyatını sen yazarsın.",
    "quickmodal.guide_tip_symbol": "Sembol ekranda yazmıyor; bir kez sorulur.",
    "quickmodal.guide_tip_side": "Yön yazmıyor; fiyat ve K/Z'den bulunur, kontrol et.",
    "quickmodal.guide_tip_csv": "Dosya dışa aktarımı daha eksiksiz; CSV sekmesini de deneyebilirsin.",
    "quickmodal.guide_tip_totals": "Maliyet ve satış toplam tutardır; giriş ve çıkış adetle hesaplanır, kontrol et.",
    "quickmodal.guide_untested": "Bu ekranı henüz denemedik, sonucu kontrol et.",
    "quickmodal.guide_tip_binary": "İşlemi aç; açılış ve kapanış fiyatı görünsün.",
    "quickmodal.ai_no_date": "{{count}} işlemde tarih yok; bugünün tarihi kullanılacak.",
    "quickmodal.ai_limit": "Bugünkü AI hakkın doldu (AI koçla ortak). Yarın yenilenir; Pro ile günde daha fazla kullanabilirsin.",
    "quickmodal.ai_busy": "AI şu an yoğun. Bir dakika sonra tekrar dene.",
    "quickmodal.ai_error": "AI okuyamadı. Tekrar dene.",
    "quickmodal.ai_bad_image": "Bu görsel kullanılamıyor. PNG, JPG veya WEBP ekran görüntüsü yükle.",
    "quickmodal.ai_login": "AI için giriş yapmalısın.",

    "quickmodal.mode_quick": "Hızlı Giriş",
    "quickmodal.mode_price": "Fiyat Hesaplama",
    "quickmodal.symbol": "Sembol *",
    "quickmodal.symbol_hint": "Sembolü manuel gir",
    "quickmodal.side": "Yön *",
    "quickmodal.buy": "Alış",
    "quickmodal.sell": "Satış",
    "quickmodal.pnl": "K/Z *",
    "quickmodal.risk_reward": "Risk / Reward",
    "quickmodal.strategy": "Strateji",
    "quickmodal.no_strategy": "— Strateji Yok —",
    "quickmodal.create_strategy": "Yeni",
    "quickmodal.saving": "Kaydediliyor...",
    "quickmodal.strategy_placeholder": "Strateji seç",

    "quickmodal.instrument": "Enstrüman *",
    "quickmodal.instrument_forex": "Forex",
    "quickmodal.instrument_gold": "Altın",
    "quickmodal.instrument_index": "Endeks",
    "quickmodal.instrument_crypto": "Kripto",
    "quickmodal.instrument_other": "Diğer",
    "quickmodal.custom_multiplier": "Manuel Çarpan *",
    "quickmodal.entry_price": "Giriş Fiyatı *",
    "quickmodal.exit_price": "Çıkış Fiyatı",
    "quickmodal.stop_loss": "Stop Loss",
    "quickmodal.take_profit": "Take Profit",
    "quickmodal.lot": "Lot *",
    "quickmodal.commission": "Komisyon",
    "quickmodal.swap": "Swap",
    "quickmodal.gross": "Brüt",
    "quickmodal.net": "Net",
    "quickmodal.comm_auto_hint": "Otomatik",
    "quickmodal.estimated_pnl": "Tahmini K/Z",
    "quickmodal.rr_calculated": "R/R",
    "quickmodal.calculate_from_price": "Fiyattan hesapla",
    "quickmodal.enter_manually": "Manuel gir",

    "quickmodal.notes": "Notlar",
    "quickmodal.notes_placeholder": "Notlar…",
    "quickmodal.date": "Tarih",
    "quickmodal.date_placeholder": "Tarih seç",
    "quickmodal.date_prev_month": "Önceki ay",
    "quickmodal.date_next_month": "Sonraki ay",
    "quickmodal.date_today": "Bugün",
    "quickmodal.date_clear": "Temizle",
    "quickmodal.loading_saving": "İşlem kaydediliyor...",

    "quickmodal.select_strategy": "Strateji Seç",
    "quickmodal.refresh": "Yenile",
    "quickmodal.clear": "Temizle",
    "quickmodal.loading_strategies": "Stratejiler yükleniyor...",
    "quickmodal.no_strategies": "Henüz strateji eklenmemiş.",
    "quickmodal.create_strategy_link": "Strateji oluştur →",
    "quickmodal.strategy_selected": "Strateji seçildi",
    "quickmodal.strategy_cleared": "Strateji temizlendi",

    "quickmodal.csv_import_title": "CSV İçe Aktar",
    "quickmodal.csv_import_desc": "MT4/MT5, cTrader, Tradovate, Binance, Bybit veya Excel dışa aktarım dosyanı yükle",
    "quickmodal.csv_choose_file": "Dosya Seç",
    "quickmodal.csv_file_selected": "Dosya seçildi: {{filename}}",
    "quickmodal.csv_no_file": "Dosya seçilmedi",
    "quickmodal.csv_processing": "İşleniyor...",
    "quickmodal.csv_importing": "İçe aktarılıyor...",
    "quickmodal.csv_import_success": "{{count}} işlem başarıyla içe aktarıldı!",
    "quickmodal.csv_all_duplicates": "Dosyadaki tüm işlemler ({{count}}) zaten kayıtlı! Mükerrer kayıt oluşturulmadı.",
    "quickmodal.csv_duplicates_skipped": "{{count}} yeni işlem eklendi ({{skipped}} mükerrer işlem atlandı).",
    "quickmodal.csv_import_error": "{{success}} içe aktarıldı, {{failed}} hata!",
    "quickmodal.csv_no_data": "CSV dosyasında veri bulunamadı!",
    "quickmodal.csv_unsupported_type": "Desteklenmeyen dosya tipi. CSV, Excel veya HTML yükle.",
    "quickmodal.csv_one_trade_file": "Her seferinde tek bir işlem dosyası seç. Yanına yalnızca Tradovate Cash History dosyası eklenebilir.",
    "quickmodal.csv_cash_attached": "Cash History eklendi: komisyonlar önizlemede.",
    "quickmodal.csv_commission_updated": "Defterde zaten olan {{count}} işleme komisyon eklendi.",
    "quickmodal.tv_no_commission": "Tradovate'in Performance ve Orders dosyalarında komisyon yok, K/Z komisyon öncesi. Komisyonları eklemek için Tradovate'ten aynı tarih aralığının Cash History dosyasını indirip bu dosyayla birlikte seçin ya da buraya bırakın.",
    "quickmodal.tv_cash_only": "Bu bir Tradovate Cash History dosyası: içinde işlem değil, komisyonlar var. Performance ya da Orders dosyanla birlikte seç, ya da önce o dosyayı yükleyip ardından bunu bırak.",
    "quickmodal.tv_fees_applied": "Cash History'deki komisyon ve ücretler eklendi: {{count}} işleme toplam ${{amount}}. K/Z ücretler düşülmüş (net).",
    "quickmodal.tv_fees_unmatched": "${{amount}} tutarındaki ücret bu dosyadaki bir işlemle eşleşmedi (açık pozisyon ya da dosyada olmayan işlem) ve eklenmedi.",
    "quickmodal.tv_fees_none": "Cash History dosyası bu işlemlerle eşleşmedi (farklı hesap ya da tarih aralığı); komisyon eklenmedi.",
    "quickmodal.tv_fees_account": "Cash History dosyasında {{count}} hesap var; ücretler bu işlemlerle eşleşen {{account}} hesabından alındı.",
    "quickmodal.tv_open_positions": "{{count}} pozisyon dosyanın sonunda hâlâ açık (kapanış emri yok); bunlar içe aktarılmadı.",
    "quickmodal.tv_unknown_multiplier": "{{roots}} için kontrat çarpanı bilinmiyor; K/Z puan cinsinden hesaplandı, işlemi düzenleyip kontrol et.",
    "quickmodal.tv_multi_account": "Dosyada {{count}} Tradovate hesabı var; hepsi seçili deftere eklenecek. Hesapları ayırmak için Tradovate'ten hesap başına dışa aktar.",
    "quickmodal.tv_row_invalid_perf": "Satır {{line}}: sembol/miktar/fiyat eksik ya da geçersiz, atlandı.",
    "quickmodal.tv_row_invalid_orders": "Satır {{line}}: yön/kontrat/fiyat eksik ya da geçersiz, atlandı.",
    "quickmodal.csv_required_fields": "{{row}}. satırda zorunlu alanlar eksik",
    "quickmodal.csv_invalid_date": "{{row}}. satırda geçersiz tarih formatı",

    "quickmodal.bulk_title": "Toplu İşlem Ekle",
    "quickmodal.bulk_desc": "Her satıra bir işlem gelecek şekilde aşağıdaki formatta gir:",
    "quickmodal.bulk_format": "sembol,yön,lot,giriş,çıkış,tarih,not",
    "quickmodal.bulk_example": "EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,İlk işlem",
    "quickmodal.bulk_placeholder": "EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,İlk işlem\nXAUUSD,SHORT,0.05,2450.00,2440.00,2026-01-15,Altın işlemi",
    "quickmodal.bulk_processing": "İşleniyor...",
    "quickmodal.bulk_progress": "{{current}} / {{total}} işlem eklendi ({{failed}} başarısız)",
    "quickmodal.bulk_complete": "{{success}} işlem başarıyla eklendi!",
    "quickmodal.bulk_error": "{{success}} eklendi, {{failed}} hata!",
    "quickmodal.bulk_required": "Lütfen en az bir işlem gir!",
    "quickmodal.bulk_invalid_format": "{{line}}. satırda geçersiz format: {{error}}",
    "quickmodal.bulk_today_tag": "bugün",
    "quickmodal.bulk_today_hint": "{{count}} satırda tarih yok, bugünün tarihiyle ({{date}}) eklenecek: {{rows}}",

    "quickmodal.error_symbol_required": "Lütfen bir sembol gir!",
    "quickmodal.error_pnl_required": "Lütfen geçerli bir K/Z gir!",
    "quickmodal.error_pnl_invalid": "K/Z bir sayı olmalıdır!",
    "quickmodal.error_entry_required": "Giriş fiyatı zorunludur!",
    "quickmodal.error_entry_invalid": "Lütfen geçerli bir giriş fiyatı gir!",
    "quickmodal.error_exit_invalid": "Lütfen geçerli bir çıkış fiyatı gir! Yalnızca kapanmış işlemler eklenebilir.",
    "quickmodal.error_lot_required": "Lot zorunludur!",
    "quickmodal.error_lot_invalid": "Lütfen geçerli bir lot büyüklüğü gir!",
    "quickmodal.error_instrument_required": "Lütfen bir enstrüman seç!",
    "quickmodal.error_multiplier_required": "Manuel çarpan zorunludur!",
    "quickmodal.error_auth_required": "Lütfen önce giriş yap!",
    "quickmodal.error_connection": "Sistem bağlantısı yok!",
    "quickmodal.error_save": "Kaydetme hatası: {{message}}",
    "quickmodal.error_general": "Bir hata oluştu. Lütfen tekrar deneyin.",

    "quickmodal.success_saved": "İşlem başarıyla eklendi!",

    "quickmodal.cancel": "İptal",
    "quickmodal.save": "Kaydet",
    "quickmodal.import": "İçe Aktar",
    "quickmodal.paste_add": "İşlemleri Ekle",

    // Commission Modal
    "quickmodal.comm_modal_title": "Komisyon & Swap Şablonları",
    "quickmodal.comm_presets_title": "HAZIR ŞABLONLAR",
    "quickmodal.comm_template_name": "ŞABLON ADI",
    "quickmodal.comm_template_name_ph": "örn: cTrader Raw",
    "quickmodal.comm_rate_per_lot": "LOT BAŞI ORAN",
    "quickmodal.comm_auto_toggle": "Sonraki işlemlerde lota göre otomatik hesapla",
    "quickmodal.comm_delete": "Şablonu Sil",
    "quickmodal.comm_save_apply": "Kaydet ve Uygula",
    "quickmodal.comm_new_template": "+ Yeni Şablon",
    "quickmodal.comm_zero_label": "Sıfır Komisyon",
    "quickmodal.comm_updated_msg": "Komisyon şablonu güncellendi: ",
    "quickmodal.comm_deleted_msg": "Şablon silindi.",
    "quickmodal.dismiss": "Vazgeç"
  },

  de: {
    "quickmodal.sym_mine": "Meine Symbole",
    "quickmodal.sym_mine_hint": "Symbol eingeben (z. B. USOIL, EURUSD.m) und hinzufügen, damit es hier bleibt.",
    "quickmodal.sym_add": "\"{{symbol}}\" zu meinen Symbolen hinzufügen",
    "quickmodal.sym_remove": "Entfernen",
    "quickmodal.sym_recent": "Zuletzt verwendet",
    "quickmodal.csv_drop_title": "Datei hierher ziehen und ablegen",
    "quickmodal.bulk_use_example": "Beispiel einfügen",
    "quickmodal.bulk_format_label": "Format",
    "quickmodal.bulk_example_label": "Beispiel",
    "quickmodal.bulk_lines": "{{count}} Zeilen",
    "quickmodal.title": "Trade hinzufügen",
    "quickmodal.tab_quick": "Schnell Hinzufügen",
    "quickmodal.tab_price": "Preisbasiert",
    "quickmodal.tab_csv": "CSV Import",
    "quickmodal.tab_bulk": "Massen Einfügen",
    "quickmodal.map_title": "Wir erkennen das Format dieser Datei nicht",
    "quickmodal.map_desc": "Wähle, welche Spalte was enthält, oder lass die KI zuordnen. Die Zuordnung wird in diesem Browser gespeichert, damit das Format beim nächsten Mal erkannt wird.",
    "quickmodal.map_ai": "Mit KI zuordnen",
    "quickmodal.map_ai_busy": "Wird zugeordnet…",
    "quickmodal.map_apply": "Zuordnung anwenden",
    "quickmodal.map_fill_based": "Jede Zeile ist ein einzelner Kauf oder Verkauf (Ausführung); zu Trades zusammenführen",
    "quickmodal.map_missing": "Pflichtfelder fehlen: {{fields}}",
    "quickmodal.map_no_rows": "Mit dieser Zuordnung konnten keine Trades gelesen werden. Prüfe die Spalten.",
    "quickmodal.map_saved": "{{count}} Trades gelesen. Zuordnung gespeichert; dieses Format wird beim nächsten Mal erkannt.",
    "quickmodal.map_pnl": "G/V",
    "quickmodal.map_ticket": "Trade-ID",
    "quickmodal.map_comment": "Kommentar",
    "quickmodal.map_column": "Spalte {{n}}",
    "quickmodal.map_ai_privacy": "Die KI sieht nur die Überschriften und die ersten 5 Zeilen.",
    "quickmodal.tab_ai": "Mit KI",
    "quickmodal.tab_reorder_hint": "Zum Sortieren ziehen oder den Sortier-Button rechts nutzen.",
    "quickmodal.tab_order_title": "Tab-Reihenfolge",
    "quickmodal.tab_order_note": "Der erste Tab öffnet sich standardmäßig.",
    "quickmodal.tab_order_reset": "Zurücksetzen",
    "quickmodal.tab_order_default": "Öffnet zuerst",
    "quickmodal.tab_order_up": "{{name}} nach oben",
    "quickmodal.tab_order_down": "{{name}} nach unten",
    "quickmodal.ai_drop_hint": "Bild ablegen",
    "quickmodal.ai_drop_title": "Screenshot einfügen oder ablegen",
    "quickmodal.ai_drop_desc": "MT4/MT5, cTrader, TradingView, deine Broker-App oder ein Prop-Firm-Dashboard. Einfügen geht auch mit Strg+V.",
    "quickmodal.ai_choose_image": "Bild wählen",
    "quickmodal.ai_remove_image": "Bild entfernen",
    "quickmodal.ai_pasted_image": "Eingefügtes Bild",
    "quickmodal.ai_text_label": "oder beschreibe ihn",
    "quickmodal.ai_text_placeholder": "z.B. Gold 0,5 Lot Long, Einstieg 2350, Ausstieg 2365, Stop 2340",
    "quickmodal.ai_privacy": "Wawe speichert das Bild nicht; zum Lesen geht es an einen KI-Anbieter, schneide also Namen und Kontonummer weg. Vor dem Speichern prüfst du alles.",
    "quickmodal.ai_usage": "KI heute: {{used}}/{{limit}}",
    "quickmodal.ai_read": "Mit KI lesen",
    "quickmodal.ai_reading": "Wird gelesen…",
    "quickmodal.ai_need_input": "Füge einen Screenshot hinzu oder beschreibe den Trade.",
    "quickmodal.ai_missing": "Auf dem Bild nicht zu sehen: {{fields}}. Trage es vor dem Speichern ein.",
    "quickmodal.ai_uncertain": "Nicht sicher, bitte prüfen: {{fields}}.",
    "quickmodal.ai_size_converted": "Die Größe war in Einheiten oder Geld angegeben und wurde umgerechnet; prüfe die Lots.",
    "quickmodal.ai_max_images": "Höchstens {{count}} Bilder auf einmal.",
    "quickmodal.fix_title": "Fehlende Felder ergänzen",
    "quickmodal.fix_desc": "Bei diesen Trades ist nicht alles zu sehen. Ergänze die Lücken, dann kommen sie in die Liste; leere Trades werden nicht importiert.",
    "quickmodal.fix_waiting": "{{count}} Trade(s) warten auf ein fehlendes Feld.",
    "quickmodal.ai_none": "Kein Trade gefunden.",
    "quickmodal.text_filled": "Das Formular wurde aus deinem Text ausgefüllt (ohne KI). Prüfe die Werte und speichere dann.",
    "quickmodal.text_found_many": "{{count}} Trades aus deinem Text gelesen",
    "quickmodal.pasted_table": "Eingefügte Tabelle",
    "quickmodal.ai_filled": "Die KI hat das Formular ausgefüllt. Prüfe die Werte und speichere.",
    "quickmodal.ai_found_many": "KI hat {{count}} Trades gelesen",
    "quickmodal.ai_no_exit": "Kein Ausstiegskurs gefunden; trage ihn vor dem Speichern ein.",
    "quickmodal.ai_no_lot_single": "Keine Positionsgröße gefunden; prüfe das Lot.",
    "quickmodal.ai_check_multiplier": "Unbekanntes Instrument: „Andere“ ist gewählt, trage den Multiplikator ein.",
    "quickmodal.ai_pnl_mismatch": "#{{n}} {{symbol}}: der gelesene G/V ({{pnl}}) passt nicht zu den Kursen ({{calc}}). Bitte prüfen.",
    "quickmodal.ai_no_lot": "#{{n}} {{symbol}}: Größe nicht gefunden, übersprungen.",
    "quickmodal.ai_open_waiting": "{{count}} offene Position(en): Trage oben den Ausstiegskurs ein, sobald sie geschlossen ist, dann kommt sie in die Liste.",
    "quickmodal.fix_open": "offene Position",
    "quickmodal.fix_all_symbol": "Symbol für alle {{count}} Trades ohne Symbol",
    "quickmodal.ai_price_calc": "{{fields}} war nicht zu sehen: aus dem angezeigten G/V berechnet, bitte prüfen.",
    "quickmodal.fix_calc": "aus G/V berechnet",
    "quickmodal.fix_no_price": "Kurse sind nicht zu sehen: {{count}} Trade(s) nur mit G/V speichern",
    "quickmodal.ai_binary": "Binäre Option, Lot = Einsatz",
    "quickmodal.ai_guide_title": "Welchen Bildschirm soll ich aufnehmen?",
    "quickmodal.ai_guide_lead": "Am besten liest sich die Liste der geschlossenen Trades: Symbol, Richtung, Größe, Einstieg, Ausstieg und G/V sollten zu sehen sein.",
    "quickmodal.ai_guide_search": "Plattform suchen: MT5, Binance, Tradovate…",
    "quickmodal.ai_guide_none": "Diese Plattform steht noch nicht in der Liste. Probiere die Ansicht der geschlossenen Trades (History, Closed positions).",
    "quickmodal.guide_tip_closed": "Jede Zeile ist ein ganzer Trade; alle werden gelesen.",
    "quickmodal.guide_tip_wide": "Alle Spalten müssen zu sehen sein; Fenster breiter ziehen oder zwei Bilder machen.",
    "quickmodal.guide_tip_fills": "Käufe und Verkäufe stehen in eigenen Zeilen; beide Zeilen eines Trades müssen im Bild sein.",
    "quickmodal.guide_tip_detail": "Die Liste zeigt keine Kurse; öffne den Trade und nimm die Details auf.",
    "quickmodal.guide_tip_noexit": "Kein Ausstiegskurs auf diesem Bildschirm; er wird aus dem G/V berechnet, bitte prüfen.",
    "quickmodal.guide_tip_noentry": "Kein Einstiegskurs auf diesem Bildschirm; er wird aus dem G/V berechnet oder abgefragt.",
    "quickmodal.guide_tip_open": "Offene Positionen; nach dem Schließen trägst du den Ausstiegskurs selbst ein.",
    "quickmodal.guide_tip_symbol": "Das Symbol steht nicht im Bild; es wird einmal abgefragt.",
    "quickmodal.guide_tip_side": "Die Richtung steht nicht da; sie ergibt sich aus Kursen und G/V, bitte prüfen.",
    "quickmodal.guide_tip_csv": "Der Dateiexport enthält mehr; du kannst auch den CSV-Tab probieren.",
    "quickmodal.guide_tip_totals": "Kosten und Erlös sind Gesamtbeträge; Einstieg und Ausstieg werden über die Stückzahl berechnet, bitte prüfen.",
    "quickmodal.guide_untested": "Diesen Bildschirm haben wir noch nicht getestet, bitte prüfe das Ergebnis.",
    "quickmodal.guide_tip_binary": "Öffne den Trade, damit Eröffnungs- und Schlusskurs zu sehen sind.",
    "quickmodal.ai_no_date": "{{count}} Trade(s) ohne Datum; das heutige Datum wird verwendet.",
    "quickmodal.ai_limit": "Dein KI-Limit für heute ist aufgebraucht (gemeinsam mit dem KI-Coach). Es wird morgen zurückgesetzt; mit Pro hast du mehr pro Tag.",
    "quickmodal.ai_busy": "Die KI ist gerade ausgelastet. Versuche es in einer Minute erneut.",
    "quickmodal.ai_error": "Die KI konnte es nicht lesen. Versuche es erneut.",
    "quickmodal.ai_bad_image": "Dieses Bild kann nicht verwendet werden. Nutze einen PNG-, JPG- oder WEBP-Screenshot.",
    "quickmodal.ai_login": "Melde dich an, um die KI zu nutzen.",

    "quickmodal.mode_quick": "Schnelleingabe",
    "quickmodal.mode_price": "Preisberechnung",
    "quickmodal.symbol": "Symbol *",
    "quickmodal.symbol_hint": "Symbol manuell eingeben",
    "quickmodal.side": "Richtung *",
    "quickmodal.buy": "Kaufen",
    "quickmodal.sell": "Verkaufen",
    "quickmodal.pnl": "P&L *",
    "quickmodal.risk_reward": "Risk / Reward",
    "quickmodal.strategy": "Strategie",
    "quickmodal.no_strategy": "— Keine Strategie —",
    "quickmodal.create_strategy": "Neu",
    "quickmodal.saving": "Speichern...",
    "quickmodal.strategy_placeholder": "Strategie wählen",

    "quickmodal.instrument": "Instrument *",
    "quickmodal.instrument_forex": "Forex",
    "quickmodal.instrument_gold": "Gold",
    "quickmodal.instrument_index": "Index",
    "quickmodal.instrument_crypto": "Krypto",
    "quickmodal.instrument_other": "Andere",
    "quickmodal.custom_multiplier": "Manueller Multiplikator *",
    "quickmodal.entry_price": "Einstiegspreis *",
    "quickmodal.exit_price": "Ausstiegspreis",
    "quickmodal.stop_loss": "Stop Loss",
    "quickmodal.take_profit": "Take Profit",
    "quickmodal.lot": "Lot *",
    "quickmodal.commission": "Kommission",
    "quickmodal.swap": "Swap",
    "quickmodal.gross": "Brutto",
    "quickmodal.net": "Netto",
    "quickmodal.comm_auto_hint": "Auto",
    "quickmodal.estimated_pnl": "Gesch. P&L",
    "quickmodal.rr_calculated": "R/R",
    "quickmodal.calculate_from_price": "Vom Preis berechnen",
    "quickmodal.enter_manually": "Manuell eingeben",

    "quickmodal.notes": "Notizen",
    "quickmodal.notes_placeholder": "Notizen...",
    "quickmodal.date": "Datum",
    "quickmodal.date_placeholder": "Datum wählen",
    "quickmodal.date_prev_month": "Vorheriger Monat",
    "quickmodal.date_next_month": "Nächster Monat",
    "quickmodal.date_today": "Heute",
    "quickmodal.date_clear": "Löschen",
    "quickmodal.loading_saving": "Trade wird gespeichert...",

    "quickmodal.select_strategy": "Strategie wählen",
    "quickmodal.refresh": "Aktualisieren",
    "quickmodal.clear": "Löschen",
    "quickmodal.loading_strategies": "Lade Strategien...",
    "quickmodal.no_strategies": "Noch keine Strategien hinzugefügt.",
    "quickmodal.create_strategy_link": "Strategie erstellen →",
    "quickmodal.strategy_selected": "Strategie ausgewählt",
    "quickmodal.strategy_cleared": "Strategie gelöscht",

    "quickmodal.csv_import_title": "CSV Import",
    "quickmodal.csv_import_desc": "Lade deinen Export aus MT4/MT5, cTrader, Tradovate, Binance, Bybit oder Excel hoch",
    "quickmodal.csv_choose_file": "Datei wählen",
    "quickmodal.csv_file_selected": "Datei ausgewählt: {{filename}}",
    "quickmodal.csv_no_file": "Keine Datei ausgewählt",
    "quickmodal.csv_processing": "Verarbeite...",
    "quickmodal.csv_importing": "Importiere...",
    "quickmodal.csv_import_success": "{{count}} Trades erfolgreich importiert!",
    "quickmodal.csv_all_duplicates": "Alle {{count}} Trades sind bereits importiert! Keine Duplikate hinzugefügt.",
    "quickmodal.csv_duplicates_skipped": "{{count}} neue Trades importiert ({{skipped}} Duplikate übersprungen).",
    "quickmodal.csv_import_error": "{{success}} importiert, {{failed}} Fehler!",
    "quickmodal.csv_no_data": "Keine Daten in CSV-Datei gefunden!",
    "quickmodal.csv_unsupported_type": "Nicht unterstützter Dateityp. Lade eine CSV-, Excel- oder HTML-Datei hoch.",
    "quickmodal.csv_one_trade_file": "Wähle jeweils eine Handelsdatei aus. Nur eine Tradovate-Cash-History-Datei kann dazukommen.",
    "quickmodal.csv_cash_attached": "Cash History hinzugefügt: Die Kommissionen stehen jetzt in der Vorschau.",
    "quickmodal.csv_commission_updated": "Bei {{count}} Trades, die schon im Journal sind, wurden die Kommissionen ergänzt.",
    "quickmodal.tv_no_commission": "Die Performance- und Orders-Dateien von Tradovate enthalten keine Kommissionen, der G/V ist also vor Gebühren. Um sie hinzuzufügen, lade in Tradovate den Cash-History-Bericht für denselben Zeitraum herunter und wähle ihn zusammen mit dieser Datei aus, oder lege ihn hier ab.",
    "quickmodal.tv_cash_only": "Das ist eine Tradovate-Cash-History-Datei. Sie enthält Kommissionen, keine Trades. Wähle sie zusammen mit deiner Performance- oder Orders-Datei aus, oder lade zuerst diese Datei und lege danach die Cash History ab.",
    "quickmodal.tv_fees_applied": "Kommissionen und Gebühren aus der Cash History übernommen: ${{amount}} auf {{count}} Trades. Der G/V ist nach Gebühren.",
    "quickmodal.tv_fees_unmatched": "${{amount}} an Gebühren passten zu keinem Trade in dieser Datei (offene Position oder Trade, der nicht in der Datei ist) und wurden nicht übernommen.",
    "quickmodal.tv_fees_none": "Die Cash-History-Datei passt nicht zu diesen Trades (anderes Konto oder anderer Zeitraum), daher wurden keine Kommissionen übernommen.",
    "quickmodal.tv_fees_account": "Die Cash-History-Datei enthält {{count}} Konten. Die Gebühren stammen von {{account}}, dem Konto, das zu diesen Trades passt.",
    "quickmodal.tv_open_positions": "{{count}} Positionen sind am Dateiende noch offen (keine Schließungsorder) und wurden nicht importiert.",
    "quickmodal.tv_unknown_multiplier": "Der Punktwert von {{roots}} ist unbekannt, daher wurde der G/V in Punkten berechnet. Bearbeite und prüfe den Trade.",
    "quickmodal.tv_multi_account": "Die Datei enthält {{count}} Tradovate-Konten, und alle landen im ausgewählten Journal. Um sie zu trennen, exportiere jedes Konto einzeln.",
    "quickmodal.tv_row_invalid_perf": "Zeile {{line}}: Symbol, Menge oder Preis fehlt oder ist ungültig; übersprungen.",
    "quickmodal.tv_row_invalid_orders": "Zeile {{line}}: Richtung, Kontrakt oder Preis fehlt oder ist ungültig; übersprungen.",
    "quickmodal.csv_required_fields": "Fehlende Pflichtfelder in Zeile {{row}}",
    "quickmodal.csv_invalid_date": "Ungültiges Datumsformat in Zeile {{row}}",
    "quickmodal.csv_drop_hint": "Datei ablegen",
    "quickmodal.records": "Trades",
    "quickmodal.more_records": "...und {{count}} weitere Trades",
    "quickmodal.more_errors": "...und {{count}} weitere Fehler",

    "quickmodal.bulk_title": "Trades massenhaft hinzufügen",
    "quickmodal.bulk_desc": "Gib einen Trade pro Zeile im folgenden Format ein:",
    "quickmodal.bulk_format": "symbol,richtung,lot,einstieg,ausstieg,datum,notizen",
    "quickmodal.bulk_example": "EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,Erster Trade",
    "quickmodal.bulk_placeholder": "EURUSD,LONG,0.10,1.08500,1.09000,2026-01-15,Erster Trade\nXAUUSD,SHORT,0.05,2450.00,2440.00,2026-01-15,Gold Trade",
    "quickmodal.bulk_processing": "Verarbeite...",
    "quickmodal.bulk_progress": "{{current}} / {{total}} Trades hinzugefügt ({{failed}} fehlgeschlagen)",
    "quickmodal.bulk_complete": "{{success}} Trades erfolgreich hinzugefügt!",
    "quickmodal.bulk_error": "{{success}} hinzugefügt, {{failed}} Fehler!",
    "quickmodal.bulk_required": "Bitte gib mindestens einen Trade ein!",
    "quickmodal.bulk_invalid_format": "Ungültiges Format in Zeile {{line}}: {{error}}",
    "quickmodal.bulk_today_tag": "heute",
    "quickmodal.bulk_today_hint": "{{count}} Zeile(n) ohne Datum, es wird das heutige Datum ({{date}}) verwendet: {{rows}}",

    "quickmodal.error_symbol_required": "Bitte gib ein Symbol ein!",
    "quickmodal.error_pnl_required": "Bitte gib ein gültiges P&L ein!",
    "quickmodal.error_pnl_invalid": "P&L muss eine Zahl sein!",
    "quickmodal.error_entry_required": "Einstiegspreis ist erforderlich!",
    "quickmodal.error_entry_invalid": "Bitte gib einen gültigen Einstiegspreis ein!",
    "quickmodal.error_exit_invalid": "Bitte gib einen gültigen Ausstiegspreis ein! Es können nur geschlossene Trades hinzugefügt werden.",
    "quickmodal.error_lot_required": "Lot ist erforderlich!",
    "quickmodal.error_lot_invalid": "Bitte gib eine gültige Lot-Größe ein!",
    "quickmodal.error_instrument_required": "Bitte wähle ein Instrument!",
    "quickmodal.error_multiplier_required": "Manueller Multiplikator ist erforderlich!",
    "quickmodal.error_auth_required": "Bitte melde dich zuerst an!",
    "quickmodal.error_connection": "Keine Systemverbindung!",
    "quickmodal.error_save": "Speicherfehler: {{message}}",
    "quickmodal.error_general": "Ein Fehler ist aufgetreten. Bitte versuche es erneut.",

    "quickmodal.success_saved": "Trade erfolgreich hinzugefügt!",

    "quickmodal.cancel": "Abbrechen",
    "quickmodal.save": "Speichern",
    "quickmodal.import": "Importieren",
    "quickmodal.paste_add": "Trades hinzufügen",

    // Commission Modal
    "quickmodal.comm_modal_title": "Kommission & Swap Vorlagen",
    "quickmodal.comm_presets_title": "VORLAGEN",
    "quickmodal.comm_template_name": "VORLAGENNAME",
    "quickmodal.comm_template_name_ph": "z.B. cTrader Raw",
    "quickmodal.comm_rate_per_lot": "KOMMISSION PRO LOT",
    "quickmodal.comm_auto_toggle": "Bei zukünftigen Trades automatisch nach Lots berechnen",
    "quickmodal.comm_delete": "Vorlage löschen",
    "quickmodal.comm_save_apply": "Speichern & Anwenden",
    "quickmodal.comm_new_template": "+ Neue Vorlage",
    "quickmodal.comm_zero_label": "Null-Kommission",
    "quickmodal.comm_updated_msg": "Kommissionsvorlage aktualisiert: ",
    "quickmodal.comm_deleted_msg": "Vorlage gelöscht.",
    "quickmodal.dismiss": "Abbrechen"
  }
};

// ============================================================
// QUICK I18N SINIFI
// ============================================================

class QuickI18n {
  constructor(defaultLang = 'en') {
    this.defaultLang = defaultLang;
    this.currentLang = defaultLang;
    this.listeners = [];

    const savedLang = localStorage.getItem('ww_language');
    if (savedLang && quickTranslations[savedLang]) {
      this.currentLang = savedLang;
    } else {
      this.currentLang = defaultLang;
    }

    // Ana i18n dil değişikliklerini dinle
    var self = this;
    function attachListener() {
      if (typeof i18n !== 'undefined' && typeof i18n.onChange === 'function') {
        i18n.onChange(function(lang) {
          if (quickTranslations[lang]) {
            self.setLanguage(lang);
          }
        });
        wwLog.log('✅ [QuickI18n] Ana i18n dinleyicisi bağlandı');
        return true;
      }
      return false;
    }

    if (!attachListener()) {
      setTimeout(attachListener, 100);
    }

    wwLog.log('✅ Quick Modal I18n initialized! Dil:', this.currentLang);
  }

  t(key, params = {}) {
    let text = quickTranslations[this.currentLang]?.[key] ||
               quickTranslations[this.defaultLang]?.[key] ||
               key;

    Object.keys(params).forEach(param => {
      text = text.replace(new RegExp(`{{${param}}}`, 'g'), params[param]);
    });

    return text;
  }

  setLanguage(lang) {
    if (!quickTranslations[lang]) {
      wwLog.warn(`[QuickI18n] Dil bulunamadı: ${lang}`);
      return false;
    }

    const changed = this.currentLang !== lang;
    this.currentLang = lang;

    // Her durumda apply et (idempotent)
    this.apply();

    if (changed) {
      this.listeners.forEach(cb => {
        try { cb(lang); } catch(e) {}
      });
    }

    return true;
  }

  onChange(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
    }
  }

  getCurrentLanguage() {
    return this.currentLang;
  }

  // data-quick-i18n attribute'larını günceller
  apply() {
    try {
      document.querySelectorAll('[data-quick-i18n]').forEach(el => {
        const key = el.getAttribute('data-quick-i18n');
        if (!key) return;
        const text = this.t(key);

        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
          if (el.hasAttribute('data-quick-i18n-placeholder')) {
            el.placeholder = text;
          }
          return;
        }

        if (el.textContent !== text) {
          el.textContent = text;
        }
      });

      document.querySelectorAll('[data-quick-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-quick-i18n-placeholder');
        if (!key) return;
        const text = this.t(key);
        if (el.placeholder !== text) {
          el.placeholder = text;
        }
      });

      document.querySelectorAll('[data-quick-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-quick-i18n-title');
        if (!key) return;
        const text = this.t(key);
        if (el.title !== text) {
          el.title = text;
        }
      });

      document.querySelectorAll('[data-quick-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-quick-i18n-html');
        if (!key) return;
        const text = this.t(key);
        if (el.innerHTML !== text) {
          el.innerHTML = text;
        }
      });
    } catch(e) {
      wwLog.warn('[QuickI18n] apply hatası:', e);
    }
  }
}

// ============================================================
// GLOBAL INSTANCE
// ============================================================

const quickI18n = new QuickI18n('en');
window.quickI18n = quickI18n;

wwLog.log('✅ Quick Modal I18n loaded! Dil:', quickI18n.getCurrentLanguage());