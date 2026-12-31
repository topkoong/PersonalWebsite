// Made-up people and entries for trying the site locally.
// The words are in sampleContent/. This file turns them into database records.
// The pictures in samples/ were drawn for this site.
import { events } from './sampleContent/events.js';
import { people } from './sampleContent/people.js';
import { posts } from './sampleContent/posts.js';
import { projects } from './sampleContent/projects.js';

// The same ids every time, so that adding the samples again replaces them.
const id = (kind, number) => `5a5a5a5a5a5a5a5a5a5a${kind}${String(number).padStart(2, '0')}`;

const userId = key => id('01', people.findIndex(person => person.key === key) + 1);
const nameOf = key => people.find(person => person.key === key).name;

/** The accounts. They have no Google id, so nobody can sign in to them online. */
export const sampleUsers = people.map(({ key, name }) => ({
  _id: userId(key),
  displayName: name,
  avatarUrl: picture(key),
}));

/** One profile for each person, with one job and one school. */
export const sampleProfiles = people.map(
  ({ key, status, company, location, bio, skills, job, study }, index) => ({
    _id: id('02', index + 1),
    user: userId(key),
    handle: key,
    status,
    company,
    location,
    bio,
    skills,
    experience: [{ title: job[0], company: job[1], location, startDate: job[2], endDate: null }],
    education: [
      { school: study[0], degree: study[1], fieldOfStudy: study[2], startDate: study[3], endDate: study[4] },
    ],
  })
);

/** The posts. The words become the same HTML that the editor makes. */
export const samplePosts = posts.map(
  ({ by, picture: name, alt, tag, date, title, text, source, code }, index) => ({
    _id: id('03', index + 1),
    author: userId(by),
    authorName: nameOf(by),
    tag,
    title,
    coverImageUrl: picture(name),
    coverImageAlt: alt,
    createdAt: date,
    body: text.map(toHtml).join('') + toLastLine(source, code),
  })
);

/** The projects. Each is one line in sampleContent/projects.js, in this order. */
export const sampleProjects = projects.map(
  ([by, name, alt, title, technologies, createdAt, description], index) => ({
    _id: id('04', index + 1),
    author: userId(by),
    authorName: nameOf(by),
    title,
    technologies: technologies.split(', '),
    createdAt,
    description,
    coverImageUrl: picture(name),
    coverImageAlt: alt,
  })
);

const dayFromNow = days => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

/** The events, counted from today, so that some are always still to come. */
export const sampleEvents = events.map(({ by, daysFromNow, time, ...event }, index) => ({
  ...event,
  _id: id('06', index + 1),
  startsAt: `${dayFromNow(daysFromNow)}T${time[0]}:00Z`,
  endsAt: `${dayFromNow(daysFromNow)}T${time[1]}:00Z`,
  author: userId(by),
  authorName: nameOf(by),
}));

// Every picture belongs to the person who uses it, like an uploaded one.
export const sampleImages = pictureOwners().map(([name, key]) => ({
  _id: picture(name).split('/').pop(),
  owner: userId(key),
  file: `${name}.webp`,
}));

/** Every picture with the person it belongs to. */
function pictureOwners() {
  return [
    ...people.map(({ key }) => [key, key]),
    ...posts.map(post => [post.picture, post.by]),
    ...projects.map(([by, name]) => [name, by]),
  ];
}

// Add new names at the end, because the order decides the id.
function picture(name) {
  const names = [
    'mali',
    'kenji',
    'ana',
    'noah',
    'tv',
    'car',
    'headphones',
    'cartridge',
    'repair',
    'bin',
    'coffee',
    'phone',
    'board',
    'plant',
    'synth',
    'trail',
    'priya',
    'leo',
    'amara',
    'jonas',
    'sofia',
    'ploy',
    'git',
    'css',
    'player',
    'patch',
    'worm',
    'lights',
    'clocks',
    'search',
    'speed',
    'question',
    'launch',
    'contrast',
    'tennis',
    'backup',
    'commits',
    'recipe',
    'ticket',
    'lamp',
    'drawer',
  ];
  return `/api/images/${id('05', names.indexOf(name) + 1)}`;
}

/** One part of a post, such as a paragraph or some code, as HTML. */
function toHtml(part) {
  if (part.heading) return `<h2>${part.heading}</h2>`;
  if (part.list) return `<ul>${part.list.map(item => `<li><p>${item}</p></li>`).join('')}</ul>`;
  if (part.code) return `<pre><code>${part.code.replaceAll('<', '&lt;')}</code></pre>`;
  return `<p>${part}</p>`;
}

/** Every sample says that it is one, or links to the article it is about. */
function toLastLine(source, code) {
  if (source) return `<p><a href="${source[1]}">Read the full article on ${source[0]}</a></p>`;
  const about = code ? ` The code it describes is real, in <code>${code}</code>.` : '';
  return `<p><em>This is a sample post.${about}</em></p>`;
}
