import { Form, Link, useActionData, useNavigation } from 'react-router';
import { Page } from '../layout/Page.jsx';

/** A page with one form. Problems the server finds come back in useActionData(). */
export function FormPage({ title, submitLabel, cancelTo, children }) {
  const problem = useActionData();
  const isSaving = useNavigation().state === 'submitting';
  return (
    <Page title={title} narrow>
      <Form method="post" className="form" noValidate>
        {problem && (
          <p className="form-problem" role="alert">
            {problem.message}
          </p>
        )}
        {children}
        <div className="actions">
          <button className="button button-primary" disabled={isSaving}>
            {isSaving ? 'Saving…' : submitLabel}
          </button>
          <Link className="button" to={cancelTo}>
            Cancel
          </Link>
        </div>
      </Form>
    </Page>
  );
}
