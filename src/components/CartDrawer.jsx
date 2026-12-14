import { useEffect, useState } from 'react';
import { ArrowLeft, Info, Phone, ShoppingBag, Trash2, X } from 'lucide-react';
import { Arc, Logo, Price } from './primitives';
import { QuantityStepper } from './ProductSheet';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/CartProvider';
import { useMenuUI } from '../state/MenuUI';
import { getItem, restaurant } from '../lib/menu';
import { useDialog, useScrollLock, scrollToId } from '../lib/hooks';

function LineDetails({ line, className = '' }) {
  const { price } = useI18n();
  if (!line.choices.length && !line.addOns.length && !line.note) return null;
  return (
    <ul className={`space-y-0.5 text-[12.5px] leading-snug text-muted ${className}`}>
      {Object.entries(line.choices.reduce((m, c) => ((m[c.group] ||= []).push(c), m), {})).map(([group, cs]) => (
        <li key={group}>
          <span className="text-muted/80">{group.replace(' (120g)', '')}:</span>{' '}
          {cs.map((c) => (c.price ? `${c.name} (+${price(c.price)})` : c.name)).join(', ')}
        </li>
      ))}
      {line.addOns.map((a) => (
        <li key={a.id}>+ {a.name} ({price(a.price)})</li>
      ))}
      {line.note && <li className="italic">“{line.note}”</li>}
    </ul>
  );
}

function Line({ line, onEdit }) {
  const { t, price } = useI18n();
  const { setQty, remove } = useCart();
  const item = getItem(line.itemId);
  return (
    <li className="flex gap-4 border-b border-line py-5">
      <div className="size-[72px] shrink-0 overflow-hidden bg-mist">
        {item?.image ? (
          <img src={item.image.src} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="relative h-full w-full overflow-hidden bg-navy">
            <Arc className="absolute -end-2 bottom-1 w-14 text-orange rtl:-scale-x-100" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[14.5px] font-semibold leading-snug text-navy">{line.name}</h3>
          <Price className="text-[14px] font-semibold text-navy">{price(line.unitPrice * line.qty)}</Price>
        </div>
        {line.qty > 1 && <p className="mt-0.5 text-[12px] text-muted">{line.qty} × {price(line.unitPrice)}</p>}
        <LineDetails line={line} className="mt-1.5" />
        <div className="mt-3 flex items-center gap-2">
          <QuantityStepper size="sm" value={line.qty} min={0} onChange={(q) => setQty(line.key, q)} />
          {item && (item.options?.length || item.sectionId) ? (
            <button onClick={() => onEdit(item, line)} className="px-2 py-1.5 text-[12.5px] font-semibold text-navy underline decoration-navy/25 underline-offset-4 hover:decoration-navy">
              {t('cart.edit')}
            </button>
          ) : null}
          <button onClick={() => remove(line.key)} aria-label={`${t('cart.remove')} ${line.name}`} className="ms-auto flex size-8 items-center justify-center text-muted transition-colors hover:text-orange-ink">
            <Trash2 className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </li>
  );
}

/** Large-type summary a guest can hand to a server. */
function StaffView({ onBack }) {
  const { t, price } = useI18n();
  const { lines, subtotal, count } = useCart();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <button onClick={onBack} className="-ms-2 flex items-center gap-2 px-2 py-2 text-[13px] font-semibold text-navy">
          <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={2} />
          {t('cart.back')}
        </button>
        <Logo className="w-20" />
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <p className="eyebrow text-orange-ink">{t('cart.reviewTitle')}</p>
        <ol className="mt-4 divide-y divide-line">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-4 py-4">
              <span className="font-display text-3xl leading-none text-orange tabular-nums">{l.qty}×</span>
              <div className="flex-1">
                <p className="text-[18px] font-semibold leading-snug text-navy">{l.name}</p>
                <LineDetails line={l} className="mt-1 !text-[14px]" />
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex items-baseline justify-between border-t border-navy px-6 py-5">
        <span className="text-[14px] text-muted">{count === 1 ? t('cart.item') : t('cart.items', { n: count })}</span>
        <Price className="font-display text-4xl text-navy">{price(subtotal)}</Price>
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { t, price } = useI18n();
  const { lines, count, subtotal, isOpen, close, clear } = useCart();
  const { openItem } = useMenuUI();
  const [render, setRender] = useState(isOpen);
  const [staff, setStaff] = useState(false);

  useEffect(() => {
    if (isOpen) setRender(true);
    else {
      const id = setTimeout(() => { setRender(false); setStaff(false); }, 320);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  useScrollLock(isOpen);
  const ref = useDialog(isOpen, close);
  if (!render && !isOpen) return null;

  const edit = (item, line) => { close(); setTimeout(() => openItem(item, line), 150); };

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div className={`absolute inset-0 bg-ink/50 backdrop-blur-[2px] transition-opacity duration-300 ${isOpen ? 'animate-fade' : 'opacity-0'}`} onClick={close} />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={t('cart.title')}
        className={`absolute inset-y-0 end-0 flex w-full max-w-[460px] flex-col bg-paper shadow-[-30px_0_80px_-30px_rgb(16_44_61/0.45)] transition-transform duration-300 ${
          isOpen ? 'animate-slide-in rtl:animate-none' : 'translate-x-full rtl:-translate-x-full'
        }`}
      >
        {staff ? (
          <StaffView onBack={() => setStaff(false)} />
        ) : (
          <>
            <div className="flex items-center justify-between px-6 pt-5 pb-4">
              <div>
                <h2 className="font-display text-[2.1rem] leading-none text-navy">{t('cart.title')}</h2>
                <p className="mt-1.5 text-[12.5px] text-muted">{count === 1 ? t('cart.item') : t('cart.items', { n: count })}</p>
              </div>
              <button onClick={close} aria-label={t('item.close')} data-autofocus className="-me-2 flex size-10 items-center justify-center text-navy hover:bg-navy/5">
                <X className="size-5" strokeWidth={1.75} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
                <div className="flex size-16 items-center justify-center border border-navy/15">
                  <ShoppingBag className="size-6 text-navy/60" strokeWidth={1.5} />
                </div>
                <p className="font-display mt-6 text-3xl text-navy">{t('cart.empty')}</p>
                <p className="mt-3 max-w-[32ch] text-[14px] leading-relaxed text-muted">{t('cart.emptyBody')}</p>
                <button onClick={() => { close(); setTimeout(() => scrollToId('menu'), 200); }} className="mt-8 h-12 bg-navy px-6 text-[14px] font-semibold text-white hover:bg-ink">
                  {t('cart.browse')}
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto overscroll-contain border-t border-line px-6">
                  {lines.map((l) => <Line key={l.key} line={l} onEdit={edit} />)}
                  <li className="py-4">
                    <button onClick={clear} className="text-[12.5px] font-semibold text-muted underline decoration-line underline-offset-4 hover:text-navy">
                      {t('cart.clear')}
                    </button>
                  </li>
                </ul>

                <div className="border-t border-line bg-white px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[14px] font-semibold text-navy">{t('cart.subtotal')}</span>
                    <Price className="font-display text-[2rem] leading-none text-navy">{price(subtotal)}</Price>
                  </div>

                  <div className="mt-4 flex gap-3 bg-paper p-3.5 text-[12.5px] leading-relaxed text-muted">
                    <Info className="mt-0.5 size-4 shrink-0 text-orange-ink" strokeWidth={2} />
                    <p><span className="font-semibold text-navy">{t('cart.demoTitle')}.</span> {t('cart.demoBody')}</p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button onClick={() => setStaff(true)} className="h-12 border border-navy text-[14px] font-semibold text-navy transition-colors hover:bg-navy hover:text-white">
                      {t('cart.review')}
                    </button>
                    <a href={restaurant.phoneHref} className="flex h-12 items-center justify-center gap-2 bg-navy text-[14px] font-semibold text-white transition-colors hover:bg-ink">
                      <Phone className="size-4" strokeWidth={2} />
                      {t('cart.call')}
                    </a>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
