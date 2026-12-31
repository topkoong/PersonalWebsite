import { Link, useRouteError } from 'react-router';
import { Page } from '../components/Page.jsx';

export function ErrorPage() {
  const error = useRouteError();
  if (error?.status === 404) return <NotFound />;
  console.error(error);
  return (
    <Page title="Something went wrong" intro="The page couldn't load. Check your connection and try again.">
      <button className="button" onClick={() => window.location.reload()}>Try again</button>
    </Page>
  );
}

export const NotFound = () => (
  <Page title="Page not found" intro="This address doesn't lead anywhere. The page may have been deleted.">
    <Link className="button" to="/">Go to the home page</Link>
  </Page>
);
