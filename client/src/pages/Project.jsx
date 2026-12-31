import { Link, useLoaderData } from 'react-router';
import { Byline } from '../components/Byline.jsx';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { Page } from '../components/Page.jsx';
import { authorOf } from '../entries.js';
import { useOwns } from '../useSession.js';

export function Project() {
  const project = useLoaderData();
  const owns = useOwns(project);
  return (
    <Page
      article
      title={project.title}
      intro={<Byline author={authorOf(project)} date={project.datePosted} />}
      actions={owns && (
        <>
          <Link className="button" to="edit">Edit project</Link>
          <DeleteButton action="delete" label="Delete project" question="Delete this project? This can't be undone." />
        </>
      )}
    >
      {project.image && <img className="article-image" src={project.image} alt={project.imageAlt ?? ''} />}
      <p className="prose preserve-lines">{project.description}</p>
      <section>
        <h2>Built with</h2>
        <p className="reading">{project.technology}</p>
      </section>
      <Link to="/projects">Back to projects</Link>
    </Page>
  );
}
