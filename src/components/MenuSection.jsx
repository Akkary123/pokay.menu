import { Plus } from 'lucide-react';
import { ProductCard, ProductRow } from './ProductCard';
import { Price } from './primitives';
import BuilderFeature from './BuilderFeature';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/CartProvider';
import { quickLine } from '../lib/order';
import { useReveal } from '../lib/hooks';

const pad = (n) => String(n).padStart(2, '0');

/** Sushi is shot as tall towers; plated dishes sit better in a square frame. */
const ASPECT = { 'sushi-rolls': 'aspect-[4/5]', 'nigiri-sashimi': 'aspect-[4/5]', 'sushi-salads': 'aspect-[4/5]' };

function SectionHeader({ section }) {
  const { t, tm } = useI18n();
  const serving = section.serving;
  return (
    <header className="reveal flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-navy/80 pb-5">
      <div>
        <p className="eyebrow flex items-center gap-3 text-orange-ink">
          <span className="tabular-nums">{pad(section.index)}</span>
          <span className="h-px w-6 bg-orange/60" />
          <span className="text-muted">{t(`collection.${section.collection}`)}</span>
        </p>
        <h2 className="font-display mt-3 text-[2.6rem] leading-[0.95] tracking-[-0.01em] text-navy sm:text-[3.4rem] lg:text-[4rem]">
          {tm(section, 'title', 'sections')}
        </h2>
      </div>
      <p className="pb-1 text-[13px] text-muted">
        {t('section.items', { n: section.items.length })}
        {serving && <> · <span className="text-navy">{t('section.serving', { serving })}</span></>}
      </p>
    </header>
  );
}

function CompactRow({ item }) {
  const { t, tm, price } = useI18n();
  const { add } = useCart();
  const name = tm(item);
  return (
    <li className="flex items-center gap-3 border-b border-line py-3">
      <span className="text-[14px] font-medium text-navy">{name}</span>
      <span aria-hidden="true" className="h-px flex-1 border-b border-dotted border-navy/20" />
      <Price className="text-[13.5px] font-semibold text-navy">{price(item.price)}</Price>
      <button
        onClick={() => add(quickLine(item, name))}
        aria-label={t('item.addNamed', { name })}
        className="flex size-8 shrink-0 items-center justify-center text-navy/60 transition-colors hover:bg-navy hover:text-white"
      >
        <Plus className="size-3.5" strokeWidth={2} />
      </button>
    </li>
  );
}

export default function MenuSection({ section }) {
  const { t } = useI18n();
  const ref = useReveal();
  const builder = section.items.find((i) => i.builder);
  const listed = section.listed.filter((i) => !i.builder);
  const aspect = ASPECT[section.id] || 'aspect-square';

  return (
    <section id={section.id} ref={ref} className="scroll-mt-[64px] pt-20 first:scroll-mt-[136px] first:pt-4 lg:scroll-mt-[8px] lg:pt-28 lg:first:scroll-mt-[112px] lg:first:pt-2" aria-labelledby={`${section.id}-title`}>
      <span id={`${section.id}-title`} className="sr-only">{section.title}</span>
      <SectionHeader section={section} />

      {section.subgroups ? (
        <div className="reveal mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
          {section.subgroups.map((g) => (
            <div key={g.id}>
              <h3 className="eyebrow mb-2 text-navy">{g.title}</h3>
              <ul>{g.items.map((i) => <CompactRow key={i.id} item={i} />)}</ul>
            </div>
          ))}
        </div>
      ) : (
        <>
          {section.photographed.length > 0 && (
            <div className="reveal mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:mt-10 lg:gap-x-7 lg:gap-y-12 2xl:grid-cols-4">
              {section.photographed.map((item, i) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  section={section}
                  aspect={aspect}
                  eager={section.index === 1 && i < 2}
                  sizes="(min-width:1536px) 22vw, (min-width:1024px) 26vw, (min-width:768px) 32vw, 50vw"
                />
              ))}
            </div>
          )}

          {builder && <BuilderFeature item={builder} section={section} />}

          {listed.length > 0 && (
            <div className="reveal mt-10 lg:mt-14">
              {section.photographed.length > 0 && <h3 className="eyebrow mb-1 text-muted">{t('section.more')}</h3>}
              <ul className={`grid gap-x-12 ${section.id === 'drinks' ? 'md:grid-cols-2' : 'xl:grid-cols-2'}`}>
                {listed.map((item) =>
                  section.id === 'drinks' ? <CompactRow key={item.id} item={item} /> : <ProductRow key={item.id} item={item} section={section} />,
                )}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
