import { Link, useLoaderData } from 'react-router';
import { ProjectList } from '../components/EntryList.jsx';
import { Page } from '../components/Page.jsx';
import { useSession } from '../useSession.js';

export function Projects() {
  const { user } = useSession();
  return (
    <Page title="Projects" actions={user && <Link className="button button-primary" to="/projects/new">Add a project</Link>}>
      <ProjectList projects={useLoaderData()} />
    </Page>
  );
}
