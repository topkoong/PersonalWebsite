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

/** "Tuesday, January 12, 6:00 – 8:00 PM GMT+9", on the clock of the place where it happens. */
export const formatEventTime = ({ startsAt, endsAt, timeZone }) =>
  new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).formatRange(new Date(startsAt), new Date(endsAt));

/** { month: "Jan", day: "12" }, for the large date in lists. */
export function eventDateParts({ startsAt, timeZone }) {
  const part = options =>
    new Intl.DateTimeFormat('en-US', { timeZone, ...options }).format(new Date(startsAt));
  return { month: part({ month: 'short' }), day: part({ day: 'numeric' }) };
}

/** The value a date and time field needs: "2027-01-12T18:00". */
export const toClockTime = (date, timeZone) =>
  // Swedish writes dates in this order.
  new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone })
    .format(new Date(date))
    .replace(' ', 'T');
