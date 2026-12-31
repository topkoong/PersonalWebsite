import { Link } from 'react-router';
import { eventDateParts, formatEventTime } from '../../utils/format.js';

/** Events below each other, each with its date in large type. */
export function EventList({ events, emptyText }) {
  if (events.length === 0) return <p className="empty">{emptyText}</p>;
  return (
    <ul className="events">
      {events.map(event => (
        <li key={event.id}>
          <EventRow event={event} />
        </li>
      ))}
    </ul>
  );
}

/** One event. The date is on the clock of the place, not of the person reading. */
function EventRow({ event }) {
  const { month, day } = eventDateParts(event);
  return (
    <article className="event">
      {/* The full date is in the text, so this is only for the eye. */}
      <p className="event-date" aria-hidden="true">
        <span>{month}</span>
        {day}
      </p>
      <div>
        <h3>
          <Link to={`/events/${event.id}`} viewTransition>
            {event.title}
          </Link>
        </h3>
        <p className="detail">{formatEventTime(event)}</p>
        <p className="detail">{event.location}</p>
      </div>
    </article>
  );
}
