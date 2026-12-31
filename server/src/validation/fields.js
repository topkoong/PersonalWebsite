// Building blocks for the schemas. They check a value and also tidy it.
import { z } from 'zod';

const URL_MESSAGE = 'Enter a full address, starting with https://';

/** One line that can't be empty. `label` is the name of the field in the message. */
export const requiredText = label =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(200);

/** One line that may be empty. */
export const optionalText = z.string().trim().max(200).default('');

/** Several paragraphs, such as a description or a bio. */
export const longText = z.string('Description is required').trim().max(5000);

/** Only http and https, so a saved link can never run code when clicked. */
export const optionalUrl = z
  .union([z.literal(''), z.url({ protocol: /^https?$/, error: URL_MESSAGE })], URL_MESSAGE)
  .default('');

/** Arrives as "HTML, CSS" and is stored as ["HTML", "CSS"]. */
export const commaSeparatedList = message =>
  z
    .string(message)
    .transform(text =>
      text
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    )
    .refine(items => items.length > 0, message);

/** Forms send "true" as text. Without it, a draft stays a draft and a public post stays public. */
export const isDraft = z.union([z.boolean(), z.stringbool()], 'Choose published or draft');

/** An empty date field arrives as "". */
const emptyToNull = value => (value === '' || value === undefined ? null : value);

/** An object with a start date, and an end date that is null for "until now". */
export const withPeriod = shape =>
  z
    .object({
      ...shape,
      startDate: z.preprocess(value => value || undefined, z.coerce.date('Enter a start date')),
      endDate: z.preprocess(emptyToNull, z.coerce.date('Enter a valid date').nullable()),
      description: longText.default(''),
    })
    .refine(({ startDate, endDate }) => !endDate || endDate >= startDate, {
      path: ['endDate'],
      message: 'The end date is before the start date',
    });
