// What the editor can do. Each extension adds one ability to Tiptap.
import FileHandler from '@tiptap/extension-file-handler';
import Image from '@tiptap/extension-image';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import StarterKit from '@tiptap/starter-kit';
import { IMAGE_TYPES } from '../../api/client.js';

/** `onImageFiles(editor, files, position)` is called when pictures are pasted or dropped. */
export const createExtensions = ({ onImageFiles }) => [
  // Paragraphs, bold, italic, lists, quotes, code, links, undo and so on.
  StarterKit.configure({
    heading: { levels: [2, 3] }, // level 1 is the post's title
    link: { openOnClick: false, defaultProtocol: 'https' },
  }),
  // Posts from 2018 hold their pictures inside the text, as base64.
  Image.configure({ allowBase64: true }),
  Placeholder.configure({ placeholder: 'Write your post. Select text to format it, or drop in a picture.' }),
  CharacterCount,
  FileHandler.configure({
    allowedMimeTypes: IMAGE_TYPES,
    onDrop: (editor, files, position) => onImageFiles(editor, files, position),
    // Text copied from a document can come with a picture of itself. Keep the text.
    onPaste: (editor, files, html) => !html && onImageFiles(editor, files),
  }),
];
