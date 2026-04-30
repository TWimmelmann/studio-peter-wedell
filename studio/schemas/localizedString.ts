import { defineType, defineField } from 'sanity';

export default defineType({
  name: 'localizedString',
  title: 'Localized string',
  type: 'object',
  fields: [
    defineField({ name: 'da', title: 'Dansk', type: 'string' }),
    defineField({ name: 'en', title: 'English', type: 'string' }),
  ],
});
