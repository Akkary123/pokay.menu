/**
 * Locales shown in the language switcher. English is complete.
 * To launch Arabic or French: supply menu translations in ./menu/<locale>.json
 * (dish names + descriptions approved by POKAY), review ./strings.js, then add
 * the locale here. Any locale can be previewed with ?lang=ar or ?lang=fr.
 */
export const ENABLED_LOCALES = ['en'];

export const LOCALES = {
  en: { label: 'English', short: 'EN', dir: 'ltr', numberLocale: 'en-US' },
  ar: { label: 'العربية', short: 'ع', dir: 'rtl', numberLocale: 'en-US' }, // Latin digits, as on POKAY's current menu
  fr: { label: 'Français', short: 'FR', dir: 'ltr', numberLocale: 'fr-FR' },
};

export const DEFAULT_LOCALE = 'en';
