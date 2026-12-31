// A "story" is a post or project as the lists show it. Posts and projects have
// slightly different fields, and this gives the list components one shape for both.
import { excerpt } from './format.js';

const toStory = (item, address) => ({
  id: item.id,
  to: `${address}/${item.id}`,
  title: item.title,
  imageUrl: item.coverImageUrl,
  date: item.publishedAt,
  author: authorOf(item),
});

/** A post as a story. Its tag is the label, and its first words are the text. */
export const postToStory = post => ({ ...toStory(post, '/blog'), text: excerpt(post.body), label: post.tag });

/** A project as a story. The technologies are the label. */
export const projectToStory = project => ({
  ...toStory(project, '/projects'),
  text: project.description,
  label: project.technologies.join(', '),
});

/** Someone who deleted their account has no profile, but their name stays on their work. */
export function authorOf({ author, authorName }) {
  if (!author) return { name: authorName };
  return { name: author.displayName, to: `/profiles/${author.handle ?? author.id}` };
}
