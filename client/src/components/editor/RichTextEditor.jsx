import { useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { uploadImage } from '../../api/client.js';
import { EditorToolbar } from './EditorToolbar.jsx';
import { createExtensions } from './extensions.js';
import { SelectionMenu } from './SelectionMenu.jsx';
import { activeTools } from './tools.js';

/** What the toolbar and menu need to know. They only redraw when one of these changes. */
const readEditorState = ({ editor }) => ({
  ...activeTools(editor),
  link: editor.isActive('link'),
  linkUrl: editor.getAttributes('link').href ?? '',
  image: editor.isActive('image'),
  imageUrl: editor.getAttributes('image').src,
  imageAlt: editor.getAttributes('image').alt ?? '',
  canUndo: editor.can().undo(),
  canRedo: editor.can().redo(),
  words: editor.storage.characterCount.words(),
});

/**
 * The editor for posts, built on Tiptap. It keeps the text as HTML in a hidden
 * input, so it is sent with the rest of the form.
 */
export function RichTextEditor({ name, defaultValue = '', labelledBy }) {
  const [html, setHtml] = useState(defaultValue);
  const [uploadError, setUploadError] = useState('');

  const editor = useEditor({
    extensions: createExtensions({ onImageFiles: insertImages }),
    content: defaultValue,
    editorProps: {
      attributes: {
        class: 'prose',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelledBy,
      },
    },
    onUpdate: ({ editor: updated }) => setHtml(updated.isEmpty ? '' : updated.getHTML()),
  });
  const active = useEditorState({ editor, selector: readEditorState });

  async function insertImages(target, files, position = target.state.selection.to) {
    setUploadError('');
    try {
      const urls = await Promise.all(files.map(uploadImage));
      const images = urls.map(src => ({ type: 'image', attrs: { src, alt: '' } }));
      target.chain().focus().insertContentAt(position, images).run();
    } catch (error) {
      setUploadError(error.message);
    }
  }

  return (
    <div className="editor">
      <EditorToolbar editor={editor} active={active} onImageFiles={insertImages} />
      <SelectionMenu editor={editor} active={active} />
      <EditorContent editor={editor} />
      {uploadError && (
        <p className="field-error" role="alert">
          {uploadError}
        </p>
      )}
      <p className="editor-count">{active.words === 1 ? '1 word' : `${active.words} words`}</p>
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
