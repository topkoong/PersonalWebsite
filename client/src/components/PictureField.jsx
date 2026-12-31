import { useId, useState } from 'react';
import { useActionData } from 'react-router';
import { uploadPicture } from '../api.js';

// Uploads the picture as soon as it is chosen. The form then sends only its address.
export function PictureField({ image = '', imageAlt = '' }) {
  const id = useId();
  const [url, setUrl] = useState(image);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState('');
  const rejected = useActionData()?.fields?.image;
  const message = problem || rejected;

  async function choose(event) {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    setProblem('');
    setUploading(true);
    try {
      setUrl(await uploadPicture(file));
    } catch (error) {
      setProblem(error.message);
    }
    setUploading(false);
  }

  return (
    <div className="field">
      <label htmlFor={id}>Picture (optional)</label>
      {url && <img className="picture-preview" src={url} alt="" />}
      <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/gif" aria-describedby={`${id}-message`} onChange={choose} />
      <p id={`${id}-message`} className={message ? 'field-error' : 'field-hint'} role="status">
        {message || (uploading ? 'Uploading…' : 'JPEG, PNG, WebP or GIF, up to 3 MB. A wide picture works best.')}
      </p>
      {url && (
        <>
          <label htmlFor={`${id}-alt`}>What the picture shows (optional)</label>
          <input id={`${id}-alt`} name="imageAlt" defaultValue={imageAlt} />
          <div><button type="button" className="button" onClick={() => setUrl('')}>Remove picture</button></div>
        </>
      )}
      <input type="hidden" name="image" value={url} />
    </div>
  );
}
