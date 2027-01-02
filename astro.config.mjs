// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { isIndexedPublicPath } from './src/lib/draft-pages.ts';
import { isPublishablePublicPath, unpublishedTeczkaRedirects } from './src/lib/public-teczki.ts';

export default defineConfig({
  site: 'https://cukt.click',
  integrations: [
    sitemap({
      filter: (page) => isPublishablePublicPath(page) && isIndexedPublicPath(page),
    }),
  ],
  build: {
    format: 'directory',
  },
  redirects: {
    '/personal/habeas-mentem': '/habeas-mentem',
    '/personal/habeas-mentem/': '/habeas-mentem',
    '/dziennik': '/habeas-mentem/dziennik',

    // Hasło 5 katalogu: dawny adres sprzed zmiany nazwy.
    '/katalog/here-performance': '/katalog/testy-na-cyborga-torun',
    // Hasło 14: praca nazywa się „Rodzina C.U.K.T.”, LAB 6 to wystawa.
    '/katalog/lab-6-rodzina-cukt': '/katalog/rodzina-cukt',
    // Hasło 19: zakres dat się zmienił, adres bez lat.
    '/katalog/recepcja-1999-2025': '/katalog/recepcja',

    // Specific unpublished slugs only — not `/archive/[id]`. Dynamic [id]
    // routes never emit these paths (isPublishableTeczka), so no collision.
    ...unpublishedTeczkaRedirects(),
  },
  markdown: {
    shikiConfig: {
      theme: {
        name: 'cuktai-black',
        type: 'dark',
        colors: {
          'editor.background': '#000000',
          'editor.foreground': '#ffffff',
        },
        settings: [
          {
            scope: ['source', 'text'],
            settings: { foreground: '#ffffff' },
          },
        ],
      },
    },
  },
});
