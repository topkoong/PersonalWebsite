import { Link, useRouteError } from 'react-router';
import { Page } from '../components/layout/Page.jsx';

/** Shown instead of a page when loading or saving it failed. */
export function ErrorPage() {
  const error = useRouteError();
  if (error?.status === 404) return <NotFoundPage />;
  console.error(error);
  return (
    <Page title="Something went wrong" intro="The page couldn't load. Check your connection and try again.">
      <button className="button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </Page>
  );
}

/** For every address that is not in routes.jsx. */
export const NotFoundPage = () => (
  <Page title="Page not found" intro="This address doesn't lead anywhere. Its author may have deleted it.">
    <Link className="button" to="/">
      Go to the home page
    </Link>
  </Page>
);
