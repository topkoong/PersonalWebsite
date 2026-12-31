// Facts about a page in the vocabulary of schema.org, which search engines understand.
// https://developers.google.com/search/docs/appearance/structured-data
import { toParagraphs } from './text.js';

const absolute = (address, url) => address && new URL(address, url).href;

function toPerson({ author, authorName }, url) {
  if (!author) return { '@type': 'Person', name: authorName };
  const address = `/profiles/${encodeURIComponent(author.profile?.handle ?? author.id)}`;
  return { '@type': 'Person', name: author.displayName, url: absolute(address, url) };
}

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

export const describePost = (post, url) => ({
  '@type': 'BlogPosting',
  headline: post.title,
  url,
  image: absolute(post.coverImageUrl, url),
  datePublished: post.createdAt,
  dateModified: post.updatedAt,
  keywords: post.tag,
  wordCount: toParagraphs(post.body).join(' ').split(/\s+/).length,
  author: toPerson(post, url),
});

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
