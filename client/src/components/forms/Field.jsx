import { useActionData } from 'react-router';

/**
 * A label with an input, and below it a hint or the server's message for this field.
 * `as` changes the kind of input, such as "textarea" or "select".
 */
export function Field({ label, name, hint, as: Input = 'input', ...inputProps }) {
  const error = useActionData()?.fields?.[name];
  const message = error || hint;
  const messageId = `${name}-message`;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={error ? 'field-error' : 'field-hint'}>
          {message}
        </p>
      )}
    </div>
  );
}
