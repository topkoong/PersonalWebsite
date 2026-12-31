import { Form, Link, NavLink, Outlet, ScrollRestoration, useNavigation } from 'react-router';
import { person } from '../content.js';
import { useSession } from '../useSession.js';

const links = [
  ['/about', 'About'],
  ['/projects', 'Projects'],
  ['/blog', 'Blog'],
  ['/profiles', 'Profiles'],
  ['/resume', 'Resume'],
];

export function Layout() {
  const { user, loginUrl } = useSession();
  const loading = useNavigation().state !== 'idle';

  return (
    <div className="site" aria-busy={loading}>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <Link className="wordmark" to="/">Theeruttop</Link>
        <nav aria-label="Main">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to}>{label}</NavLink>
          ))}
          {user && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user && (
            <Form method="post" action="/sign-out">
              <button className="link-button">Sign out</button>
            </Form>
          )}
          {!user && loginUrl && <NavLink to="/sign-in">Sign in</NavLink>}
        </nav>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-footer">
        {person.firstName} {person.lastName}
      </footer>
      <ScrollRestoration />
    </div>
  );
}
