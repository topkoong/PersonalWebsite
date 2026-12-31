// What the API accepts for a profile and its timeline. Unknown fields are dropped.
import { z } from 'zod';
import {
  commaSeparatedList,
  longText,
  optionalText,
  optionalUrl,
  requiredText,
  withPeriod,
} from './fields.js';

/** A profile. The handle is part of an address, so it has few allowed characters. */
export const profileSchema = z.object({
  handle: z
    .string('Handle is required')
    .trim()
    .regex(/^[\w-]{2,40}$/, 'Use 2 to 40 letters, numbers, dashes or underscores'),
  status: requiredText('Status'),
  skills: commaSeparatedList('Add at least one skill'),
  company: optionalText,
  location: optionalText,
  websiteUrl: optionalUrl,
  bio: longText.default(''),
  githubUsername: z
    .string()
    .trim()
    .regex(/^[a-z\d-]{0,39}$/i, 'Enter only the username, not the full address')
    .default(''),
  socialLinks: z
    .object({
      twitter: optionalUrl,
      facebook: optionalUrl,
      linkedin: optionalUrl,
      instagram: optionalUrl,
    })
    .prefault({}),
});

/** One job. */
export const experienceSchema = withPeriod({
  title: requiredText('Job title'),
  company: requiredText('Company'),
  location: optionalText,
});

/** One school or degree. */
export const educationSchema = withPeriod({
  school: requiredText('School'),
  degree: requiredText('Degree'),
  fieldOfStudy: requiredText('Field of study'),
});
