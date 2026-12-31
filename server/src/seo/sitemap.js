import { PUBLIC_ONLY } from '../models/contentFields.js';
import { Event } from '../models/Event.js';
import { Post } from '../models/Post.js';
import { Profile } from '../models/Profile.js';
import { Project } from '../models/Project.js';
import { MAIN_PAGES } from './describePage.js';
import { escapeHtml } from './text.js';

/** Every address worth finding, with when it last changed. */
export async function createSitemap(siteUrl) {
  const [posts, projects, events, profiles] = await Promise.all(
    [Post, Project, Event, Profile].map(Model =>
      Model.find(Model === Profile ? {} : PUBLIC_ONLY, 'handle updatedAt')
        .sort({ createdAt: -1 })
        .lean()
    )
  );
  const pages = [
    ...['/', ...Object.keys(MAIN_PAGES)].map(path => ({ path })),
    ...posts.map(({ _id, updatedAt }) => ({ path: `/blog/${_id}`, updatedAt })),
    ...projects.map(({ _id, updatedAt }) => ({ path: `/projects/${_id}`, updatedAt })),
    ...events.map(({ _id, updatedAt }) => ({ path: `/events/${_id}`, updatedAt })),
    ...profiles.map(({ handle, updatedAt }) => ({
      path: `/profiles/${encodeURIComponent(handle)}`,
      updatedAt,
    })),
  ];
  const entries = pages.map(({ path, updatedAt }) => {
    const changed = updatedAt ? `<lastmod>${updatedAt.toISOString()}</lastmod>` : '';
    return `  <url><loc>${escapeHtml(siteUrl + path)}</loc>${changed}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
}
