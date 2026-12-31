import { z } from 'zod';

const reasonSchema = message => z.object({ reason: z.string(message).trim().min(1, message).max(500) });

/** What an organizer sends to take something down. */
export const removalSchema = reasonSchema('Say why, so that the author knows');

/** What an organizer sends to block someone. */
export const blockSchema = reasonSchema('Say why, so that they know');

/** What a member sends to report something. */
export const reportSchema = reasonSchema('Say what is wrong with it');
