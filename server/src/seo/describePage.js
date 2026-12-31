// What search engines and link previews should know about each address.
import { isValidObjectId } from 'mongoose';
import { homeTitle, organizer, pages, site, tabTitle } from '../../../client/src/content.js';
import { PUBLIC_ONLY } from '../models/contentFields.js';
import { Event } from '../models/Event.js';
import { Post } from '../models/Post.js';
import { Project } from '../models/Project.js';
import { findPublicProfile } from '../services/profileService.js';
import { summarize, toParagraphs } from './text.js';
import {
  describeEvent,
  describePerson,
  describePost,
  describeProject,
  describeSite,
} from './structuredData.js';

const NOT_FOUND = { status: 404, title: tabTitle('Page not found'), isPrivate: true };
// Real pages that are of no use in search results: forms, and your own account.
const PRIVATE_PAGES =
  /^\/(sign-in|organizer|account(\/profile|\/(experience|education)\/new)?|(blog|projects|events)\/(new|[^/]+\/(edit|take-down|report|reported))|profiles\/[^/]+\/block)$/;

/** The main pages, by address. The words are in content.js. */
export const MAIN_PAGES = {
  '/blog': pages.blog,
  '/projects': pages.projects,
  '/events': pages.events,
  '/profiles': pages.members,
  '/about': pages.about,
};

const withAuthor = query =>
  query.populate({
    path: 'author',
    select: 'displayName',
    populate: { path: 'profile', select: 'handle user' },
  });

// How to describe one post, project, event or person: `find` gets it, `describe` puts it in words.
const DETAIL_PAGES = {
  blog: {
    find: id => withAuthor(Post.findOne({ _id: id, ...PUBLIC_ONLY })),
    describe: (post, url) => {
      const paragraphs = toParagraphs(post.body);
      return {
        type: 'article',
        title: post.title,
        description: summarize(paragraphs.join(' ')),
        image: post.coverImageUrl,
        imageAlt: post.coverImageAlt,
        paragraphs,
        structuredData: describePost(post, url),
      };
    },
  },
  projects: {
    find: id => withAuthor(Project.findOne({ _id: id, ...PUBLIC_ONLY })),
    describe: (project, url) => ({
      type: 'article',
      title: project.title,
      description: summarize(`${project.description} Built with ${project.technologies.join(', ')}.`),
      image: project.coverImageUrl,
      imageAlt: project.coverImageAlt,
      paragraphs: [project.description],
      structuredData: describeProject(project, url),
    }),
  },
  events: {
    find: id => withAuthor(Event.findOne({ _id: id, ...PUBLIC_ONLY })),
    describe: (event, url) => {
      const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: event.timeZone });
      return {
        title: event.title,
        description: summarize(`${day.format(event.startsAt)}, ${event.location}. ${event.description}`),
        paragraphs: [`${day.format(event.startsAt)}, ${event.location}`, event.description],
        structuredData: describeEvent(event, url),
      };
    },
  },
  profiles: {
    find: findPublicProfile,
    describe: (profile, url) => {
      const name = profile.user?.displayName ?? profile.handle;
      const job = [profile.status, profile.company && `at ${profile.company}`].filter(Boolean).join(' ');
      return {
        type: 'profile',
        title: name,
        description: summarize(
          [job && `${name}, ${job}.`, profile.bio].filter(Boolean).join(' ') ||
            `Posts, projects and events by ${name}.`
        ),
        image: profile.user?.avatarUrl,
        paragraphs: [job, profile.bio].filter(Boolean),
        structuredData: describePerson(profile, url),
      };
    },
  },
};

/**
 * Describes the page at an address: { status, title, description, type, url, image, imageAlt,
 * paragraphs, structuredData, isPrivate }.
 */
export async function describePage(path, siteUrl) {
  const url = siteUrl + (path === '/' ? '/' : path);
  const page = await findPage(path, url, siteUrl);
  return {
    status: 200,
    type: 'website',
    url,
    ...page,
    image: new URL(page.image || '/share.jpg', siteUrl).href,
    imageAlt: page.image ? page.imageAlt : `${site.name}. ${site.headline}`,
  };
}

/** Tells the pages apart: Home, private pages, main pages, and one page for each post or person. */
async function findPage(path, url, siteUrl) {
  if (path === '/') {
    return {
      title: homeTitle,
      heading: site.headline,
      description: site.description,
      structuredData: describeSite(site, organizer, siteUrl),
    };
  }
  if (PRIVATE_PAGES.test(path)) return { title: site.name, isPrivate: true };

  const mainPage = MAIN_PAGES[path];
  if (mainPage) return { ...mainPage, title: tabTitle(mainPage.tabTitle), heading: mainPage.title };

  const [, kind, id, ...more] = path.split('/').map(decodeURIComponent);
  const detailPage = DETAIL_PAGES[kind];
  if (!detailPage || !id || more.length > 0) return NOT_FOUND;
  if (kind !== 'profiles' && !isValidObjectId(id)) return NOT_FOUND;

  const item = await detailPage.find(id);
  if (!item) return NOT_FOUND;
  // Some people can be reached by their handle and by their id. The handle is the real address.
  const realUrl =
    kind === 'profiles' && item.handle ? `${siteUrl}/profiles/${encodeURIComponent(item.handle)}` : url;
  const page = detailPage.describe(item, realUrl);
  return { ...page, url: realUrl, heading: page.title, title: tabTitle(page.title) };
}
