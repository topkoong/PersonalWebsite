// What the API accepts for posts and projects. Unknown fields are dropped.
import { z } from 'zod';
import { commaSeparatedList, longText, optionalText, requiredText } from './fields.js';

const coverImage = {
  // Only pictures uploaded to this site.
  coverImageUrl: z
    .string()
    .regex(/^(\/api\/images\/[a-f\d]{24})?$/, 'Choose a picture from your device')
    .default(''),
  coverImageAlt: optionalText,
};

export const postSchema = z.object({
  title: requiredText('Title'),
  tag: requiredText('Tag'),
  body: z.string('Write something first').min(1, 'Write something first'),
  ...coverImage,
});

export const projectSchema = z.object({
  title: requiredText('Title'),
  technologies: commaSeparatedList('Add at least one technology'),
  description: longText.min(1, 'Description is required'),
  ...coverImage,
});
