import { z } from 'zod';

const MESSAGE = 'Say why, so that the author knows';

/** What an organizer sends to take something down. */
export const removalSchema = z.object({ reason: z.string(MESSAGE).trim().min(1, MESSAGE).max(500) });
