import { Form, Link, NavLink, Outlet, ScrollRestoration, useNavigation } from 'react-router';
import { person, site } from '../../content.js';
import { useSession } from '../../hooks/useSession.js';

const MENU = [
  ['/blog', 'Blog'],
  ['/projects', 'Projects'],
  ['/profiles', 'People'],
  ['/about', 'About'],
  ['/resume', 'Resume'],
];

/** The header and footer around every page. <Outlet /> is where the page itself goes. */
export function SiteLayout() {
  const { user } = useSession();
  const isLoading = useNavigation().state !== 'idle';

  return (
    <div className="site" aria-busy={isLoading}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="wordmark" to="/">
          {site.name}
        </Link>
        <div className="site-tools">
          {/* Without an account, this leads to the sign-in page first. */}
          <Link className="tool tool-primary" to="/blog/new">
            Write a post
          </Link>
          {user && (
            <NavLink className="tool" to="/dashboard">
              Dashboard
            </NavLink>
          )}
          {user && (
            <Form method="post" action="/sign-out">
              <button className="tool">Sign out</button>
            </Form>
          )}
          {!user && (
            <NavLink className="tool" to="/sign-in">
              Sign in
            </NavLink>
          )}
        </div>
        <nav aria-label="Main">
          {MENU.map(([to, label]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <p className="wordmark" aria-hidden="true">
          {site.name}
        </p>
        <p>
          Run by{' '}
          <Link to="/about">
            {person.firstName} {person.lastName}
          </Link>
          . Posts and projects belong to the people who added them.
        </p>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
