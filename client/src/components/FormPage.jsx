import { Form, Link, useActionData, useNavigation } from 'react-router';
import { Page } from './Page.jsx';

// A page with one form. Problems the server finds come back in useActionData.
export function FormPage({ title, intro, submitLabel, cancelTo, children }) {
  const problem = useActionData();
  const saving = useNavigation().state === 'submitting';
  return (
    <Page title={title} intro={intro} narrow>
      <Form method="post" className="form" noValidate>
        {problem && <p className="form-problem" role="alert">{problem.message}</p>}
        {children}
        <div className="actions">
          <button className="button button-primary" disabled={saving}>
            {saving ? 'Saving…' : submitLabel}
          </button>
          <Link className="button" to={cancelTo}>Cancel</Link>
        </div>
      </Form>
    </Page>
  );
}

export function Field({ label, name, hint, as: Input = 'input', ...inputProps }) {
  const error = useActionData()?.fields?.[name];
  const messageId = `${name}-message`;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        {...inputProps}
      />
      {(error || hint) && (
        <p id={messageId} className={error ? 'field-error' : 'field-hint'}>{error || hint}</p>
      )}
    </div>
  );
}
