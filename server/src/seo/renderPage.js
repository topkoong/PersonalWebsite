import { site } from '../../../client/src/content.js';
import { escapeHtml } from './text.js';

const meta = (attribute, name, content) =>
  content ? `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />` : '';

/**
 * Puts the description of a page into the app's index.html. The app itself starts in the
 * browser, but many search engines and every link preview only read this first answer.
 */
export function renderPage(template, page) {
  const { title, description, type, url, image, imageAlt, isPrivate, structuredData } = page;
  const head = [
    `<title>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    ...(isPrivate
      ? [meta('name', 'robots', 'noindex')]
      : [
          `<link rel="canonical" href="${escapeHtml(url)}" />`,
          meta('property', 'og:site_name', site.name),
          meta('property', 'og:type', type),
          meta('property', 'og:title', title),
          meta('property', 'og:description', description),
          meta('property', 'og:url', url),
          meta('property', 'og:image', image),
          meta('property', 'og:image:alt', imageAlt),
          meta('name', 'twitter:card', 'summary_large_image'),
        ]),
    structuredData && toScript({ '@context': 'https://schema.org', ...structuredData }),
  ];
  return (
    template
      .replace(/<meta\s+name="description"[^>]*>/, '')
      // A function, because "$&" in a replacement text has a special meaning.
      .replace(/<title>.*?<\/title>/s, () => head.filter(Boolean).join('\n    '))
      .replace('<div id="root"></div>', match => match + toPlainPage(page))
  );
}

/** The words of the page, for readers that don't run JavaScript. */
function toPlainPage({ heading, description, paragraphs = [description], isPrivate }) {
  if (isPrivate) return '';
  const words = paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('');
  const links = ['blog', 'projects', 'events', 'profiles', 'about'].map(
    path => `<a href="/${path}">${path}</a>`
  );
  return `<noscript><h1>${escapeHtml(heading)}</h1>${words}<p>${links.join(' ')}</p></noscript>`;
}

// "<" is written as a code, so that a title can't end the script early.
const toScript = data =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
