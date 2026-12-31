// Dates are stored as midnight UTC, so they are shown in UTC to keep the same day.
const formatter = options => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options });
const day = formatter({ year: 'numeric', month: 'long', day: 'numeric' });
const month = formatter({ year: 'numeric', month: 'short' });

export const formatDay = date => day.format(new Date(date));

export const formatRange = (from, to) =>
  `${month.format(new Date(from))} – ${to ? month.format(new Date(to)) : 'Present'}`;

// The first words of a post, without its formatting.
export function excerpt(html, length = 150) {
  const spaced = html.replace(/<\/(p|li|h\d|blockquote)>/g, ' $&');
  const parsed = new DOMParser().parseFromString(spaced, 'text/html');
  const text = parsed.body.textContent.replace(/\s+/g, ' ').trim();
  if (text.length <= length) return text;
  const cut = text.slice(0, length);
  return `${cut.slice(0, cut.lastIndexOf(' ')) || cut}…`;
}
