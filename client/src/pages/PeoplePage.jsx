import { useLoaderData } from 'react-router';
import { Page } from '../components/layout/Page.jsx';
import { PeopleList } from '../components/people/PeopleList.jsx';

/** /profiles: everyone who has a profile. */
export function PeoplePage() {
  const profiles = useLoaderData();
  return (
    <Page title="Members" intro="Browse and connect with developers">
      {profiles.length === 0 ? <p className="empty">No profiles yet.</p> : <PeopleList profiles={profiles} />}
    </Page>
  );
}
