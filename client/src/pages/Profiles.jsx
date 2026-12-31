import { Link, useLoaderData } from 'react-router';
import { Page } from '../components/Page.jsx';

export function Profiles() {
  const profiles = useLoaderData();
  return (
    <Page title="Profiles" intro="Browse and connect with developers">
      {profiles.length === 0 && <p className="empty">No profiles yet.</p>}
      <ul className="people">
        {profiles.map(profile => (
          <li key={profile._id}>
            <Link to={`/profiles/${encodeURIComponent(profile.handle)}`}>
              {profile._user?.image && <img src={profile._user.image} alt="" referrerPolicy="no-referrer" />}
              <h2>{profile._user?.displayName ?? profile.handle}</h2>
              <p>{describeJob(profile)}</p>
              <p className="detail">{profile.skills.slice(0, 4).join(', ')}</p>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function describeJob({ status, company, location }) {
  const job = company ? `${status} at ${company}` : status;
  return location ? `${job}, ${location}` : job;
}
