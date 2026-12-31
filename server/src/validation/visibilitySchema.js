import { z } from 'zod';
import { isDraft } from './fields.js';

/** What an author sends to publish something, or to make it a draft again. */
export const visibilitySchema = z.object({ isDraft });
