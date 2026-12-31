import { Link, useLoaderData } from 'react-router';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { Page } from '../components/Page.jsx';
import { formatDay } from '../format.js';
import { useOwns } from '../useSession.js';

export function Project() {
  const project = useLoaderData();
  const owns = useOwns(project);
  return (
    <Page
      narrow
      title={project.title}
      intro={`${project.creator}, ${formatDay(project.datePosted)}`}
      actions={owns && (
        <>
          <Link className="button" to="edit">Edit project</Link>
          <DeleteButton action="delete" label="Delete project" question="Delete this project? This can't be undone." />
        </>
      )}
    >
      <p className="preserve-lines">{project.description}</p>
      <section>
        <h2>Built with</h2>
        <p>{project.technology}</p>
      </section>
      <Link to="/projects">Back to projects</Link>
    </Page>
  );
}
