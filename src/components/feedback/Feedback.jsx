// Bildirimler (Sonner) + temaya uyan onay penceresi (Radix AlertDialog, shadcn deseni) — React adası.
// Layout.astro'da <Feedback client:intent="feedback" />, #app-scroll-container DIŞINDA (SPA geçişlerinde kalıcı).
// Sayfa açılışında yüklenmez: ilk window.showToast(...) ya da window.wwConfirm(...) çağrısı Layout.astro'daki köprü
// (window.wwFeedbackRequest) üzerinden adayı yükletir. Ada hazır olunca window.wwFeedback kurulur ve 'ww:feedback-ready'
// olayı gönderilir; köprü bekleyen istekleri buraya aktarır. Yüklenemezse köprü eski toast'a / tarayıcı confirm()'üne döner.
//
//   window.wwFeedback.toast(text, type, opts)  type: success | error | warning | info
//     opts (isteğe bağlı): { description, duration, id, action: { label, onClick } }
//   window.wwFeedback.confirm({ title, message, confirmText, cancelText, danger }) → Promise<boolean>
//   window.wwFeedback.sonner → Sonner'ın toast nesnesi (loading / promise / dismiss gibi ileri kullanım)
import { useCallback, useEffect, useRef, useState } from 'react';
import { Toaster, toast } from 'sonner';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import css from './feedback.css?raw';

const FALLBACK = {
  tr: { 'feedback.confirm_title': 'Emin misin?', 'feedback.confirm': 'Onayla', 'feedback.close': 'Kapat', 'feedback.notifications': 'Bildirimler', 'common.cancel': 'İptal' },
  en: { 'feedback.confirm_title': 'Are you sure?', 'feedback.confirm': 'Confirm', 'feedback.close': 'Close', 'feedback.notifications': 'Notifications', 'common.cancel': 'Cancel' },
  de: { 'feedback.confirm_title': 'Bist du sicher?', 'feedback.confirm': 'Bestätigen', 'feedback.close': 'Schließen', 'feedback.notifications': 'Benachrichtigungen', 'common.cancel': 'Abbrechen' },
};

function t(key) {
  try {
    const v = window.i18n?.t?.(key);
    if (v && v !== key) return v;
  } catch {}
  let l = 'tr';
  try {
    l = String(window.i18n?.getCurrentLanguage?.() || document.documentElement.lang || 'tr').slice(0, 2);
  } catch {}
  return (FALLBACK[l] || FALLBACK.en)[key] || FALLBACK.en[key] || key;
}

const isLight = () =>
  document.body.classList.contains('light-theme') || document.documentElement.classList.contains('light-theme');

// Süreler eski toast'a yakın (3,5 sn); hata ve uyarılar biraz daha uzun kalır (okunacak metin daha uzun olur)
const DURATION = { success: 3500, info: 3500, warning: 5000, error: 5000 };

function injectStyles() {
  if (document.getElementById('ww-feedback-style')) return;
  const s = document.createElement('style');
  s.id = 'ww-feedback-style';
  // data-runtime: SPA router <head> karşılaştırmasında sunucudan gelmiş sayılmasın. Sonner kendi stilini import anında
  // <head>'e ekler; bu stil ondan SONRA eklendiği için aynı seçicilerde bizimki geçerli olur.
  s.setAttribute('data-runtime', '');
  s.textContent = css;
  document.head.appendChild(s);
}

export default function Feedback() {
  const [theme, setTheme] = useState('dark');
  const [dialog, setDialog] = useState(null);
  const dialogRef = useRef(null);
  dialogRef.current = dialog;

  const closeDialog = useCallback((answer) => {
    const d = dialogRef.current;
    if (!d) return;
    dialogRef.current = null;
    setDialog(null);
    d.resolve(answer);
  }, []);

  useEffect(() => {
    injectStyles();
    setTheme(isLight() ? 'light' : 'dark');
    const mo = new MutationObserver(() => setTheme(isLight() ? 'light' : 'dark'));
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    window.wwFeedback = {
      sonner: toast,
      toast(text, type, opts) {
        const kind = DURATION[type] ? type : 'success';
        const o = opts || {};
        const duration = o.duration || DURATION[kind];
        const id = toast[kind](String(text), {
          description: o.description,
          duration,
          id: o.id,
          action: o.action,
        });
        // Sonner fare üstündeyken ya da sekme arka plandayken süreyi durdurur; bildirim yine de süresi dolunca kapansın
        setTimeout(() => toast.dismiss(id), duration);
        return id;
      },
      confirm(opts) {
        const o = typeof opts === 'string' ? { message: opts } : opts || {};
        return new Promise((resolve) => {
          // Açık bir soru varken yenisi gelirse eskisi "hayır" sayılır
          if (dialogRef.current) dialogRef.current.resolve(false);
          const d = { ...o, resolve };
          dialogRef.current = d;
          setDialog(d);
        });
      },
    };
    // Toaster bu bileşenin çocuğu: onun effect'i (abonelik) bundan önce çalıştı, bekleyen toast'lar kaybolmaz
    window.dispatchEvent(new Event('ww:feedback-ready'));
    return () => mo.disconnect();
  }, []);

  return (
    <>
      <Toaster
        theme={theme}
        position="bottom-right"
        closeButton
        visibleToasts={4}
        gap={10}
        offset={24}
        mobileOffset={12}
        containerAriaLabel={t('feedback.notifications')}
        className="ww-sonner"
        toastOptions={{ className: 'ww-sonner-toast', closeButtonAriaLabel: t('feedback.close') }}
      />
      <AlertDialog.Root open={!!dialog} onOpenChange={(open) => !open && closeDialog(false)}>
        {dialog && (
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="ww-confirm-overlay" />
            <AlertDialog.Content className="ww-confirm">
              <AlertDialog.Title className="ww-confirm-title">{dialog.title || t('feedback.confirm_title')}</AlertDialog.Title>
              <AlertDialog.Description className="ww-confirm-desc">{dialog.message || ''}</AlertDialog.Description>
              <div className="ww-confirm-actions">
                <AlertDialog.Cancel className="ww-confirm-btn" onClick={() => closeDialog(false)}>
                  {dialog.cancelText || t('common.cancel')}
                </AlertDialog.Cancel>
                <AlertDialog.Action
                  className={'ww-confirm-btn ww-confirm-btn--primary' + (dialog.danger ? ' is-danger' : '')}
                  onClick={() => closeDialog(true)}
                >
                  {dialog.confirmText || t('feedback.confirm')}
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        )}
      </AlertDialog.Root>
    </>
  );
}
