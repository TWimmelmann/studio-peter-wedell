import { defineType, defineField } from 'sanity';

const blocks = [
  {
    type: 'block',
    styles: [
      { title: 'Normal', value: 'normal' },
      { title: 'H2', value: 'h2' },
      { title: 'H3', value: 'h3' },
      { title: 'Quote', value: 'blockquote' },
    ],
    lists: [{ title: 'Bullet', value: 'bullet' }],
    marks: {
      decorators: [
        { title: 'Strong', value: 'strong' },
        { title: 'Emphasis', value: 'em' },
      ],
      annotations: [
        {
          name: 'link',
          type: 'object',
          title: 'Link',
          fields: [{ name: 'href', type: 'url', title: 'URL' }],
        },
      ],
    },
  },
];

export default defineType({
  name: 'localizedRichText',
  title: 'Localized rich text',
  type: 'object',
  fields: [
    defineField({ name: 'da', title: 'Dansk', type: 'array', of: blocks as any }),
    defineField({ name: 'en', title: 'English', type: 'array', of: blocks as any }),
  ],
});
