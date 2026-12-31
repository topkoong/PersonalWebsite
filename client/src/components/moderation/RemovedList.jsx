import { Link } from 'react-router';
import { formatDay } from '../../utils/format.js';
import { SectionHeading } from '../layout/SectionHeading.jsx';

const ADDRESSES = { posts: '/blog', projects: '/projects', events: '/events' };

/** The part of the dashboard with what was taken down. Shows nothing when that is nothing. */
export function RemovedList({ removed }) {
  const items = Object.entries(ADDRESSES).flatMap(([kind, address]) =>
    removed[kind].map(item => ({ ...item, to: `${address}/${item.id}` }))
  );
  if (items.length === 0) return null;
  return (
    <section>
      <SectionHeading title="Taken down" />
      <ul className="records">
        {items.map(item => (
          <li key={item.id}>
            <h3>
              <Link to={item.to}>{item.title}</Link>
            </h3>
            <p className="detail">
              By {item.authorName}, taken down on {formatDay(item.removal.removedAt)}
            </p>
            <p>Reason: {item.removal.reason}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
