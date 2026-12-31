import { Link, useLoaderData } from 'react-router';
import { DeleteButton } from '../components/forms/DeleteButton.jsx';
import { Page } from '../components/layout/Page.jsx';
import { useIsAuthor } from '../hooks/useSession.js';
import { isOver } from '../utils/events.js';
import { formatEventTime } from '../utils/format.js';
import { authorOf } from '../utils/stories.js';

/** /events/:id: one event. Its author also sees the buttons to edit and delete it. */
export function EventPage() {
  const event = useLoaderData();
  const isAuthor = useIsAuthor(event);
  const host = authorOf(event);
  const over = isOver(event);
  return (
    <Page
      article
      title={event.title}
      intro={formatEventTime(event)}
      actions={
        <>
          {event.signUpUrl && !over && (
            <a className="button button-primary" href={event.signUpUrl} target="_blank" rel="noreferrer">
              Sign up
            </a>
          )}
          {isAuthor && (
            <>
              <Link className="button" to="edit">
                Edit event
              </Link>
              <DeleteButton
                action="delete"
                label="Delete event"
                question="Delete this event? This can't be undone."
              />
            </>
          )}
        </>
      }
    >
      {over && <p className="empty">This event is over.</p>}
      <p className="prose preserve-lines">{event.description}</p>
      <dl className="event-facts">
        <dt>Where</dt>
        <dd>{event.location}</dd>
        <dt>Host</dt>
        <dd>{host.to ? <Link to={host.to}>{host.name}</Link> : host.name}</dd>
      </dl>
      <Link to="/events" viewTransition>
        Back to events
      </Link>
    </Page>
  );
}
