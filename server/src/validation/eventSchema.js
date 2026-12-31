// What the API accepts for an event. Unknown fields are dropped.
import { z } from 'zod';
import { isDraft, longText, optionalUrl, requiredText } from './fields.js';

const TIME_ZONES = new Set([...Intl.supportedValuesOf('timeZone'), 'UTC']);

/** What a date and time field sends: the time on the clock, without a time zone. */
const clockTime = message => z.string(message).refine(isClockTime, message);

/** Whether it is written like 2027-01-20T18:30, and that day exists. */
function isClockTime(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  try {
    Temporal.PlainDateTime.from(value); // refuses February 31
    return true;
  } catch {
    return false;
  }
}

/** "18:30 in Bangkok" as the moment it is everywhere. */
const toMoment = (time, timeZone) =>
  new Date(Temporal.PlainDateTime.from(time).toZonedDateTime(timeZone).epochMilliseconds);

/** An event. It must end after it starts, and is saved as exact moments. */
export const eventSchema = z
  .object({
    title: requiredText('Title'),
    startsAt: clockTime('Enter when it starts'),
    endsAt: clockTime('Enter when it ends'),
    timeZone: z.string('Choose a time zone').refine(zone => TIME_ZONES.has(zone), 'Choose a time zone'),
    location: requiredText('Location'),
    signUpUrl: optionalUrl,
    description: longText.min(1, 'Description is required'),
    isDraft: isDraft.optional(),
  })
  // These are text like 2027-01-20T18:30, so comparing them compares the times.
  .refine(({ startsAt, endsAt }) => endsAt > startsAt, {
    path: ['endsAt'],
    message: 'The end is before the start',
  })
  .transform(({ startsAt, endsAt, ...event }) => ({
    ...event,
    startsAt: toMoment(startsAt, event.timeZone),
    endsAt: toMoment(endsAt, event.timeZone),
  }));
