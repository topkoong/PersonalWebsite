import { useLoaderData } from 'react-router';
import { pages } from '../content.js';
import { Page } from '../components/layout/Page.jsx';
import { PeopleList } from '../components/people/PeopleList.jsx';

/** /profiles: everyone who has a profile. */
export function PeoplePage() {
  const profiles = useLoaderData();
  return (
    <Page {...pages.members}>
      {profiles.length === 0 ? <p className="empty">No profiles yet.</p> : <PeopleList profiles={profiles} />}
    </Page>
  );
}
