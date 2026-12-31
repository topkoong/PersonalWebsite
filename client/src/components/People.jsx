import { Link } from 'react-router';

export function Avatar({ user }) {
  if (user?.image) return <img className="avatar" src={user.image} alt="" referrerPolicy="no-referrer" />;
  return <span className="avatar" aria-hidden="true">{user?.displayName?.[0] ?? '?'}</span>;
}

export const PeopleList = ({ profiles }) => (
  <ul className="people">
    {profiles.map(profile => (
      <li key={profile._id}>
        <Link to={`/profiles/${encodeURIComponent(profile.handle)}`}>
          <Avatar user={profile._user} />
          <span>
            <strong>{profile._user?.displayName ?? profile.handle}</strong>
            <span className="detail">{describeJob(profile)}</span>
          </span>
        </Link>
      </li>
    ))}
  </ul>
);

export function describeJob({ status, company, location }) {
  const job = company ? `${status} at ${company}` : status;
  return location ? `${job}, ${location}` : job;
}
