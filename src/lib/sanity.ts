import { createClient, type SanityClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import type { SanityImageSource } from '@sanity/image-url/lib/types/types';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';
const apiVersion = import.meta.env.PUBLIC_SANITY_API_VERSION || '2024-10-01';
const token = import.meta.env.SANITY_READ_TOKEN;

export const isSanityConfigured = Boolean(projectId);

export const sanityClient: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: !token,
      token: token || undefined,
      perspective: 'published',
    })
  : null;

const builder = isSanityConfigured && sanityClient ? imageUrlBuilder(sanityClient) : null;

export function urlFor(source: SanityImageSource) {
  if (!builder) throw new Error('Sanity is not configured. Set PUBLIC_SANITY_PROJECT_ID.');
  return builder.image(source);
}

export type LocalizedString = { da?: string; en?: string };
export type LocalizedRichText = { da?: unknown[]; en?: unknown[] };

export type SanityImage = {
  _key?: string;
  asset: {
    _ref?: string;
    _type?: 'reference' | 'sanity.imageAsset';
    metadata?: {
      dimensions?: { width: number; height: number; aspectRatio: number };
    };
  };
  alt?: LocalizedString;
  caption?: LocalizedString;
  hotspot?: { x: number; y: number };
};

export type Project = {
  _id: string;
  slug: { current: string };
  title: LocalizedString;
  shortDescription?: LocalizedString;
  description?: LocalizedRichText;
  year?: number;
  location?: string;
  area?: string;
  type?: 'residential' | 'interior' | 'renovation';
  featured?: boolean;
  order?: number;
  cover: SanityImage;
  gallery?: SanityImage[];
  plans?: SanityImage[];
  photographer?: string;
  credits?: string;
};

export const projectListQuery = `
  *[_type == "project"] | order(order asc, year desc) {
    _id, slug, title, shortDescription, year, location, type, featured, order,
    cover { ..., asset-> }
  }
`;

export const projectBySlugQuery = `
  *[_type == "project" && slug.current == $slug][0] {
    ...,
    cover { ..., asset-> },
    gallery[] { ..., asset-> },
    plans[] { ..., asset-> }
  }
`;

export const featuredProjectsQuery = `
  *[_type == "project" && featured == true] | order(order asc, year desc) [0...6] {
    _id, slug, title, shortDescription, year, location, type,
    cover { ..., asset-> }
  }
`;

export const aboutQuery = `*[_type == "about"][0]`;
export const settingsQuery = `*[_type == "siteSettings"][0]`;
