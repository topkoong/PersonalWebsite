// The formatting buttons. `name` is Tiptap's name for the formatting, and `run`
// switches it on or off.
import {
  Bold,
  Code,
  CodeXml,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  Underline,
} from 'lucide-react';

/** Formatting for some words. In the toolbar, and in the menu above selected text. */
export const INLINE_TOOLS = [
  { id: 'bold', name: 'bold', label: 'Bold', Icon: Bold, run: chain => chain.toggleBold() },
  { id: 'italic', name: 'italic', label: 'Italic', Icon: Italic, run: chain => chain.toggleItalic() },
  {
    id: 'underline',
    name: 'underline',
    label: 'Underline',
    Icon: Underline,
    run: chain => chain.toggleUnderline(),
  },
  {
    id: 'strike',
    name: 'strike',
    label: 'Strikethrough',
    Icon: Strikethrough,
    run: chain => chain.toggleStrike(),
  },
  { id: 'code', name: 'code', label: 'Inline code', Icon: Code, run: chain => chain.toggleCode() },
];

/** Both sizes of heading are the same tool with a different level. */
const heading = (level, Icon, label) => ({
  id: `heading${level}`,
  name: 'heading',
  attributes: { level },
  label,
  Icon,
  run: chain => chain.toggleHeading({ level }),
});

/** Formatting for whole paragraphs. */
export const BLOCK_TOOLS = [
  heading(2, Heading2, 'Heading'),
  heading(3, Heading3, 'Small heading'),
  {
    id: 'bulletList',
    name: 'bulletList',
    label: 'Bulleted list',
    Icon: List,
    run: chain => chain.toggleBulletList(),
  },
  {
    id: 'orderedList',
    name: 'orderedList',
    label: 'Numbered list',
    Icon: ListOrdered,
    run: chain => chain.toggleOrderedList(),
  },
  {
    id: 'blockquote',
    name: 'blockquote',
    label: 'Quote',
    Icon: Quote,
    run: chain => chain.toggleBlockquote(),
  },
  {
    id: 'codeBlock',
    name: 'codeBlock',
    label: 'Code block',
    Icon: CodeXml,
    run: chain => chain.toggleCodeBlock(),
  },
];

/** Which tools are on where the cursor is, such as { bold: true, italic: false }. */
export const activeTools = editor =>
  Object.fromEntries(
    [...INLINE_TOOLS, ...BLOCK_TOOLS].map(({ id, name, attributes }) => [
      id,
      editor.isActive(name, attributes),
    ])
  );
