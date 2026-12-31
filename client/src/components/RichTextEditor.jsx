import { useRef, useState } from 'react';
import Image from '@tiptap/extension-image';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { uploadPicture } from '../api.js';

const extensions = [
  StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } }),
  // Posts from 2018 hold their pictures inside the text.
  Image.configure({ allowBase64: true }),
];

const tools = [
  ['Heading', 'heading', chain => chain.toggleHeading({ level: 2 })],
  ['Bold', 'bold', chain => chain.toggleBold()],
  ['Italic', 'italic', chain => chain.toggleItalic()],
  ['Underline', 'underline', chain => chain.toggleUnderline()],
  ['Strike', 'strike', chain => chain.toggleStrike()],
  ['Bullets', 'bulletList', chain => chain.toggleBulletList()],
  ['Numbers', 'orderedList', chain => chain.toggleOrderedList()],
  ['Quote', 'blockquote', chain => chain.toggleBlockquote()],
  ['Code', 'codeBlock', chain => chain.toggleCodeBlock()],
];

// Keeps the post's HTML in a hidden input, so it is sent with the rest of the form.
export function RichTextEditor({ name, defaultValue = '', labelledBy }) {
  const [html, setHtml] = useState(defaultValue);
  const [imageProblem, setImageProblem] = useState('');
  const fileInput = useRef(null);
  const editor = useEditor({
    extensions,
    content: defaultValue,
    editorProps: {
      attributes: { class: 'prose', role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelledBy },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? '' : editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      Object.fromEntries([...tools.map(([, type]) => type), 'link'].map(type => [type, editor.isActive(type)])),
  });

  function editLink() {
    const url = window.prompt('Link address (leave empty to remove)', editor.getAttributes('link').href ?? 'https://');
    if (url === null) return;
    const chain = editor.chain().focus().extendMarkRange('link');
    (url.trim() ? chain.setLink({ href: url.trim() }) : chain.unsetLink()).run();
  }

  async function addImage(event) {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    setImageProblem('');
    try {
      const src = await uploadPicture(file);
      editor.chain().focus().setImage({ src, alt: '' }).run();
    } catch (error) {
      setImageProblem(error.message);
    }
  }

  return (
    <div className="editor">
      <div
        className="editor-tools"
        role="toolbar"
        aria-label="Formatting"
        // Clicking a tool must not take the cursor out of the text.
        onMouseDown={event => event.preventDefault()}
      >
        {tools.map(([label, type, toggle]) => (
          <button key={type} type="button" aria-pressed={active[type]} onClick={() => toggle(editor.chain().focus()).run()}>
            {label}
          </button>
        ))}
        <button type="button" aria-pressed={active.link} onClick={editLink}>Link</button>
        <button type="button" onClick={() => fileInput.current.click()}>Image</button>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={addImage} />
      </div>
      <EditorContent editor={editor} />
      {imageProblem && <p className="field-error" role="alert">{imageProblem}</p>}
      <input type="hidden" name={name} value={html} />
    </div>
  );
}
