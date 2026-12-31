import { useLoaderData } from 'react-router';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';
import { toClockTime } from '../utils/format.js';

const OWN_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

/** /events/new and /events/:id/edit. For a new event the loader returns null. */
export function EventFormPage() {
  const event = useLoaderData();
  const timeZone = event?.timeZone ?? OWN_TIME_ZONE;
  const timeZones = [...new Set([timeZone, 'UTC', ...Intl.supportedValuesOf('timeZone')])];
  return (
    <FormPage
      title={event ? 'Edit event' : 'Add an event'}
      submitLabel={event ? 'Save changes' : 'Publish event'}
      cancelTo={event ? `/events/${event.id}` : '/events'}
      canSaveDraft={!event}
    >
      <Field label="Title" name="title" defaultValue={event?.title} />
      <Field
        label="Starts"
        name="startsAt"
        type="datetime-local"
        defaultValue={event && toClockTime(event.startsAt, timeZone)}
      />
      <Field
        label="Ends"
        name="endsAt"
        type="datetime-local"
        defaultValue={event && toClockTime(event.endsAt, timeZone)}
      />
      <Field label="Time zone" name="timeZone" as="select" hint="Where it happens" defaultValue={timeZone}>
        {timeZones.map(zone => (
          <option key={zone} value={zone}>
            {zone.replaceAll('_', ' ')}
          </option>
        ))}
      </Field>
      <Field label="Location" name="location" hint="An address, or Online" defaultValue={event?.location} />
      <Field
        label="Sign-up page (optional)"
        name="signUpUrl"
        type="url"
        placeholder="https://"
        defaultValue={event?.signUpUrl}
      />
      <Field
        label="Description"
        name="description"
        as="textarea"
        rows={6}
        defaultValue={event?.description}
      />
    </FormPage>
  );
}
