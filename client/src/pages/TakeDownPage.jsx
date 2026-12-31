import { useLoaderData, useLocation } from 'react-router';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';

/** /blog/:id/take-down, and the same for projects and events: an organizer says why. */
export function TakeDownPage() {
  const item = useLoaderData();
  const { pathname } = useLocation();
  return (
    <FormPage
      title={`Take down "${item.title}"`}
      submitLabel="Take down"
      cancelTo={pathname.replace(/\/take-down$/, '')}
    >
      <p className="reading">
        Nobody but {item.authorName} and the organizers will see it. Nothing is deleted, so you can put it
        back at any time.
      </p>
      <Field
        label="Reason"
        name="reason"
        as="textarea"
        rows={4}
        maxLength={500}
        hint={`${item.authorName} will see this.`}
      />
    </FormPage>
  );
}
