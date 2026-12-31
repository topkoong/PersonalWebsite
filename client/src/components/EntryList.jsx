import { Link } from 'react-router';
import { excerpt, formatDay } from '../format.js';

export const PostList = ({ posts }) => (
  <EntryList
    empty="No posts yet."
    entries={posts.map(post => ({
      id: post._id,
      to: `/blog/${post._id}`,
      title: post.title,
      date: post.datePosted,
      text: excerpt(post.body),
      detail: post.tag,
    }))}
  />
);

export const ProjectList = ({ projects }) => (
  <EntryList
    empty="No projects yet."
    entries={projects.map(project => ({
      id: project._id,
      to: `/projects/${project._id}`,
      title: project.title,
      date: project.datePosted,
      text: project.description,
      detail: project.technology,
    }))}
  />
);

function EntryList({ entries, empty }) {
  if (entries.length === 0) return <p className="empty">{empty}</p>;
  return (
    <ul className="entries">
      {entries.map(entry => (
        <li key={entry.id}>
          <Link to={entry.to}>
            <time dateTime={entry.date}>{formatDay(entry.date)}</time>
            <div>
              <h3>{entry.title}</h3>
              <p>{entry.text}</p>
              <p className="detail">{entry.detail}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
