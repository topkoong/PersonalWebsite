import { Link, useLoaderData } from 'react-router';
import { DraftNotice } from '../components/account/DraftNotice.jsx';
import { Page } from '../components/layout/Page.jsx';
import { ItemActions } from '../components/moderation/ItemActions.jsx';
import { RemovalNotice } from '../components/moderation/RemovalNotice.jsx';
import { isOver } from '../utils/events.js';
import { formatEventTime } from '../utils/format.js';
import { authorOf } from '../utils/stories.js';

/** /events/:id: one event. ItemActions has the buttons for its author and for organizers. */
export function EventPage() {
  const event = useLoaderData();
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
          <ItemActions item={event} kind="event" />
        </>
      }
    >
      <DraftNotice item={event} kind="event" />
      <RemovalNotice item={event} kind="event" />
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
