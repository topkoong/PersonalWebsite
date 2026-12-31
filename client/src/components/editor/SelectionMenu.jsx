import { useState } from 'react';
import { BubbleMenu } from '@tiptap/react/menus';
import { Link } from 'lucide-react';
import { InlineInput } from './InlineInput.jsx';
import { ToolButton } from '../ToolButton.jsx';
import { ToolButtons } from './ToolButtons.jsx';
import { INLINE_TOOLS } from './tools.js';

/** When the menu appears: only above selected text or a selected picture. */
function shouldShow({ editor, element, state }) {
  const isInUse = editor.isFocused || element.contains(document.activeElement);
  const hasSelection = !state.selection.empty && !editor.isActive('codeBlock');
  return isInUse && hasSelection;
}

/** The menu above selected text, or a field to describe a selected picture. */
export function SelectionMenu({ editor, active }) {
  const [isEditingLink, setIsEditingLink] = useState(false);

  function saveLink(href) {
    const chain = editor.chain().focus().extendMarkRange('link');
    (href ? chain.setLink({ href }) : chain.unsetLink()).run();
    setIsEditingLink(false);
  }

  function cancelLink() {
    setIsEditingLink(false);
    editor.commands.focus();
  }

  return (
    <BubbleMenu
      editor={editor}
      className="selection-menu"
      shouldShow={shouldShow}
      options={{ placement: 'top-start', onHide: () => setIsEditingLink(false) }}
    >
      {active.image && (
        <InlineInput
          key={active.imageUrl}
          label="What the picture shows"
          placeholder="What the picture shows"
          defaultValue={active.imageAlt}
          onSave={alt => editor.chain().focus().updateAttributes('image', { alt }).run()}
          onCancel={() => editor.commands.focus()}
        />
      )}
      {!active.image && isEditingLink && (
        <InlineInput
          label="Link address"
          placeholder="https:// (empty removes the link)"
          defaultValue={active.linkUrl}
          onSave={saveLink}
          onCancel={cancelLink}
        />
      )}
      {!active.image && !isEditingLink && (
        <div className="tool-group">
          <ToolButtons tools={INLINE_TOOLS} editor={editor} active={active} />
          <ToolButton label="Link" Icon={Link} isOn={active.link} onClick={() => setIsEditingLink(true)} />
        </div>
      )}
    </BubbleMenu>
  );
}
