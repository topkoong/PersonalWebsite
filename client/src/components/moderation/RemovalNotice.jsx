import { Form } from 'react-router';
import { useSession } from '../../hooks/useSession.js';
import { formatDay } from '../../utils/format.js';

/** Says that something was taken down, and why. Its author and the organizers see it. */
export function RemovalNotice({ item, kind }) {
  const { user } = useSession();
  if (!item.removal) return null;
  const { removedAt, reason } = item.removal;
  return (
    <aside className="notice" aria-label="Taken down">
      <p>
        <strong>
          An organizer took this {kind} down on {formatDay(removedAt)}.
        </strong>{' '}
        Only its author and the organizers can see it.
      </p>
      <p className="preserve-lines">Reason: {reason}</p>
      {user?.isOrganizer && (
        <Form method="post" action="put-back">
          <button className="button">Put back</button>
        </Form>
      )}
    </aside>
  );
}
