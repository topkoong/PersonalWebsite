// Facts about a page in the vocabulary of schema.org, which search engines understand.
// https://developers.google.com/search/docs/appearance/structured-data
import { toParagraphs } from './text.js';

/** Search engines need full addresses, so "/blog/1" becomes "https://…/blog/1". */
const absolute = (address, url) => address && new URL(address, url).href;

/** The author, with a link to their profile. Only a name once the account is deleted. */
function toPerson({ author, authorName }, url) {
  if (!author) return { '@type': 'Person', name: authorName };
  const address = `/profiles/${encodeURIComponent(author.profile?.handle ?? author.id)}`;
  return { '@type': 'Person', name: author.displayName, url: absolute(address, url) };
}

/** Home: the site and the community behind it. */
export const describeSite = (site, organizer, siteUrl) => ({
  '@type': 'WebSite',
  name: site.name,
  url: `${siteUrl}/`,
  description: site.description,
  publisher: {
    '@type': 'Organization',
    name: site.name,
    url: `${siteUrl}/`,
    founder: { '@type': 'Person', name: organizer.name },
  },
});

/** A post, as an article with an author and dates. */
export const describePost = (post, url) => ({
  '@type': 'BlogPosting',
  headline: post.title,
  url,
  image: absolute(post.coverImageUrl, url),
  datePublished: post.publishedAt,
  dateModified: post.updatedAt,
  keywords: post.tag,
  wordCount: toParagraphs(post.body).join(' ').split(/\s+/).length,
  author: toPerson(post, url),
});

/** A project, as something a person made. */
export const describeProject = (project, url) => ({
  '@type': 'CreativeWork',
  name: project.title,
  url,
  description: project.description,
  image: absolute(project.coverImageUrl, url),
  dateCreated: project.createdAt,
  keywords: project.technologies.join(', '),
  creator: toPerson(project, url),
});

/** An event. Search engines can list it by date and place. */
export function describeEvent(event, url) {
  const isOnline = /^online\b/i.test(event.location);
  return {
    '@type': 'Event',
    name: event.title,
    url,
    description: event.description,
    startDate: onPlacesClock(event.startsAt, event.timeZone),
    endDate: onPlacesClock(event.endsAt, event.timeZone),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: `https://schema.org/${isOnline ? 'Online' : 'Offline'}EventAttendanceMode`,
    location: isOnline
      ? { '@type': 'VirtualLocation', url: event.signUpUrl || url }
      : { '@type': 'Place', name: event.location, address: event.location },
    organizer: toPerson(event, url),
  };
}

/** A profile, with the person's other pages, so that search engines know it is the same person. */
export const describePerson = (profile, url) => ({
  '@type': 'ProfilePage',
  url,
  mainEntity: {
    '@type': 'Person',
    name: profile.user?.displayName ?? profile.handle,
    url,
    image: absolute(profile.user?.avatarUrl, url),
    description: profile.bio,
    jobTitle: profile.status,
    knowsAbout: profile.skills,
    sameAs: [profile.websiteUrl, ...Object.values(profile.toObject?.().socialLinks ?? {})].filter(Boolean),
  },
});

/** "2027-01-12T20:00:00+09:00": the time on the clock there, and how far that is from UTC. */
const onPlacesClock = (date, timeZone) =>
  Temporal.Instant.fromEpochMilliseconds(date.getTime()).toString({ timeZone, smallestUnit: 'second' });
