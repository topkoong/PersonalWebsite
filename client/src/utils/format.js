// Dates are stored as midnight UTC, so they are shown in UTC to keep the same day.
const formatter = options => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options });
const day = formatter({ year: 'numeric', month: 'long', day: 'numeric' });
const month = formatter({ year: 'numeric', month: 'short' });

/** "December 30, 2026" */
export const formatDay = date => day.format(new Date(date));

/** "Feb 2023 – Present" */
export const formatPeriod = ({ startDate, endDate }) =>
  `${month.format(new Date(startDate))} – ${endDate ? month.format(new Date(endDate)) : 'Present'}`;

/** The first words of a post, without its formatting. */
export function excerpt(html, length = 150) {
  const spaced = html.replace(/<\/(p|li|h\d|blockquote)>/g, ' $&');
  const parsed = new DOMParser().parseFromString(spaced, 'text/html');
  const text = parsed.body.textContent.replace(/\s+/g, ' ').trim();
  if (text.length <= length) return text;
  const cut = text.slice(0, length);
  const lastSpace = cut.lastIndexOf(' ');
  return `${lastSpace > 0 ? cut.slice(0, lastSpace) : cut}…`;
}

/** "Developer at Sample Studio, Bangkok" */
export function describeJob({ status, company, location }) {
  const job = company ? `${status} at ${company}` : status;
  return location ? `${job}, ${location}` : job;
}
