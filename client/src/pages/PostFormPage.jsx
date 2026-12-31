import { useActionData, useLoaderData } from 'react-router';
import { CoverImageField } from '../components/forms/CoverImageField.jsx';
import { Field } from '../components/forms/Field.jsx';
import { FormPage } from '../components/forms/FormPage.jsx';
import { RichTextEditor } from '../components/editor/RichTextEditor.jsx';

/** /blog/new and /blog/:id/edit. For a new post the loader returns null. */
export function PostFormPage() {
  const post = useLoaderData();
  const bodyError = useActionData()?.fields?.body;
  return (
    <FormPage
      title={post ? 'Edit post' : 'Write a post'}
      submitLabel={post ? 'Save changes' : 'Publish post'}
      cancelTo={post ? `/blog/${post.id}` : '/blog'}
      canSaveDraft={!post}
    >
      <Field label="Title" name="title" defaultValue={post?.title} />
      <Field label="Tag" name="tag" defaultValue={post?.tag} hint="One word or two, such as Music" />
      <CoverImageField defaultUrl={post?.coverImageUrl} defaultAlt={post?.coverImageAlt} />
      <div className="field">
        <span className="label" id="body-label">
          Post
        </span>
        <RichTextEditor name="body" defaultValue={post?.body} labelledBy="body-label" />
        {bodyError && <p className="field-error">{bodyError}</p>}
      </div>
    </FormPage>
  );
}
