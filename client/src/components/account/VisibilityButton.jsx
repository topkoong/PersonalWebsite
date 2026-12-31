import { useFetcher } from 'react-router';
import { useSession } from '../../hooks/useSession.js';

/**
 * Publishes a draft, or makes something a draft again, without leaving the page. `address` is
 * needed when the button is not on the page of the item itself.
 */
export function VisibilityButton({ item, address }) {
  const { user } = useSession();
  const fetcher = useFetcher();
  // Someone who is blocked can hide their work, but not publish it.
  if (item.removal || (item.isDraft && user?.block)) return null;
  const label = item.isDraft ? 'Publish' : 'Make it a draft';
  return (
    <fetcher.Form method="post" action={address ? `${address}/visibility` : 'visibility'}>
      <input type="hidden" name="isDraft" value={String(!item.isDraft)} />
      <button
        className="button"
        disabled={fetcher.state !== 'idle'}
        aria-label={address && `${label}: ${item.title}`}
      >
        {label}
      </button>
    </fetcher.Form>
  );
}
