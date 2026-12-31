import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';

const FORMS = {
  experience: {
    title: 'Add experience',
    fields: [
      ['Job title', 'title'],
      ['Company', 'company'],
      ['Location (optional)', 'location'],
    ],
  },
  education: {
    title: 'Add education',
    fields: [
      ['School', 'school'],
      ['Degree', 'degree'],
      ['Field of study', 'fieldOfStudy'],
    ],
  },
};

/** /account/experience/new and /account/education/new. `list` says which one. */
export function TimelineFormPage({ list }) {
  const { title, fields } = FORMS[list];
  return (
    <FormPage title={title} submitLabel={title} cancelTo="/account">
      {fields.map(([label, name]) => (
        <Field key={name} label={label} name={name} />
      ))}
      <Field label="From" name="startDate" type="date" />
      <Field label="To" name="endDate" type="date" hint="Leave empty if this is current" />
      <Field label="Description (optional)" name="description" as="textarea" rows={4} />
    </FormPage>
  );
}
