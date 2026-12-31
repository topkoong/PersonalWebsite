import { Page } from '../components/layout/Page.jsx';
import { useSession } from '../hooks/useSession.js';

/** /sign-in: the ways to sign in that this copy of the site offers. */
export function SignInPage() {
  const { user, googleSignInUrl, sampleUsers } = useSession();
  return (
    <Page
      title="Sign in"
      intro="Sign in to publish posts, projects and events, and to have a profile that shows your work. Reading never needs an account."
      narrow
    >
      {user && <p>You're signed in as {user.displayName}.</p>}
      {/* Normal links, because signing in happens on the server and not in this app. */}
      {!user && googleSignInUrl && (
        <a className="button button-primary" href={googleSignInUrl}>
          Continue with Google
        </a>
      )}
      {!user && sampleUsers.length > 0 && (
        <section>
          <p>This copy of the site runs on your own computer, so you can also try it as a sample person.</p>
          <ul className="actions">
            {sampleUsers.map(({ id, displayName, signInUrl }) => (
              <li key={id}>
                <a className="button" href={signInUrl}>
                  Continue as {displayName}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!user && !googleSignInUrl && sampleUsers.length === 0 && (
        <p className="empty">Sign-in isn't set up on this copy of the site.</p>
      )}
    </Page>
  );
}
