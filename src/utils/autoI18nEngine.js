// Pont de rétrocompatibilité V7.5 -> EULE V7.6
import { setEuleLanguage, translateEuleText, SUPPORTED_LANGS } from '../eule/euleEngine.js';

export { SUPPORTED_LANGS };
export const translateText = translateEuleText;
export const setAutoI18nLang = (lang, countryCode = '') => setEuleLanguage(lang, countryCode);
