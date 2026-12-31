import { ToolButton } from '../ToolButton.jsx';

/** One button for each tool in tools.js. */
export const ToolButtons = ({ tools, editor, active }) =>
  tools.map(({ id, label, Icon, run }) => (
    <ToolButton
      key={id}
      label={label}
      Icon={Icon}
      isOn={active[id]}
      onClick={() => run(editor.chain().focus()).run()}
    />
  ));
