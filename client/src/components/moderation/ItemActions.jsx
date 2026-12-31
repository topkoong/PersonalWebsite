import { Link } from 'react-router';
import { useIsAuthor, useSession } from '../../hooks/useSession.js';
import { VisibilityButton } from '../account/VisibilityButton.jsx';
import { DeleteButton } from '../forms/DeleteButton.jsx';

/**
 * The buttons on a post, project or event. Its author can edit, hide and delete it, an
 * organizer can take it down, and other members can report it. Visitors see none. `kind` is "post",
 * for example.
 */
export function ItemActions({ item, kind }) {
  const isAuthor = useIsAuthor(item);
  const { user } = useSession();
  if (isAuthor) {
    return (
      <>
        {!user.block && (
          <Link className="button" to="edit">
            Edit {kind}
          </Link>
        )}
        <VisibilityButton item={item} />
        <DeleteButton
          action="delete"
          label={`Delete ${kind}`}
          question={`Delete this ${kind}? This can't be undone.`}
        />
      </>
    );
  }
  if (!user || user.block || item.removal) return null;
  if (user.isOrganizer) {
    return (
      <Link className="button button-danger" to="take-down">
        Take down {kind}
      </Link>
    );
  }
  return (
    <Link className="button" to="report">
      Report {kind}
    </Link>
  );
}
