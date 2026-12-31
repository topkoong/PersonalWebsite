import { Link } from 'react-router';
import { useIsAuthor, useSession } from '../../hooks/useSession.js';
import { DeleteButton } from '../forms/DeleteButton.jsx';

/**
 * The buttons on a post, project or event. Its author can edit and delete it, and an
 * organizer can take it down. Everyone else sees none. `kind` is "post", for example.
 */
export function ItemActions({ item, kind }) {
  const isAuthor = useIsAuthor(item);
  const { user } = useSession();
  if (isAuthor) {
    return (
      <>
        <Link className="button" to="edit">
          Edit {kind}
        </Link>
        <DeleteButton
          action="delete"
          label={`Delete ${kind}`}
          question={`Delete this ${kind}? This can't be undone.`}
        />
      </>
    );
  }
  if (!user?.isOrganizer || item.removal) return null;
  return (
    <Link className="button button-danger" to="take-down">
      Take down {kind}
    </Link>
  );
}
