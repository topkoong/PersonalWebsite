import { Form } from 'react-router';

export function DeleteButton({ action, question, label = 'Delete', name }) {
  const confirmFirst = event => {
    if (!window.confirm(question)) event.preventDefault();
  };
  return (
    <Form method="post" action={action} onSubmit={confirmFirst}>
      <button className="button button-danger" aria-label={name && `${label} ${name}`}>{label}</button>
    </Form>
  );
}
