import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';

const Instagram = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);
import { Arc, Logo } from './primitives';
import { useI18n } from '../i18n/I18nProvider';
import { restaurant } from '../lib/menu';

function Col({ title, children }) {
  return (
    <div>
      <h3 className="eyebrow text-white/50">{title}</h3>
      <div className="mt-4 space-y-2 text-[14.5px] leading-relaxed text-white/85">{children}</div>
    </div>
  );
}

const YEAR = new Date().getFullYear();
const linkCls = 'flex w-fit items-center gap-2 transition-colors hover:text-orange';

export default function Footer() {
  const { t, hours } = useI18n();
  return (
    <footer id="visit" className="relative mt-28 overflow-hidden bg-ink text-white lg:mt-40">
      <Arc className="pointer-events-none absolute -end-24 -top-10 w-[520px] text-orange/[0.08] rtl:-scale-x-100" />
      <div className="relative mx-auto max-w-[1440px] px-5 pt-16 pb-28 sm:px-8 lg:px-12 lg:pt-24 lg:pb-14">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo variant="white" className="w-44 lg:w-56" />
            <p className="font-display mt-8 max-w-[16ch] text-[2.4rem] leading-[1] text-white/95 lg:text-[3rem]">{t('footer.tagline')}</p>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-7 lg:pt-2">
            <Col title={t('footer.visit')}>
              <p>{restaurant.street}<br />{restaurant.city}, {restaurant.country}</p>
              <a href={restaurant.mapsHref} target="_blank" rel="noreferrer" className={`${linkCls} pt-1 text-[13px] font-semibold text-orange hover:text-white`}>
                <MapPin className="size-3.5" strokeWidth={2} />{t('footer.directions')}
                <ArrowUpRight className="size-3.5 rtl:-scale-x-100" strokeWidth={2} />
              </a>
            </Col>
            <Col title={t('footer.hours')}>
              <p>{t('footer.everyday')}<br /><span className="text-white">{hours.open} – {hours.close}</span></p>
            </Col>
            <Col title={t('footer.contact')}>
              <a href={restaurant.phoneHref} className={linkCls}><Phone className="size-3.5 text-orange" strokeWidth={2} /><span dir="ltr">{restaurant.phone}</span></a>
              <a href={restaurant.instagram} target="_blank" rel="noreferrer" className={linkCls}><Instagram className="size-3.5 text-orange" strokeWidth={2} />{restaurant.instagramHandle}</a>
              <a href={`mailto:${restaurant.email}`} className={`${linkCls} break-all`}><Mail className="size-3.5 shrink-0 text-orange" strokeWidth={2} />{restaurant.email}</a>
            </Col>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-white/10 pt-6 text-[12px] text-white/45 lg:mt-24">
          <p>{t('footer.rights', { year: YEAR })}</p>
          <p>{t('footer.prices')}</p>
        </div>
      </div>
    </footer>
  );
}
