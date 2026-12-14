import { ArrowRight } from 'lucide-react';
import { Arc, Img } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { useMenuUI } from '../state/MenuUI';
import { getItem, itemImage } from '../lib/menu';

const STEPS = ['base', 'protein', 'mixins', 'toppings', 'nuts', 'sprinkle', 'sauce'];
const backdrop = itemImage(getItem(46)); // Philly Salmon — a real POKAY bowl, for mood

/** "Build your own poke bowl" — the menu's only configurable dish, given the stage it deserves. */
export default function BuilderFeature({ item }) {
  const { t, tm, price } = useI18n();
  const { openItem } = useMenuUI();
  const groups = item.options.filter((g) => STEPS.includes(g.id));

  return (
    <div className="reveal relative mt-12 grid overflow-hidden bg-navy text-white lg:mt-16 lg:grid-cols-[1.1fr_1fr]">
      <div className="relative z-10 flex flex-col p-7 sm:p-10 lg:p-12">
        <p className="eyebrow text-orange">{t('builder.eyebrow')}</p>
        <h3 className="font-display mt-4 text-[2.4rem] leading-[0.95] sm:text-[3rem]">{t('builder.title')}</h3>
        <p className="mt-4 max-w-[42ch] text-[14px] leading-relaxed text-white/70">{t('builder.body')}</p>

        <ol className="mt-7 flex flex-wrap gap-x-2 gap-y-2 text-[12px] font-medium">
          {groups.map((g, i) => (
            <li key={g.id} className="flex items-center gap-2 border border-white/15 px-2.5 py-1.5 text-white/80">
              <span className="tabular-nums text-orange">{i + 1}</span>
              {g.title.replace(' (120g)', '')}
            </li>
          ))}
        </ol>

        <div className="mt-9 flex flex-wrap items-center gap-6">
          <button
            onClick={() => openItem(item)}
            className="group inline-flex h-12 items-center gap-3 bg-white px-6 text-[14px] font-semibold text-navy transition-colors hover:bg-paper"
          >
            {t('builder.cta')}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" strokeWidth={2} />
          </button>
          <span className="text-[14px] text-white/70">{t('builder.from', { price: price(item.price) })}</span>
        </div>
      </div>

      <div className="relative min-h-[260px] lg:min-h-0">
        <Img image={backdrop} alt="" sizes="(min-width:1024px) 40vw, 100vw" className="absolute inset-0 !bg-[#E4E6EF]" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/10 to-transparent max-lg:bg-gradient-to-b rtl:bg-gradient-to-l" />
        <Arc className="absolute -bottom-6 end-6 w-40 text-orange rtl:-scale-x-100" />
        <span className="absolute top-4 end-4 bg-paper/85 px-2 py-1 text-[11px] font-medium text-navy backdrop-blur">{t('builder.pictured', { name: tm(getItem(46)) })}</span>
      </div>
    </div>
  );
}
