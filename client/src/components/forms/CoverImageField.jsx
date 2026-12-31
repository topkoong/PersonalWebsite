import { useId, useState } from 'react';
import { useActionData } from 'react-router';
import { IMAGE_TYPES, uploadImage } from '../../api/client.js';

const HINT = 'JPEG, PNG, WebP or GIF, up to 3 MB. A wide picture works best.';

/** Uploads the picture as soon as it is chosen. The form then sends only its address. */
export function CoverImageField({ defaultUrl = '', defaultAlt = '' }) {
  const id = useId();
  const [url, setUrl] = useState(defaultUrl);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const serverError = useActionData()?.fields?.coverImageUrl;
  const error = uploadError || serverError;

  async function handleFileChange(event) {
    const [file] = event.target.files;
    event.target.value = ''; // so that choosing the same file again still counts
    if (!file) return;
    setUploadError('');
    setIsUploading(true);
    try {
      setUrl(await uploadImage(file));
    } catch (problem) {
      setUploadError(problem.message);
    }
    setIsUploading(false);
  }

  return (
    <div className="field">
      <label htmlFor={id}>Picture (optional)</label>
      {url && <img className="picture-preview" src={url} alt="" />}
      <input
        id={id}
        type="file"
        accept={IMAGE_TYPES.join()}
        aria-describedby={`${id}-message`}
        onChange={handleFileChange}
      />
      <p id={`${id}-message`} className={error ? 'field-error' : 'field-hint'} role="status">
        {error || (isUploading ? 'Uploading…' : HINT)}
      </p>
      {url && (
        <>
          <label htmlFor={`${id}-alt`}>What the picture shows (optional)</label>
          <input id={`${id}-alt`} name="coverImageAlt" defaultValue={defaultAlt} />
          <div>
            <button type="button" className="button" onClick={() => setUrl('')}>
              Remove picture
            </button>
          </div>
        </>
      )}
      <input type="hidden" name="coverImageUrl" value={url} />
    </div>
  );
}
