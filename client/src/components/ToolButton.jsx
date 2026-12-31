/** An icon button. `isOn` is left out for buttons that do something once, such as Undo. */
export const ToolButton = ({ label, Icon, isOn, ...buttonProps }) => (
  <button
    type="button"
    className="tool-button"
    title={label}
    aria-label={label}
    aria-pressed={isOn}
    {...buttonProps}
  >
    <Icon size={18} aria-hidden="true" />
  </button>
);
