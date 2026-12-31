// Building blocks for the schemas. They check a value and also tidy it.
import { z } from 'zod';

const URL_MESSAGE = 'Enter a full address, starting with https://';

export const requiredText = label =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(200);
export const optionalText = z.string().trim().max(200).default('');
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
