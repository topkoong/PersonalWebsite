// Checks and cleans everything the API accepts. Unknown fields are dropped.
import { z } from 'zod';

const required = label =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(200);
const optional = z.string().trim().max(200).default('');
const longText = z.string().trim().max(5000).default('');

// Only http and https, so a saved link can never run code when clicked.
const optionalUrl = z
  .union([
    z.literal(''),
    z.url({ protocol: /^https?$/, error: 'Enter a full address, starting with https://' }),
  ], 'Enter a full address, starting with https://')
  .default('');

// Only pictures uploaded to this site.
const picture = {
  image: z.string().regex(/^(\/api\/images\/[a-f\d]{24})?$/, 'Choose a picture from your device').default(''),
  imageAlt: optional,
};

const startDate = z.coerce.date('Enter a start date');
const endDate = z.preprocess(
  value => (value === '' || value == null ? null : value),
  z.coerce.date('Enter a valid date').nullable()
);
const datedEntry = shape =>
  z
    .object({ ...shape, from: z.preprocess(v => v || undefined, startDate), to: endDate, description: longText })
    .refine(entry => !entry.to || entry.to >= entry.from, {
      path: ['to'],
      message: 'The end date is before the start date',
    })
    .transform(entry => ({ ...entry, current: entry.to === null }));

export const postSchema = z.object({
  title: required('Title'),
  tag: required('Tag'),
  body: z.string('Write something first').min(1, 'Write something first'),
  ...picture,
});

export const projectSchema = z.object({
  title: required('Title'),
  technology: required('Technologies'),
  description: z.string('Description is required').trim().min(1, 'Description is required').max(5000),
  ...picture,
});

export const profileSchema = z.object({
  handle: z
    .string('Handle is required')
    .trim()
    .regex(/^[\w-]{2,40}$/, 'Use 2 to 40 letters, numbers, dashes or underscores'),
  status: required('Status'),
  // Arrives as "HTML, CSS" and is stored as ["HTML", "CSS"].
  skills: z
    .string('Add at least one skill')
    .transform(text => text.split(',').map(skill => skill.trim()).filter(Boolean))
    .refine(skills => skills.length > 0, 'Add at least one skill'),
  company: optional,
  location: optional,
  website: optionalUrl,
  bio: longText,
  githubusername: z
    .string()
    .trim()
    .regex(/^[a-z\d-]{0,39}$/i, 'Enter only the username, not the full address')
    .default(''),
  social: z
    .object({
      twitter: optionalUrl,
      facebook: optionalUrl,
      linkedin: optionalUrl,
      instagram: optionalUrl,
    })
    .prefault({}),
});

export const experienceSchema = datedEntry({
  title: required('Job title'),
  company: required('Company'),
  location: optional,
});

export const educationSchema = datedEntry({
  school: required('School'),
  degree: required('Degree'),
  fieldofstudy: required('Field of study'),
});
