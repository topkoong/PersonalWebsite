import { Page } from '../components/Page.jsx';
import { useSession } from '../useSession.js';

export function SignIn() {
  const { user, loginUrl } = useSession();
  const google = loginUrl === '/auth/google';
  return (
    <Page title="Sign in" intro="Sign in to write posts, add projects and keep your own profile." narrow>
      {user && <p>You're signed in as {user.displayName}.</p>}
      {!user && loginUrl && (
        // A normal link, because signing in happens on the server and not in this app.
        <a className="button button-primary" href={loginUrl}>
          {google ? 'Continue with Google' : 'Continue as the sample user'}
        </a>
      )}
      {!user && !loginUrl && <p className="empty">Sign-in isn't set up on this copy of the site.</p>}
    </Page>
  );
}
