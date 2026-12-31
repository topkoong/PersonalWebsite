import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Router } from 'express';
import { describePage } from '../seo/describePage.js';
import { renderPage } from '../seo/renderPage.js';
import { createSitemap } from '../seo/sitemap.js';

// Addresses that changed, for links that still point to them.
const OLD_ADDRESSES = [
  ['/project', () => '/projects'],
  ['/project/:id', ({ id }) => `/projects/${encodeURIComponent(id)}`],
  ['/resume', () => '/about'],
  ['/admin', () => '/account'],
  ['/dashboard{/*rest}', () => '/account'],
];

/** The pages themselves, and the two files that tell search engines about them. */
export function pageRoutes({ siteUrl }, clientBuild) {
  const router = Router();

  for (const [address, toNew] of OLD_ADDRESSES) {
    router.get(address, (req, res) => res.redirect(301, toNew(req.params)));
  }

  router.get('/robots.txt', (req, res) => {
    res.type('text/plain').send(`User-agent: *\nDisallow: /auth/\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  });

  router.get('/sitemap.xml', async (req, res) => {
    res.type('application/xml').send(await createSitemap(siteUrl));
  });

  // Every page is the same app, with its own title and description.
  router.get(['/', '/*path'], async (req, res) => {
    const template = await readFile(join(clientBuild, 'index.html'), 'utf8').catch(() => null);
    if (!template) return res.status(503).send('The front end is not built yet. Run "npm run build".');
    // "/blog/" is the same page as "/blog".
    const page = await describePage(req.path.replace(/(.)\/+$/, '$1'), siteUrl);
    res.status(page.status).type('html').send(renderPage(template, page));
  });

  return router;
}
