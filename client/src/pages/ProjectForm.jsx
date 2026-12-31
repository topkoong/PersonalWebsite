import { useLoaderData } from 'react-router';
import { Field, FormPage } from '../components/FormPage.jsx';
import { PictureField } from '../components/PictureField.jsx';

export function ProjectForm() {
  const project = useLoaderData();
  return (
    <FormPage
      title={project ? 'Edit project' : 'Add a project'}
      submitLabel={project ? 'Save changes' : 'Publish project'}
      cancelTo={project ? `/projects/${project._id}` : '/projects'}
    >
      <Field label="Title" name="title" defaultValue={project?.title} />
      <Field label="Built with" name="technology" hint="For example: React, Express, MongoDB" defaultValue={project?.technology} />
      <Field label="Description" name="description" as="textarea" rows={6} defaultValue={project?.description} />
      <PictureField image={project?.image} imageAlt={project?.imageAlt} />
    </FormPage>
  );
}
