import { useEffect } from 'react';
import { Form, Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { organizer, site } from '../../content.js';
import { useSession } from '../../hooks/useSession.js';

const MENU = [
  ['/blog', 'Blog'],
  ['/projects', 'Projects'],
  ['/events', 'Events'],
  ['/profiles', 'Members'],
  ['/about', 'About'],
];

// The server writes these for the address that was opened first.
const FIRST_PATH = window.location.pathname;
const FIRST_PAGE_TAGS = 'link[rel=canonical], meta[name=description], meta[name=robots], meta[property]';

/** The header and footer around every page. <Outlet /> is where the page itself goes. */
export function SiteLayout() {
  const { user } = useSession();
  const { pathname } = useLocation();
  // On the next page they would be wrong, and phones share the canonical address.
  useEffect(() => {
    if (pathname === FIRST_PATH) return;
    document.head.querySelectorAll(FIRST_PAGE_TAGS).forEach(tag => tag.remove());
  }, [pathname]);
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
            <NavLink className="tool" to="/account">
              My account
            </NavLink>
          )}
          {user?.isOrganizer && (
            <NavLink className="tool" to="/organizer">
              Organizer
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
            <NavLink key={to} to={to} viewTransition>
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
          Organized by <Link to="/about">{organizer.name}</Link>. Everything here belongs to the people who
          added it.
        </p>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
