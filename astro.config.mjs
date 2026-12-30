import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Pages are rendered on Vercel and cached for 1 minute (ISR).
// When Peter publishes a change in Sanity, it shows up on the site
// within about a minute — no rebuild or deploy needed.
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || undefined,
  output: 'server',
  adapter: vercel({
    isr: { expiration: 60 },
    webAnalytics: { enabled: false },
  }),
  redirects: {
    '/en': '/',
    '/en/about': '/om',
    '/en/contact': '/om#kontakt',
    '/en/projects': '/#projekter',
    '/about': '/om',
    '/contact': '/om#kontakt',
    '/projects': '/#projekter',
    '/projekter': '/#projekter',
  },
});
