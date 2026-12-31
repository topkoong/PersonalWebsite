import { Link } from 'react-router';
import { describeJob } from '../../utils/format.js';
import { Avatar } from './Avatar.jsx';

/** People with their picture and job, each leading to their profile. */
export const PeopleList = ({ profiles }) => (
  <ul className="people">
    {profiles.map(({ id, handle, user, ...job }) => (
      <li key={id}>
        <Link to={`/profiles/${encodeURIComponent(handle)}`}>
          <Avatar user={user} />
          <span>
            <strong>{user?.displayName ?? handle}</strong>
            <span className="detail">{describeJob(job)}</span>
          </span>
        </Link>
      </li>
    ))}
  </ul>
);
