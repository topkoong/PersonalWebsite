import { useActionData, useLoaderData } from 'react-router';
import { Field, FormPage } from '../components/FormPage.jsx';
import { PictureField } from '../components/PictureField.jsx';
import { RichTextEditor } from '../components/RichTextEditor.jsx';

// Used for new posts, where the loader returns null, and for editing.
export function PostForm() {
  const post = useLoaderData();
  const bodyError = useActionData()?.fields?.body;
  return (
    <FormPage
      title={post ? 'Edit post' : 'Write a post'}
      submitLabel={post ? 'Save changes' : 'Publish post'}
      cancelTo={post ? `/blog/${post._id}` : '/blog'}
    >
      <Field label="Title" name="title" defaultValue={post?.title} />
      <Field label="Tag" name="tag" defaultValue={post?.tag} hint="One word or two, such as Music" />
      <PictureField image={post?.image} imageAlt={post?.imageAlt} />
      <div className="field">
        <span className="label" id="body-label">Post</span>
        <RichTextEditor name="body" defaultValue={post?.body} labelledBy="body-label" />
        {bodyError && <p className="field-error">{bodyError}</p>}
      </div>
    </FormPage>
  );
}
