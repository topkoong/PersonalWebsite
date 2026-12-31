import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { InlineInput } from '../src/components/editor/InlineInput.jsx';
import { RichTextEditor } from '../src/components/editor/RichTextEditor.jsx';
import { fakeServer } from './helpers.jsx';

function openEditor(defaultValue = '<p>Hello</p>') {
  const { container } = render(<RichTextEditor name="body" defaultValue={defaultValue} />);
  const html = () => container.querySelector('input[name="body"]').value;
  return { user: userEvent.setup(), html };
}

test.each([
  ['Heading', '<h2>Hello</h2>'],
  ['Small heading', '<h3>Hello</h3>'],
  ['Bulleted list', '<ul><li><p>Hello</p></li></ul>'],
  ['Numbered list', '<ol><li><p>Hello</p></li></ol>'],
  ['Quote', '<blockquote><p>Hello</p></blockquote>'],
  ['Code block', '<pre><code>Hello</code></pre>'],
])('%s changes the paragraph, and can be undone and redone', async (label, expected) => {
  const { user, html } = openEditor();
  await user.click(screen.getByRole('button', { name: label }));
  expect(html()).toContain(expected);
  await user.click(screen.getByRole('button', { name: 'Undo' }));
  expect(html()).toMatch(/^<p>Hello<\/p>/);
  await user.click(screen.getByRole('button', { name: 'Redo' }));
  expect(html()).toContain(expected);
});

test.each(['Bold', 'Italic', 'Underline', 'Strikethrough', 'Inline code'])(
  '%s switches on and off',
  async label => {
    const { user } = openEditor();
    const button = screen.getByRole('button', { name: label });
    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'true'));
    await user.click(button);
    await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'));
  }
);

test('a dividing line can be added', async () => {
  const { user, html } = openEditor();
  await user.click(screen.getByRole('button', { name: 'Dividing line' }));
  expect(html()).toContain('<hr>');
});

test('a picture the server refuses shows why', async () => {
  fakeServer({ 'POST /images': { status: 401, body: { message: 'Please sign in first' } } });
  const { user, html } = openEditor();
  const file = new File(['x'], 'x.png', { type: 'image/png' });
  await user.upload(screen.getByLabelText('Add a picture to the text'), file);
  expect(await screen.findByRole('alert')).toHaveTextContent('Please sign in first');
  expect(html()).toBe('<p>Hello</p>');
});

test('the small field saves with Enter or its button, and closes with Escape', async () => {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  const user = userEvent.setup();
  render(<InlineInput label="Link address" defaultValue="" onSave={onSave} onCancel={onCancel} />);
  await user.type(screen.getByLabelText('Link address'), ' https://example.com {Enter}');
  expect(onSave).toHaveBeenCalledWith('https://example.com');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(onSave).toHaveBeenCalledTimes(2);
  await user.keyboard('{Escape}');
  await user.type(screen.getByLabelText('Link address'), '{Escape}');
  expect(onCancel).toHaveBeenCalled();
});
