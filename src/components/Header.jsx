import { ShoppingBag } from 'lucide-react';
import { Logo } from './primitives';
import { useCart } from '../state/CartProvider';
import { useI18n } from '../i18n/I18nProvider';
import { LOCALES } from '../i18n/config';
import { useScrolledPast, scrollToId } from '../lib/hooks';

export default function Header() {
  const { t, locale, setLocale, enabled } = useI18n();
  const { count, open } = useCart();
  const scrolled = useScrolledPast(8);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        scrolled ? 'bg-paper/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl backdrop-saturate-150' : 'bg-paper/0'
      }`}
    >
      <a href="#menu" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:bg-navy focus:px-4 focus:py-2 focus:text-white">
        {t('nav.skip')}
      </a>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-[72px] lg:px-12">
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label="POKAY — home" className="-m-2 p-2">
          <Logo className="w-[104px] lg:w-[124px]" alt="POKAY" />
        </a>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
          <button onClick={() => scrollToId('menu')} className="hidden px-3 py-2 text-[13px] font-semibold tracking-wide text-navy/80 transition-colors hover:text-navy sm:block">
            {t('nav.menu')}
          </button>
          <button onClick={() => scrollToId('visit')} className="hidden px-3 py-2 text-[13px] font-semibold tracking-wide text-navy/80 transition-colors hover:text-navy sm:block">
            {t('nav.visit')}
          </button>

          {enabled.length > 1 && (
            <div className="flex items-center border-s border-line ps-2 ms-1" role="group" aria-label={t('nav.language')}>
              {enabled.map((l) => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  aria-pressed={locale === l}
                  lang={l}
                  className={`px-2 py-2 text-[12px] font-semibold ${locale === l ? 'text-navy' : 'text-muted hover:text-navy'}`}
                >
                  {LOCALES[l].short}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={open}
            className="group relative ms-1 flex h-10 items-center gap-2 bg-navy ps-3.5 pe-4 text-white transition-colors hover:bg-ink"
            aria-label={`${t('nav.order')} (${count})`}
          >
            <ShoppingBag className="size-[17px]" strokeWidth={1.75} />
            <span className="text-[13px] font-semibold tabular-nums">{count}</span>
            {count > 0 && <span className="absolute -end-1 -top-1 size-2.5 rounded-full bg-orange ring-2 ring-paper" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
