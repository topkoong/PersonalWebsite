// Posts and projects are stored a little differently. This gives lists one shape for both.
import { excerpt } from './format.js';

export const fromPost = post => ({
  id: post._id,
  to: `/blog/${post._id}`,
  title: post.title,
  text: excerpt(post.body),
  label: post.tag,
  image: post.image,
  date: post.datePosted,
  author: authorOf(post),
});

export const fromProject = project => ({
  id: project._id,
  to: `/projects/${project._id}`,
  title: project.title,
  text: project.description,
  label: project.technology,
  image: project.image,
  date: project.datePosted,
  author: authorOf(project),
});

// Someone who deleted their account has no profile, but their name stays on what they added.
export function authorOf({ _user: user, author, creator }) {
  if (!user) return { name: author ?? creator };
  return { name: user.displayName, image: user.image, to: `/profiles/${user.profile?.handle ?? user._id}` };
}
