import { Link, useLoaderData } from 'react-router';
import { Byline } from '../components/stories/Byline.jsx';
import { DraftNotice } from '../components/account/DraftNotice.jsx';
import { Page } from '../components/layout/Page.jsx';
import { ItemActions } from '../components/moderation/ItemActions.jsx';
import { RemovalNotice } from '../components/moderation/RemovalNotice.jsx';
import { authorOf } from '../utils/stories.js';

/** /projects/:id: one project. ItemActions has the buttons for its author and for organizers. */
export function ProjectPage() {
  const project = useLoaderData();
  return (
    <Page
      article
      title={project.title}
      intro={<Byline author={authorOf(project)} date={project.publishedAt} />}
      actions={<ItemActions item={project} kind="project" />}
    >
      <DraftNotice item={project} kind="project" />
      <RemovalNotice item={project} kind="project" />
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
