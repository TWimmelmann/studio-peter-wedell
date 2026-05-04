import { isSanityConfigured, urlFor, type SanityImage } from './sanity';

export function imageSrc(image: SanityImage | undefined | null, width: number, height?: number): string {
  if (!image) return placeholderSvg(width, height ?? Math.round(width * 0.75));
  if (!isSanityConfigured) return placeholderSvg(width, height ?? Math.round(width * 0.75));
  let b = urlFor(image).width(width).auto('format').fit('max').quality(90);
  if (height) b = b.height(height);
  return b.url();
}

export function placeholderSvg(width: number, height: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#E8E4DA"/><line x1="0" y1="0" x2="${width}" y2="${height}" stroke="#CFC9BB" stroke-width="1"/><line x1="${width}" y1="0" x2="0" y2="${height}" stroke="#CFC9BB" stroke-width="1"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function localized<T extends Record<string, any>>(field: T | undefined, lang: 'da' | 'en'): string {
  if (!field) return '';
  return (field[lang] ?? field.da ?? field.en ?? '') as string;
}
