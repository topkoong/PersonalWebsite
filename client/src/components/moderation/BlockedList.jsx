import { Link } from 'react-router';
import { formatDay } from '../../utils/format.js';
import { SectionHeading } from '../layout/SectionHeading.jsx';

/** The part of the Organizer page with who is blocked. */
export function BlockedList({ members }) {
  return (
    <section>
      <SectionHeading title="Blocked members" />
      {members.length === 0 && <p className="empty">Nobody is blocked.</p>}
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
