import { Link, useLoaderData, useLocation } from 'react-router';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';
import { Page } from '../components/layout/Page.jsx';

/** /blog/:id/report, and the same for projects and events: a member says what is wrong. */
export function ReportPage() {
  const item = useLoaderData();
  const { pathname } = useLocation();
  return (
    <FormPage
      title={`Report "${item.title}"`}
      submitLabel="Send report"
      cancelTo={pathname.replace(/\/report$/, '')}
    >
      <p className="reading">
        Tell the organizers when something breaks the <Link to="/about">guidelines</Link>. They see your name.{' '}
        {item.authorName} doesn't.
      </p>
      <Field label="What is wrong with it?" name="reason" as="textarea" rows={4} maxLength={500} />
    </FormPage>
  );
}

/** Where a member arrives after sending a report. */
export function ReportedPage() {
  const { pathname } = useLocation();
  return (
    <Page title="Thank you" intro="An organizer will look at your report." narrow>
      <Link className="button" to={pathname.replace(/\/reported$/, '')}>
        Go back
      </Link>
    </Page>
  );
}
