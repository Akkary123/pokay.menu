import { ArrowDown, Clock3, MapPin } from 'lucide-react';
import { Arc, Img } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { getItem, itemImage } from '../lib/menu';
import { scrollToId } from '../lib/hooks';
import { useMenuUI } from '../state/MenuUI';

/* Three real sushi rolls from the menu, shot by POKAY on the same studio backdrop. */
const TOWERS = [152, 150, 151].map((id) => ({ item: getItem(id), image: itemImage(getItem(id)) }));

export default function Hero() {
  const { t, tm, hours } = useI18n();
  const { openItem } = useMenuUI();

  return (
    <section id="top" className="relative overflow-hidden pt-16 lg:pt-[72px]">
      <div className="mx-auto grid max-w-[1440px] lg:min-h-[min(calc(100svh-72px),860px)] lg:grid-cols-12">
        {/* Copy */}
        <div className="relative z-10 flex flex-col justify-center px-5 pt-10 pb-10 sm:px-8 lg:col-span-6 lg:px-12 lg:py-16 xl:col-span-5">
          <p className="eyebrow animate-rise text-orange-ink [animation-delay:80ms]">{t('hero.eyebrow')}</p>

          <h1 className="font-display mt-5 text-[clamp(3.1rem,11.5vw,4.6rem)] leading-[0.92] tracking-[-0.015em] text-navy lg:text-[clamp(4.4rem,6.4vw,6.6rem)]">
            <span className="block animate-rise [animation-delay:160ms]">{t('hero.title.1')}</span>
            <span className="block animate-rise [animation-delay:240ms]">
              <em className="italic">{t('hero.title.2')}</em>
            </span>
            <span className="relative inline-block animate-rise [animation-delay:320ms]">
              <em className="italic">{t('hero.title.3')}</em>
              <Arc strokeWidth={3} draw className="absolute -bottom-3 start-0 h-5 w-[78%] text-orange rtl:-scale-x-100" />
            </span>
          </h1>

          <p className="mt-8 max-w-[34ch] animate-rise text-[15px] leading-relaxed text-muted [animation-delay:420ms] sm:text-base">
            {t('hero.intro')}
          </p>

          <div className="mt-9 flex animate-rise flex-wrap items-center gap-x-6 gap-y-4 [animation-delay:520ms]">
            <button
              onClick={() => scrollToId('menu')}
              className="group inline-flex h-[52px] items-center gap-3 bg-navy px-7 text-[14px] font-semibold tracking-wide text-white transition-colors duration-300 hover:bg-ink"
            >
              {t('hero.cta')}
              <ArrowDown className="size-4 transition-transform duration-500 group-hover:translate-y-0.5" strokeWidth={2} />
            </button>
            <div className="flex flex-col gap-1.5 text-[13px] text-muted">
              <span className="inline-flex items-center gap-2"><Clock3 className="size-3.5 text-orange" strokeWidth={2} />{t('hero.hours', hours)}</span>
              <span className="inline-flex items-center gap-2"><MapPin className="size-3.5 text-orange" strokeWidth={2} />{t('hero.city')}</span>
            </div>
          </div>
        </div>

        {/* Studio composition */}
        <div className="relative flex flex-col justify-center px-5 pb-4 sm:px-8 lg:col-span-6 lg:py-12 lg:pe-12 lg:ps-0 xl:col-span-7">
          <div className="grid grid-cols-3 items-start gap-2.5 sm:gap-4 lg:gap-5">
            {TOWERS.map(({ item, image }, i) => (
              <button
                key={item.id}
                onClick={() => openItem(item)}
                className={`group relative animate-rise text-start ${i === 1 ? 'mt-[18%]' : i === 2 ? 'mt-[6%]' : ''}`}
                style={{ animationDelay: `${300 + i * 140}ms` }}
                aria-label={t('item.view', { name: tm(item) })}
              >
                <Img
                  image={image}
                  alt={tm(item)}
                  priority
                  sizes="(min-width:1024px) 20vw, 33vw"
                  className="aspect-[3/5] w-full"
                  imgClassName="scale-[1.06] group-hover:scale-[1.12]"
                />
                <span className="mt-3 hidden items-baseline justify-between gap-2 text-[12.5px] sm:flex">
                  <span className="font-semibold text-navy">{tm(item)}</span>
                  <span className="text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="eyebrow mt-4 text-muted sm:hidden">{t('hero.caption')}</p>
        </div>
      </div>

      {/* Scroll cue */}
      <button
        onClick={() => scrollToId('menu')}
        className="absolute bottom-6 start-12 z-10 hidden items-center gap-3 text-navy/60 transition-colors hover:text-navy lg:flex"
        aria-label={t('hero.cta')}
      >
        <span className="relative h-10 w-px overflow-hidden bg-navy/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_var(--ease-out-soft)_infinite] bg-orange" />
        </span>
        <span className="eyebrow">{t('hero.scroll')}</span>
      </button>
    </section>
  );
}
