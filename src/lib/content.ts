import { sanityClient, isSanityConfigured, projectListQuery, projectBySlugQuery, featuredProjectsQuery, aboutQuery, settingsQuery, type Project } from './sanity';
import { sampleProjects, sampleAbout, sampleSettings } from './sampleContent';

export async function getAllProjects(): Promise<Project[]> {
  if (isSanityConfigured && sanityClient) {
    return await sanityClient.fetch<Project[]>(projectListQuery);
  }
  return sampleProjects;
}

export async function getFeaturedProjects(): Promise<Project[]> {
  if (isSanityConfigured && sanityClient) {
    return await sanityClient.fetch<Project[]>(featuredProjectsQuery);
  }
  return sampleProjects.filter((p) => p.featured).slice(0, 6);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (isSanityConfigured && sanityClient) {
    return await sanityClient.fetch<Project | null>(projectBySlugQuery, { slug });
  }
  return sampleProjects.find((p) => p.slug.current === slug) ?? null;
}

export async function getAbout() {
  if (isSanityConfigured && sanityClient) {
    return await sanityClient.fetch(aboutQuery);
  }
  return sampleAbout;
}

export async function getSettings() {
  if (isSanityConfigured && sanityClient) {
    return await sanityClient.fetch(settingsQuery);
  }
  return sampleSettings;
}
