import { useState } from 'react';

/**
 * One line to fill in inside the selection menu. It is not a <form>, because it
 * sits inside the post's form, and HTML doesn't allow a form in a form.
 */
export function InlineInput({ label, defaultValue, placeholder, onSave, onCancel }) {
  const [value, setValue] = useState(defaultValue);

  function handleKeyDown(event) {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    if (event.key === 'Enter') onSave(value.trim());
    else onCancel();
  }

  return (
    <div className="inline-input">
      <input
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={event => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus
      />
      <button type="button" onClick={() => onSave(value.trim())}>
        Save
      </button>
    </div>
  );
}
