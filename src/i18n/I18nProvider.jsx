import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { strings, hoursLabel } from './strings';
import { DEFAULT_LOCALE, ENABLED_LOCALES, LOCALES } from './config';
import { currency } from '../lib/menu';
import ar from './menu/ar.json';
import fr from './menu/fr.json';

const menuOverlays = { ar, fr };
const I18nContext = createContext(null);

function initialLocale() {
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param && LOCALES[param]) return param; // preview any locale via ?lang=
  const saved = localStorage.getItem('pokay.locale');
  if (saved && ENABLED_LOCALES.includes(saved)) return saved;
  return DEFAULT_LOCALE;
}

export function I18nProvider({ children }) {
  const [locale, setLocale] = useState(initialLocale);
  const meta = LOCALES[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
    localStorage.setItem('pokay.locale', locale);
  }, [locale, meta.dir]);

  const t = useCallback(
    (key, vars) => {
      let s = strings[locale]?.[key] ?? strings.en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
      return s;
    },
    [locale],
  );

  /** Translate a menu field, falling back to the English source data. */
  const tm = useCallback(
    (entity, field = 'name', kind = 'items') => {
      const o = menuOverlays[locale]?.[kind]?.[entity.id]?.[field];
      return o ?? entity[field];
    },
    [locale],
  );

  /** Prices follow POKAY's current menu: two decimals, followed by the $ sign. */
  const price = useCallback(
    (n) => {
      const num = new Intl.NumberFormat(meta.numberLocale, {
        minimumFractionDigits: currency.decimals,
        maximumFractionDigits: currency.decimals,
      }).format(n);
      // NBSP keeps "5.00 $" on one line; the LTR isolate keeps its order intact inside Arabic text
      return `\u2066${num}\u00A0${currency.symbol}\u2069`;
    },
    [meta.numberLocale],
  );

  const value = useMemo(
    () => ({ locale, dir: meta.dir, setLocale, t, tm, price, hours: hoursLabel[locale] ?? hoursLabel.en, enabled: ENABLED_LOCALES }),
    [locale, meta.dir, t, tm, price],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
