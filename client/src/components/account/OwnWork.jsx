import { Link } from 'react-router';
import { formatDay } from '../../utils/format.js';
import { SectionHeading } from '../layout/SectionHeading.jsx';
import { VisibilityButton } from './VisibilityButton.jsx';

// The name in `work`, the word people see, and where its pages are.
const KINDS = [
  ['posts', 'Post', '/blog'],
  ['projects', 'Project', '/projects'],
  ['events', 'Event', '/events'],
];

/** Taken down comes first, because then being published or a draft makes no difference to others. */
function describeStatus({ removal, isDraft, publishedAt }) {
  if (removal) return `taken down on ${formatDay(removal.removedAt)}. Reason: ${removal.reason}`;
  if (isDraft) return 'draft, only you can see it';
  return `published on ${formatDay(publishedAt)}`;
}

/** The part of My account with everything you made, and whether others can see it. */
export function OwnWork({ work }) {
  const items = KINDS.flatMap(([key, kind, address]) =>
    work[key].map(item => ({ ...item, kind, address: `${address}/${item.id}` }))
  );
  return (
    <section>
      <SectionHeading title="Your work" />
      {items.length === 0 && <p className="empty">Nothing yet.</p>}
      <ul className="records">
        {items.map(item => (
          <li key={item.id} className="record-row">
            <div>
              <h3>
                <Link to={item.address}>{item.title}</Link>
              </h3>
              <p className="detail">
                {item.kind}, {describeStatus(item)}
              </p>
            </div>
            <VisibilityButton item={item} address={item.address} />
          </li>
        ))}
      </ul>
    </section>
  );
}
