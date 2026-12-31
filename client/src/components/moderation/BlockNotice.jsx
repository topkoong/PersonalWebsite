import { Form } from 'react-router';
import { useSession } from '../../hooks/useSession.js';
import { formatDay } from '../../utils/format.js';

/** Says that someone is blocked, and why. They see it themselves, and so do organizers. */
export function BlockNotice({ member }) {
  const { user } = useSession();
  if (!member?.block) return null;
  const { blockedAt, reason } = member.block;
  const isOwn = user?.id === member.id;
  return (
    <aside className="notice" aria-label="Blocked">
      <p>
        <strong>
          An organizer blocked {isOwn ? 'your account' : member.displayName} on {formatDay(blockedAt)}.
        </strong>{' '}
        {isOwn && "You can read, and delete what is yours, but you can't publish, edit or report."}
      </p>
      <p className="preserve-lines">Reason: {reason}</p>
      {user?.isOrganizer && (
        <Form method="post" action={`/profiles/${member.id}/unblock`}>
          <button className="button">Unblock</button>
        </Form>
      )}
    </aside>
  );
}
