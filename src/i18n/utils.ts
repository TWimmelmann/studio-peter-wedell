import { ui, defaultLang, type Lang, type UIKey } from './ui';

export function getLangFromUrl(url: URL): Lang {
  const [, maybeLang] = url.pathname.split('/');
  if (maybeLang in ui) return maybeLang as Lang;
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  return function t(key: UIKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

export function localizedPath(lang: Lang, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === defaultLang) return clean === '/' ? '/' : clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

export function alternateLangPath(currentLang: Lang, currentPath: string): string {
  const otherLang: Lang = currentLang === 'da' ? 'en' : 'da';
  let stripped = currentPath;
  if (currentLang !== defaultLang) {
    stripped = currentPath.replace(new RegExp(`^/${currentLang}`), '') || '/';
  }
  return localizedPath(otherLang, stripped);
}
