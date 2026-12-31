import { Link, useLoaderData } from 'react-router';
import { Byline } from '../components/stories/Byline.jsx';
import { DeleteButton } from '../components/forms/DeleteButton.jsx';
import { Page } from '../components/layout/Page.jsx';
import { authorOf } from '../utils/stories.js';
import { useIsAuthor } from '../hooks/useSession.js';

/** /projects/:id: one project. Its author also sees the buttons to edit and delete it. */
export function ProjectPage() {
  const project = useLoaderData();
  const isAuthor = useIsAuthor(project);
  return (
    <Page
      article
      title={project.title}
      intro={<Byline author={authorOf(project)} date={project.createdAt} />}
      actions={
        isAuthor && (
          <>
            <Link className="button" to="edit">
              Edit project
            </Link>
            <DeleteButton
              action="delete"
              label="Delete project"
              question="Delete this project? This can't be undone."
            />
          </>
        )
      }
    >
      {project.coverImageUrl && (
        <img className="article-image" src={project.coverImageUrl} alt={project.coverImageAlt} />
      )}
      <p className="prose preserve-lines">{project.description}</p>
      <section>
        <h2>Built with</h2>
        <p className="reading">{project.technologies.join(', ')}</p>
      </section>
      <Link to="/projects" viewTransition>
        Back to projects
      </Link>
    </Page>
  );
}
