import { useLoaderData } from 'react-router';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';

/** /profiles/:id/block: an organizer stops someone from publishing, and says why. */
export function BlockPage() {
  const { user } = useLoaderData();
  return (
    <FormPage title={`Block ${user.displayName}`} submitLabel="Block" cancelTo={`/profiles/${user.id}`}>
      <p className="reading">
        {user.displayName} can still read, and delete their own work, but can't publish, edit or report
        anything. What they published stays, so take that down separately. You can unblock them at any time.
      </p>
      <Field
        label="Reason"
        name="reason"
        as="textarea"
        rows={4}
        maxLength={500}
        hint={`${user.displayName} will see this.`}
      />
    </FormPage>
  );
}
