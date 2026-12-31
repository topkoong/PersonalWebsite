import { Link } from 'react-router';
import { formatDay } from '../../utils/format.js';
import { SectionHeading } from '../layout/SectionHeading.jsx';

/** The part of an organizer's dashboard with who is blocked. Shows nothing when nobody is. */
export function BlockedList({ members }) {
  if (members.length === 0) return null;
  return (
    <section>
      <SectionHeading title="Blocked members" />
      <ul className="records">
        {members.map(({ id, displayName, block }) => (
          <li key={id}>
            <h3>
              <Link to={`/profiles/${id}`}>{displayName}</Link>
            </h3>
            <p className="detail">Blocked on {formatDay(block.blockedAt)}</p>
            <p>Reason: {block.reason}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
