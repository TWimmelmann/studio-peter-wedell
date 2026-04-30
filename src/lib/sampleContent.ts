import type { Project } from './sanity';

const placeholder = (seed: string) => ({
  _key: seed,
  asset: { _ref: `image-${seed}`, _type: 'reference' as const },
  alt: { da: 'Pladsholderbillede', en: 'Placeholder image' },
});

export const sampleProjects: Project[] = [
  {
    _id: 'sample-1',
    slug: { current: 'villa-strandvejen' },
    title: { da: 'Villa Strandvejen', en: 'Villa Strandvejen' },
    shortDescription: {
      da: 'Total renovering af patriciervilla ved kysten.',
      en: 'Full renovation of a coastal patrician villa.',
    },
    year: 2024,
    location: 'Klampenborg, DK',
    type: 'residential',
    status: 'published',
    featured: true,
    order: 1,
    cover: placeholder('villa-strandvejen-cover'),
    gallery: [],
    plans: [],
    photographer: 'Anders Hviid',
  },
  {
    _id: 'sample-2',
    slug: { current: 'lejlighed-frederiksberg' },
    title: { da: 'Lejlighed Frederiksberg', en: 'Apartment Frederiksberg' },
    shortDescription: {
      da: 'Indretning af klassisk byejendom.',
      en: 'Interior of a classic city apartment.',
    },
    year: 2023,
    location: 'Frederiksberg, DK',
    type: 'interior',
    status: 'published',
    featured: true,
    order: 2,
    cover: placeholder('lejlighed-frederiksberg-cover'),
  },
  {
    _id: 'sample-3',
    slug: { current: 'sommerhus-tisvilde' },
    title: { da: 'Sommerhus Tisvilde', en: 'Summer house Tisvilde' },
    shortDescription: {
      da: 'Nyt sommerhus i fyrretræsskoven.',
      en: 'A new summer house among pines.',
    },
    year: 2023,
    location: 'Tisvilde, DK',
    type: 'residential',
    status: 'published',
    featured: true,
    order: 3,
    cover: placeholder('sommerhus-tisvilde-cover'),
  },
];

export const sampleAbout = {
  title: { da: 'Om studiet', en: 'About the studio' },
  bio: {
    da: 'Studiet er grundlagt på en interesse for det velproportionerede, det varige og det enkle. Vi arbejder med private boliger, sommerhuse og indretningsopgaver i Danmark og Skandinavien.',
    en: 'The studio is founded on an interest in the well-proportioned, the durable, and the simple. We work on private homes, summer houses, and interior commissions across Denmark and Scandinavia.',
  },
  portrait: null,
};

export const sampleSettings = {
  studioName: 'Studio',
  email: 'hello@example.com',
  phone: '+45 00 00 00 00',
  address: 'København, Danmark',
  instagram: 'https://instagram.com/',
};
