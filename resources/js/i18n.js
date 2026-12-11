// resources/js/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

// Make i18n instance available for direct imports
export { default as i18next } from 'i18next';

// Custom backend to handle the modified response format
const customBackend = {
  type: 'backend',
  init: function (services, backendOptions) {
    this.services = services;
    this.options = backendOptions;
  },
  read: function (language, namespace, callback) {
    try {
      let loadPath = `/translations/${language}`;
      if (typeof window !== 'undefined' && window.route && typeof window.route === 'function') {
        try {
          loadPath = window.route('translations', language);
        } catch (e) {
          const base = window.baseUrl || (window.location.pathname.includes('/Product/pos') ? '/Product/pos' : '');
          loadPath = `${base}/translations/${language}`;
        }
      } else {
        const base = typeof window !== 'undefined' ? (window.baseUrl || (window.location.pathname.includes('/Product/pos') ? '/Product/pos' : '')) : '';
        loadPath = `${base}/translations/${language}`;
      }
      
      fetch(loadPath)
        .then(response => {
          if (!response || !response.ok) {
            callback(null, {});
            return null;
          }
          return response.json();
        })
        .then(data => {
          if (!data) return;
          const translations = data.translations || {};

          if (data.locale) {
            try {
              localStorage.setItem('i18nextLng', data.locale);
              document.cookie = `app_language=${data.locale}; path=/; max-age=${60 * 60 * 24}`;
            } catch (e) {}
          }
          
          callback(null, translations);
        })
        .catch(() => {
          // Fallback to empty translations so i18n never fails or blanks the page
          callback(null, {});
        });
    } catch (error) {
      // Catch synchronous errors (e.g. from browser extension interceptors)
      callback(null, {});
    }
  }
};

// Function to get initial language with improved detection
const getInitialLanguage = () => {
  // First priority: Get from server-provided userLanguage
  if (window.userLanguage) {
    return window.userLanguage;
  }
  
  // Second priority: Try to get from server if available
  if (window.initialLocale) {
    return window.initialLocale;
  }
  
  // Otherwise use browser detection with fallback to 'en'
  return null; // null will trigger language detection
};

// Function to reset language cache when switching languages
const resetLanguageCache = (language) => {
  // Clear any cached translations for better switching
  if (window.localStorage) {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('i18next_res_')) {
        localStorage.removeItem(key);
      }
    });
  }
};

// Override the changeLanguage method to reset cache
const originalChangeLanguage = i18n.changeLanguage;
i18n.changeLanguage = function(language) {
  resetLanguageCache(language);
  return originalChangeLanguage.apply(this, arguments);
};

// Initialize i18n
i18n
  .use(customBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: getInitialLanguage() || 'en',
    fallbackLng: getInitialLanguage(),
    load: 'currentOnly',
    debug: false,

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },

    detection: {
      order: ['localStorage', 'cookie', 'navigator'],
      lookupCookie: 'app_language',
      caches: ['localStorage', 'cookie'],
    },

    ns: ['translation'],
    defaultNS: 'translation',

    partialBundledLanguages: true,
    loadOnInitialization: true
   });

// Export the initialized instance
export default i18n;

// Make sure the i18n instance is available for direct imports
window.i18next = i18n;