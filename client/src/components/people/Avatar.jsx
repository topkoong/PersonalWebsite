/** A round picture of a person, or the first letter of their name. */
export function Avatar({ user }) {
  if (user?.avatarUrl) {
    return <img className="avatar" src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />;
  }
  return (
    <span className="avatar" aria-hidden="true">
      {user?.displayName?.[0] ?? '?'}
    </span>
  );
}
