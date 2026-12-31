import { Field, FormPage } from '../components/FormPage.jsx';

const forms = {
  experience: {
    title: 'Add experience',
    fields: [['Job title', 'title'], ['Company', 'company'], ['Location (optional)', 'location']],
  },
  education: {
    title: 'Add education',
    fields: [['School', 'school'], ['Degree', 'degree'], ['Field of study', 'fieldofstudy']],
  },
};

export function EntryForm({ kind }) {
  const { title, fields } = forms[kind];
  return (
    <FormPage title={title} submitLabel={title} cancelTo="/dashboard">
      {fields.map(([label, name]) => <Field key={name} label={label} name={name} />)}
      <Field label="From" name="from" type="date" />
      <Field label="To" name="to" type="date" hint="Leave empty if this is current" />
      <Field label="Description (optional)" name="description" as="textarea" rows={4} />
    </FormPage>
  );
}
