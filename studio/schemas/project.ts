import { defineType, defineField, defineArrayMember } from 'sanity';

const localizedImageFields = [
  defineField({
    name: 'alt',
    title: 'Alt text',
    type: 'localizedString',
    description: 'Important for accessibility and SEO.',
  }),
  defineField({
    name: 'caption',
    title: 'Caption',
    type: 'localizedString',
  }),
];

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
    { name: 'meta', title: 'Metadata' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'localizedString',
      group: 'content',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: (doc: any) => doc?.title?.da || doc?.title?.en || '',
        maxLength: 96,
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short description',
      type: 'localizedText',
      group: 'content',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'localizedRichText',
      group: 'content',
    }),
    defineField({
      name: 'cover',
      title: 'Cover image',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
      fields: localizedImageFields,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      group: 'media',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: localizedImageFields,
        }),
      ],
      options: { layout: 'grid' },
    }),
    defineField({
      name: 'plans',
      title: 'Floor plans',
      type: 'array',
      group: 'media',
      of: [
        defineArrayMember({
          type: 'image',
          fields: localizedImageFields,
        }),
      ],
      options: { layout: 'grid' },
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      group: 'meta',
      validation: (r) => r.min(1900).max(2100),
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      group: 'meta',
    }),
    defineField({
      name: 'area',
      title: 'Area',
      description: 'e.g. "240 m²"',
      type: 'string',
      group: 'meta',
    }),
    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
      group: 'meta',
      options: {
        list: [
          { title: 'Residential', value: 'residential' },
          { title: 'Interior', value: 'interior' },
          { title: 'Renovation', value: 'renovation' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'status',
      title: 'Publication status',
      type: 'string',
      group: 'meta',
      initialValue: 'draft',
      options: {
        list: [
          { title: 'Draft', value: 'draft' },
          { title: 'Published', value: 'published' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'featured',
      title: 'Featured on home page',
      type: 'boolean',
      group: 'meta',
      initialValue: false,
    }),
    defineField({
      name: 'order',
      title: 'Sort order',
      description: 'Lower numbers appear first.',
      type: 'number',
      group: 'meta',
      initialValue: 100,
    }),
    defineField({
      name: 'photographer',
      title: 'Photographer',
      type: 'string',
      group: 'meta',
    }),
    defineField({
      name: 'credits',
      title: 'Credits',
      type: 'text',
      rows: 3,
      group: 'meta',
    }),
  ],
  preview: {
    select: {
      titleDa: 'title.da',
      titleEn: 'title.en',
      year: 'year',
      location: 'location',
      media: 'cover',
      status: 'status',
    },
    prepare({ titleDa, titleEn, year, location, media, status }) {
      return {
        title: titleDa || titleEn || 'Untitled',
        subtitle: [year, location, status === 'draft' ? '· Draft' : ''].filter(Boolean).join(' · '),
        media,
      };
    },
  },
  orderings: [
    { title: 'Sort order', name: 'order', by: [{ field: 'order', direction: 'asc' }] },
    { title: 'Year, newest', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }] },
  ],
});
