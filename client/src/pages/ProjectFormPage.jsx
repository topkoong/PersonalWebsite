import { useLoaderData } from 'react-router';
import { CoverImageField } from '../components/forms/CoverImageField.jsx';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';

/** /projects/new and /projects/:id/edit. For a new project the loader returns null. */
export function ProjectFormPage() {
  const project = useLoaderData();
  return (
    <FormPage
      title={project ? 'Edit project' : 'Add a project'}
      submitLabel={project ? 'Save changes' : 'Publish project'}
      cancelTo={project ? `/projects/${project.id}` : '/projects'}
      canSaveDraft={!project}
    >
      <Field label="Title" name="title" defaultValue={project?.title} />
      <Field
        label="Built with"
        name="technologies"
        hint="Separate them with commas, such as React, Express"
        defaultValue={project?.technologies.join(', ')}
      />
      <Field
        label="Description"
        name="description"
        as="textarea"
        rows={6}
        defaultValue={project?.description}
      />
      <CoverImageField defaultUrl={project?.coverImageUrl} defaultAlt={project?.coverImageAlt} />
    </FormPage>
  );
}
