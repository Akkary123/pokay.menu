import { ArrowUpRight } from 'lucide-react';
import { Img } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { cravings } from '../lib/menu';
import { scrollToId, useReveal } from '../lib/hooks';

/** Editorial entry points into the menu, each pictured with a real dish from that section. */
export default function Cravings() {
  const { t, tm } = useI18n();
  const ref = useReveal();
  // Bento on desktop: two tall tiles bookend four squares
  const layout = ['lg:row-span-2', '', '', 'lg:row-span-2', '', ''];

  return (
    <section ref={ref} className="mx-auto max-w-[1440px] px-5 pt-16 pb-6 sm:px-8 lg:px-12 lg:pt-28" aria-labelledby="cravings-title">
      <div className="reveal flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-orange-ink">{t('cravings.eyebrow')}</p>
          <h2 id="cravings-title" className="font-display mt-3 text-[2.6rem] leading-[0.95] text-navy sm:text-[3.4rem] lg:text-[4rem]">
            {t('cravings.title')}
          </h2>
        </div>
      </div>

      <div className="reveal no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:mt-12 lg:grid lg:auto-rows-[minmax(0,1fr)] lg:grid-cols-4 lg:grid-rows-[repeat(2,clamp(200px,17vw,280px))] lg:gap-4 lg:overflow-visible lg:px-0">
        {cravings.map((c, i) => (
          <button
            key={c.sectionId}
            onClick={() => scrollToId(c.sectionId)}
            className={`group relative w-[68vw] max-w-[300px] shrink-0 snap-start overflow-hidden text-start sm:w-[40vw] lg:w-auto lg:max-w-none ${layout[i]}`}
          >
            <Img
              image={c.image}
              alt={tm(c.photoItem)}
              sizes="(min-width:1024px) 25vw, 68vw"
              className="aspect-[4/5] w-full lg:aspect-auto lg:h-full"
              imgClassName="group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent transition-opacity duration-500 group-hover:from-ink/85" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-5">
              <div>
                <p className="text-[11.5px] font-medium text-white/70">{t('cravings.dishes', { n: c.section.items.length })}</p>
                <h3 className="font-display mt-1 text-[1.75rem] leading-none sm:text-[2rem]">{tm(c.section, 'title', 'sections')}</h3>
              </div>
              <span className="flex size-9 shrink-0 items-center justify-center border border-white/30 transition-all duration-500 group-hover:border-white group-hover:bg-white group-hover:text-navy">
                <ArrowUpRight className="size-4 rtl:-scale-x-100" strokeWidth={2} />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
