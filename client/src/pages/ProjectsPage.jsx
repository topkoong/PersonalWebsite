import { Link, useLoaderData } from 'react-router';
import { Page } from '../components/layout/Page.jsx';
import { StoryGrid } from '../components/stories/StoryGrid.jsx';
import { projectToStory } from '../utils/stories.js';

/** /projects: every project as a card. */
export function ProjectsPage() {
  const projects = useLoaderData();
  return (
    <Page
      title="Projects"
      intro="Things people here have built."
      actions={
        <Link className="button button-primary" to="/projects/new">
          Add a project
        </Link>
      }
    >
      <StoryGrid stories={projects.map(projectToStory)} emptyText="No projects yet." />
    </Page>
  );
}
