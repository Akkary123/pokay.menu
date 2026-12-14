import { Plus } from 'lucide-react';
import { Img, Price } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/CartProvider';
import { useMenuUI } from '../state/MenuUI';
import { needsConfiguration, quickLine } from '../lib/order';

/** Photographed dish — the photo leads, details sit quietly beneath. */
export function ProductCard({ item, section, aspect = 'aspect-[4/5]', sizes, eager = false }) {
  const { t, tm, price } = useI18n();
  const { openItem } = useMenuUI();
  const { add } = useCart();
  const name = tm(item);
  const desc = tm(item, 'description');
  const serving = item.serving || section.serving;

  const onAdd = (e) => {
    e.stopPropagation();
    if (needsConfiguration(item, section)) openItem(item);
    else add(quickLine(item, name));
  };

  return (
    <article className="group relative flex flex-col">
      <button onClick={() => openItem(item)} className="relative block text-start" aria-label={t('item.view', { name })}>
        <Img
          image={item.image}
          alt={name}
          sizes={sizes}
          priority={eager}
          className={`${aspect} w-full`}
          imgClassName="group-hover:scale-[1.045]"
        />
        {(item.popular || item.isNew) ? (
          <span className="eyebrow absolute start-3 top-3 bg-paper px-2 py-1 text-[10px] text-navy">{item.isNew ? t('badge.new') : t('badge.popular')}</span>
        ) : null}
      </button>

      <div className="flex flex-1 flex-col pt-3.5 sm:pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15px] leading-snug font-semibold text-navy sm:text-base">
            <button onClick={() => openItem(item)} className="text-start after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {name}
            </button>
          </h3>
        </div>
        {desc ? (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted">{desc}</p>
        ) : serving ? (
          <p className="mt-1 text-[13px] text-muted">{serving}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between pt-3">
          <Price className="text-[14px] font-semibold text-navy">{price(item.price)}</Price>
          <button
            onClick={onAdd}
            aria-label={t('item.addNamed', { name })}
            className="relative z-10 flex size-9 items-center justify-center border border-navy/15 text-navy transition-all duration-300 hover:border-navy hover:bg-navy hover:text-white active:scale-95"
          >
            <Plus className="size-4" strokeWidth={2} />
          </button>
        </div>
      </div>
    </article>
  );
}

/** Dish without a photograph — set like a fine printed menu. */
export function ProductRow({ item, section }) {
  const { t, tm, price } = useI18n();
  const { openItem } = useMenuUI();
  const { add } = useCart();
  const name = tm(item);
  const desc = tm(item, 'description');

  const onAdd = (e) => {
    e.stopPropagation();
    if (needsConfiguration(item, section)) openItem(item);
    else add(quickLine(item, name));
  };

  return (
    <li className="group relative flex items-start gap-4 border-b border-line py-5">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="text-[15px] font-semibold text-navy sm:text-base">
            <button onClick={() => openItem(item)} className="text-start after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
              {name}
            </button>
          </h3>
          {item.serving && <span className="text-[12px] text-muted">{item.serving}</span>}
          <span aria-hidden="true" className="mb-1 hidden h-px flex-1 border-b border-dotted border-navy/25 sm:block" />
          <Price className="ms-auto text-[14px] font-semibold text-navy sm:ms-0">{price(item.price)}</Price>
        </div>
        {desc && <p className="mt-1.5 max-w-[60ch] text-[13px] leading-relaxed text-muted">{desc}</p>}
      </div>
      <button
        onClick={onAdd}
        aria-label={t('item.addNamed', { name })}
        className="relative z-10 -mt-1 flex size-9 shrink-0 items-center justify-center border border-navy/15 text-navy transition-all duration-300 hover:border-navy hover:bg-navy hover:text-white active:scale-95"
      >
        <Plus className="size-4" strokeWidth={2} />
      </button>
    </li>
  );
}
