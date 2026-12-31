import { Page } from '../components/Page.jsx';
import { useSession } from '../useSession.js';

export function SignIn() {
  const { user, loginUrl, sampleUsers } = useSession();
  return (
    <Page title="Sign in" intro="You can read everything without an account. Sign in to publish posts and projects, and to keep a profile." narrow>
      {user && <p>You're signed in as {user.displayName}.</p>}
      {/* Normal links, because signing in happens on the server and not in this app. */}
      {!user && loginUrl === '/auth/google' && (
        <a className="button button-primary" href={loginUrl}>Continue with Google</a>
      )}
      {!user && sampleUsers.length > 0 && (
        <section>
          <p>This copy of the site runs on your own computer, so you can sign in as any sample person.</p>
          <ul className="actions">
            {sampleUsers.map(({ id, displayName }) => (
              <li key={id}><a className="button" href={`${loginUrl}/${id}`}>Continue as {displayName}</a></li>
            ))}
          </ul>
        </section>
      )}
      {!user && !loginUrl && <p className="empty">Sign-in isn't set up on this copy of the site.</p>}
    </Page>
  );
}
