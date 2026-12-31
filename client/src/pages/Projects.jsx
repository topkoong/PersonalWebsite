import { Link, useLoaderData } from 'react-router';
import { Page } from '../components/Page.jsx';
import { StoryGrid } from '../components/Stories.jsx';
import { fromProject } from '../entries.js';

export function Projects() {
  return (
    <Page
      title="Projects"
      intro="Things people here have built."
      actions={<Link className="button button-primary" to="/projects/new">Add a project</Link>}
    >
      <StoryGrid entries={useLoaderData().map(fromProject)} empty="No projects yet." />
    </Page>
  );
}
