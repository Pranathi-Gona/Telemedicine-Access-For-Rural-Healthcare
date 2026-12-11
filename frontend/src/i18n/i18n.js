import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '../locales/en/translation.json';
import hi from '../locales/hi/translation.json';
import pa from '../locales/pa/translation.json';

const STORAGE_KEY = 'tn_language';

const savedLanguage = localStorage.getItem(STORAGE_KEY);

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
    pa: { translation: pa },
  },
  lng: savedLanguage || 'en', // English is the default whenever nothing is saved yet
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export function persistLanguage(lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  i18n.changeLanguage(lang);
}

export function hasSelectedLanguage() {
  return !!localStorage.getItem(STORAGE_KEY);
}

export default i18n;