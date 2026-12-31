import { useRef } from 'react';
import { ImagePlus, Minus, Redo2, Undo2 } from 'lucide-react';
import { IMAGE_TYPES } from '../../api/client.js';
import { ToolButton } from '../ToolButton.jsx';
import { ToolButtons } from './ToolButtons.jsx';
import { BLOCK_TOOLS, INLINE_TOOLS } from './tools.js';

/** The buttons above the text. They stay in view while a long post scrolls. */
export function EditorToolbar({ editor, active, onImageFiles }) {
  const fileInput = useRef(null);

  function handleFileChange(event) {
    onImageFiles(editor, [...event.target.files]);
    event.target.value = '';
  }

  return (
    // Clicking a button must not take the cursor out of the text.
    <div
      className="editor-toolbar"
      role="group"
      aria-label="Formatting"
      onMouseDown={event => event.preventDefault()}
    >
      <div className="tool-group">
        <ToolButton
          label="Undo"
          Icon={Undo2}
          disabled={!active.canUndo}
          onClick={() => editor.chain().focus().undo().run()}
        />
        <ToolButton
          label="Redo"
          Icon={Redo2}
          disabled={!active.canRedo}
          onClick={() => editor.chain().focus().redo().run()}
        />
      </div>
      <div className="tool-group">
        <ToolButtons tools={BLOCK_TOOLS} editor={editor} active={active} />
      </div>
      <div className="tool-group">
        <ToolButtons tools={INLINE_TOOLS} editor={editor} active={active} />
      </div>
      <div className="tool-group">
        <ToolButton label="Picture" Icon={ImagePlus} onClick={() => fileInput.current.click()} />
        <ToolButton
          label="Dividing line"
          Icon={Minus}
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        />
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_TYPES.join()}
          aria-label="Add a picture to the text"
          hidden
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
}
