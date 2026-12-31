import { useLoaderData } from 'react-router';
import { Page } from '../components/Page.jsx';
import { PeopleList } from '../components/People.jsx';

export function Profiles() {
  const profiles = useLoaderData();
  return (
    <Page title="People" intro="Browse and connect with developers">
      {profiles.length === 0 ? <p className="empty">No profiles yet.</p> : <PeopleList profiles={profiles} />}
    </Page>
  );
}
