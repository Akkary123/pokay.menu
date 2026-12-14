import { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { scrollToId } from '../lib/hooks';

const pad = (n) => String(n).padStart(2, '0');

/** Mobile & tablet: horizontally scrollable bar pinned under the header. */
export function CategoryBar({ sections, active }) {
  const { t, tm } = useI18n();
  const scroller = useRef(null);

  // Keep the active tab in view as the page scrolls
  useEffect(() => {
    const bar = scroller.current;
    const tab = bar?.querySelector(`[data-id="${active}"]`);
    if (!bar || !tab) return;
    const barRect = bar.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const delta = tabRect.left + tabRect.width / 2 - (barRect.left + barRect.width / 2);
    bar.scrollBy({ left: delta, behavior: 'smooth' });
  }, [active]);

  return (
    <nav aria-label={t('nav.sections')} className="sticky top-16 z-30 border-y border-line bg-paper/90 backdrop-blur-xl backdrop-saturate-150 lg:hidden">
      <div ref={scroller} className="no-scrollbar flex gap-1 overflow-x-auto px-3 sm:px-6">
        {sections.map((s) => {
          const on = s.id === active;
          return (
            <button
              key={s.id}
              data-id={s.id}
              onClick={() => scrollToId(s.id)}
              aria-current={on ? 'true' : undefined}
              className={`relative shrink-0 snap-start px-3 py-[15px] text-[13px] font-semibold whitespace-nowrap transition-colors duration-300 ${
                on ? 'text-navy' : 'text-muted hover:text-navy'
              }`}
            >
              {tm(s, 'title', 'sections')}
              <span
                className={`absolute inset-x-3 bottom-0 h-[2px] origin-center bg-orange transition-transform duration-500 ease-[var(--ease-out-soft)] ${
                  on ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** Desktop: an indexed table of contents that follows the reader. */
export function CategorySidebar({ sections, active }) {
  const { t, tm } = useI18n();
  return (
    <nav aria-label={t('nav.sections')} className="sticky top-[104px] hidden max-h-[calc(100svh-128px)] overflow-y-auto pb-8 lg:block no-scrollbar">
      <p className="eyebrow mb-5 text-muted">{t('nav.menu')}</p>
      <ol className="space-y-0.5">
        {sections.map((s) => {
          const on = s.id === active;
          return (
            <li key={s.id}>
              <button
                onClick={() => scrollToId(s.id)}
                aria-current={on ? 'true' : undefined}
                className={`group flex w-full items-baseline gap-3 py-[7px] text-start transition-colors duration-300 ${on ? 'text-navy' : 'text-muted hover:text-navy'}`}
              >
                <span className={`w-5 text-[11px] font-semibold tabular-nums transition-colors ${on ? 'text-orange-ink' : 'text-muted/60'}`}>{pad(s.index)}</span>
                <span className="relative text-[14.5px] font-semibold">
                  {tm(s, 'title', 'sections')}
                  <span className={`absolute -bottom-0.5 start-0 h-px bg-orange transition-all duration-500 ease-[var(--ease-out-soft)] ${on ? 'w-full' : 'w-0 group-hover:w-3'}`} />
                </span>
                <span className="ms-auto text-[11px] tabular-nums text-muted/70">{s.items.length}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
