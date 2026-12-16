/**
 * Everything the site needs from Sanity, fetched over plain HTTP.
 * Content is edited in Sanity Studio (see /studio); nothing here needs changing
 * when projects or images are added.
 */

import { GARDEN_IMAGES } from './garden';

const PROJECT_ID = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'w5arpvh7';
const DATASET = import.meta.env.PUBLIC_SANITY_DATASET || 'production';
const ENDPOINT = `https://${PROJECT_ID}.apicdn.sanity.io/v2024-10-01/data/query/${DATASET}`;

export type Img = {
  /** Sanity asset hash, e.g. "70429388a9…" */
  id: string;
  url: string;
  width: number;
  height: number;
  ratio: number;
  lqip?: string;
  alt?: string;
  hotspot?: { x: number; y: number };
  /** Shows the garden/terrace rather than the house — sorted last. */
  garden: boolean;
};

export type Project = {
  id: string;
  slug: string;
  sanitySlug: string;
  number: number;
  title: string;
  intro?: string;
  description: any[];
  year?: number;
  location?: string;
  area?: string;
  type?: string;
  photographer?: string;
  credits?: string;
  featured: boolean;
  cover: Img;
  images: Img[];
  plans: Img[];
};

export type Studio = {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  instagram?: string;
  bio?: string;
  portrait?: Img;
};

const IMAGE = `{
  hotspot, garden,
  "alt": coalesce(alt.da, alt.en),
  "asset": asset->{ url, metadata { lqip, dimensions } }
}`;

const PROJECTS_QUERY = `*[_type == "project" && defined(cover.asset)]{
  _id, _createdAt, order, featured, year, location, area, type, photographer, credits,
  "sanitySlug": slug.current,
  "title": coalesce(title.da, title.en),
  "intro": coalesce(shortDescription.da, shortDescription.en),
  "description": coalesce(description.da, description.en),
  "cover": cover ${IMAGE},
  "gallery": gallery[] ${IMAGE},
  "plans": plans[] ${IMAGE}
}`;

const STUDIO_QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "about": *[_id == "about"][0]{ "bio": coalesce(bio.da, bio.en), "portrait": portrait ${IMAGE} }
}`;

async function query<T>(groq: string): Promise<T> {
  const url = new URL(ENDPOINT);
  url.searchParams.set('query', groq);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sanity request failed (${res.status})`);
  const json = await res.json();
  return json.result as T;
}

function toImg(raw: any): Img | null {
  const asset = raw?.asset;
  const dims = asset?.metadata?.dimensions;
  if (!asset?.url || !dims) return null;
  const id = String(asset.url).split('/').pop()!.split('-')[0];
  return {
    id,
    url: asset.url,
    width: dims.width,
    height: dims.height,
    ratio: dims.aspectRatio || dims.width / dims.height,
    lqip: asset.metadata?.lqip,
    alt: raw.alt || undefined,
    hotspot: raw.hotspot ? { x: raw.hotspot.x, y: raw.hotspot.y } : undefined,
    garden: raw.garden === true || GARDEN_IMAGES.has(id),
  };
}

/** Sanity image CDN url at a given width. */
export function imgUrl(img: Img, width: number, quality = 80): string {
  const w = Math.min(width, img.width);
  return `${img.url}?w=${w}&q=${quality}&auto=format&fit=max`;
}

export function srcset(img: Img, widths = [480, 800, 1200, 1600, 2200, 2800]): string {
  const list = widths.filter((w) => w < img.width);
  list.push(Math.min(img.width, widths[widths.length - 1]));
  return [...new Set(list)].map((w) => `${imgUrl(img, w)} ${w}w`).join(', ');
}

/** "Prinsesse Alexandrines Allé" → "prinsesse-alexandrines-alle" */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'oe')
    .replace(/å/g, 'aa')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SMALL_WORDS = new Set(['på', 'i', 'og', 'ved', 'til', 'af', 'for', 'med', 'om', 'under', 'over']);
const ROMAN = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/;

/** Titles are typed in mixed styles ("GALLIONSVEJ", "Brede") — show them consistently. */
export function displayTitle(raw: string): string {
  const s = raw.trim().replace(/\s+-\s+/g, ' – ').replace(/\s+/g, ' ');
  if (s !== s.toUpperCase()) return s;
  const words = s.toLowerCase().split(' ');
  return words
    .map((w, i) => {
      if (i === words.length - 1 && ROMAN.test(w)) return w.toUpperCase();
      if (i > 0 && SMALL_WORDS.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

let cache: { at: number; projects: Project[] } | null = null;

export async function getProjects(): Promise<Project[]> {
  if (cache && Date.now() - cache.at < 30_000) return cache.projects;

  const raw = await query<any[]>(PROJECTS_QUERY);
  raw.sort(
    (a, b) =>
      (a.order ?? 1000) - (b.order ?? 1000) ||
      String(a._createdAt).localeCompare(String(b._createdAt)),
  );

  const used = new Set<string>();
  const projects: Project[] = [];
  for (const p of raw) {
    const cover = toImg(p.cover);
    if (!cover) continue;
    const title = displayTitle(p.title || 'Projekt');
    let slug = slugify(p.title || p.sanitySlug || p._id) || p._id;
    while (used.has(slug)) slug += '-2';
    used.add(slug);

    // The cover is often also the first gallery image — don't show it twice.
    // Pictures of the house come first, garden/terrace pictures after.
    const gallery = (p.gallery ?? [])
      .map(toImg)
      .filter((i: Img | null): i is Img => !!i && i.url !== cover.url);
    const images = [...gallery.filter((i: Img) => !i.garden), ...gallery.filter((i: Img) => i.garden)];

    projects.push({
      id: p._id,
      slug,
      sanitySlug: p.sanitySlug ?? '',
      number: projects.length + 1,
      title,
      intro: p.intro || undefined,
      description: Array.isArray(p.description) ? p.description : [],
      year: p.year ?? undefined,
      location: p.location ?? undefined,
      area: p.area ?? undefined,
      type: p.type ?? undefined,
      photographer: p.photographer ?? undefined,
      credits: p.credits ?? undefined,
      featured: !!p.featured,
      cover,
      images,
      plans: (p.plans ?? []).map(toImg).filter(Boolean) as Img[],
    });
  }

  cache = { at: Date.now(), projects };
  return projects;
}

export async function getStudio(): Promise<Studio> {
  const { settings, about } = await query<any>(STUDIO_QUERY);
  return {
    name: settings?.studioName || 'Studio Peter Wedell',
    email: settings?.email || undefined,
    phone: settings?.phone || undefined,
    address: settings?.address || undefined,
    instagram: settings?.instagram || undefined,
    bio: about?.bio || undefined,
    portrait: toImg(about?.portrait) ?? undefined,
  };
}

export const TYPE_LABELS: Record<string, string> = {
  residential: 'Bolig',
  interior: 'Indretning',
  renovation: 'Renovering',
};

export const pad = (n: number) => String(n).padStart(2, '0');
