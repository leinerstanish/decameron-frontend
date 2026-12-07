import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import es from './locales/es.json'
import en from './locales/en.json'

const languageStorageKey = 'app-language'

function getInitialLanguage() {
  try {
    return localStorage.getItem(languageStorageKey) === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language

  try {
    localStorage.setItem(languageStorageKey, language)
  } catch {
    // El idioma sigue disponible durante la sesión si el almacenamiento está bloqueado.
  }
})

void i18n
  .use(initReactI18next)
  .init({
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
    lng: getInitialLanguage(),
    fallbackLng: 'es',
    supportedLngs: ['es', 'en'],

    // Usamos claves completas separadas por puntos.
    keySeparator: false,

    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
