import { useEffect, useState } from 'react';
import { ArrowUp, Check, ShoppingBag } from 'lucide-react';
import { Price } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/CartProvider';
import { useScrolledPast } from '../lib/hooks';

/** Floating order bar, add-to-order confirmation and back-to-top. */
export default function FloatingUI() {
  const { t, price } = useI18n();
  const { count, subtotal, open, toast, dismissToast, isOpen } = useCart();
  const past = useScrolledPast(900);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!toast) return;
    setBump((b) => b + 1);
    const id = setTimeout(dismissToast, 3200);
    return () => clearTimeout(id);
  }, [toast, dismissToast]);

  const showBar = count > 0 && !isOpen;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-end sm:px-8 sm:pb-8">
      {/* Back to top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={t('footer.top')}
        tabIndex={past ? 0 : -1}
        className={`pointer-events-auto absolute end-4 flex size-11 items-center justify-center border border-navy/10 bg-paper/90 text-navy shadow-[0_10px_30px_-12px_rgb(16_44_61/0.35)] backdrop-blur transition-all duration-500 hover:bg-white sm:end-8 ${
          showBar ? 'bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4.5rem)] sm:bottom-[6.75rem]' : 'bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-8'
        } ${showBar ? 'max-sm:hidden' : ''} ${past ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      >
        <ArrowUp className="size-4" strokeWidth={2} />
      </button>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto flex items-center gap-3 bg-ink py-3 ps-4 pe-3 text-[13px] text-white shadow-[0_20px_50px_-20px_rgb(16_44_61/0.6)] transition-all duration-500 ease-[var(--ease-out-soft)] max-sm:self-stretch sm:w-[340px] ${
          toast ? 'translate-y-0 opacity-100' : 'pointer-events-none absolute translate-y-4 opacity-0'
        }`}
      >
        {toast && (
          <>
            <span className="flex size-6 items-center justify-center rounded-full bg-orange"><Check className="size-3.5" strokeWidth={3} /></span>
            <span className="min-w-0 flex-1 truncate">
              <span className="font-semibold">{toast.qty > 1 ? `${toast.qty} × ` : ''}{toast.name}</span>
              <span className="text-white/60"> · {t('cart.added')}</span>
            </span>
            <button onClick={() => { toast.undo(); dismissToast(); }} className="px-2 py-1 text-[12.5px] font-semibold text-orange hover:text-white">
              {t('cart.undo')}
            </button>
          </>
        )}
      </div>

      {/* Order bar */}
      <button
        onClick={open}
        tabIndex={showBar ? 0 : -1}
        aria-hidden={!showBar}
        className={`pointer-events-auto flex h-14 w-full items-center gap-4 bg-navy ps-5 pe-5 text-white shadow-[0_24px_60px_-20px_rgb(16_44_61/0.7)] transition-all duration-500 ease-[var(--ease-out-soft)] hover:bg-ink sm:w-[340px] ${
          showBar ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-24 opacity-0'
        }`}
      >
        <span key={bump} className="relative flex animate-[pop_0.45s_var(--ease-out-soft)]">
          <ShoppingBag className="size-5" strokeWidth={1.75} />
          <span className="absolute -end-2 -top-2 flex size-[18px] items-center justify-center rounded-full bg-orange text-[10.5px] font-bold tabular-nums">{count}</span>
        </span>
        <span className="ms-1 text-[14px] font-semibold">{t('cart.view')}</span>
        <Price className="ms-auto text-[14px] font-semibold">{price(subtotal)}</Price>
      </button>
    </div>
  );
}
