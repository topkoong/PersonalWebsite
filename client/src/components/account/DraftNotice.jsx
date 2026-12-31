/** Tells the author that nobody else sees this yet. */
export function DraftNotice({ item, kind }) {
  if (!item.isDraft) return null;
  return (
    <aside className="notice notice-quiet" aria-label="Draft">
      <p>
        <strong>This {kind} is a draft.</strong> Only you can see it.
      </p>
    </aside>
  );
}
