import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { ar } from './resources/ar';
import { en } from './resources/en';

export type AppLanguage = 'ar' | 'en';

const initialLanguage: AppLanguage = getLocales()[0]?.languageCode === 'ar' ? 'ar' : 'en';

void i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    ar: { translation: ar },
    en: { translation: en }
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

export async function setLanguage(language: AppLanguage): Promise<void> {
  await i18n.changeLanguage(language);
}

export function isLanguageRtl(language: string): boolean {
  return language === 'ar';
}

export default i18n;
