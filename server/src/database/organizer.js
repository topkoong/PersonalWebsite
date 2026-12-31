// npm run organizer                     lists the accounts
// npm run organizer -- <user id>        lets this account take down what others published
// npm run organizer -- <user id> --stop takes that right away again
import { fileURLToPath } from 'node:url';
import mongoose, { isValidObjectId } from 'mongoose';
import { loadConfig } from '../config/environment.js';
import { User } from '../models/User.js';

/** Changes who is an organizer. Returns the user, or null when there is no such account. */
export const setOrganizer = async (userId, isOrganizer) =>
  isValidObjectId(userId)
    ? User.findByIdAndUpdate(userId, { isOrganizer }, { returnDocument: 'after' })
    : null;

// Runs only when started as a command, not when imported by a test.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [userId, option] = process.argv.slice(2);
  await mongoose.connect(loadConfig().mongoUri);
  if (userId) {
    const user = await setOrganizer(userId, option !== '--stop');
    if (!user) throw new Error(`There is no account with the id ${userId}`);
    console.log(
      `${user.displayName} ${user.isOrganizer ? 'is now an organizer' : 'is no longer an organizer'}`
    );
  } else {
    for (const user of await User.find().sort({ createdAt: 1 })) {
      console.log(`${user.id}  ${user.displayName}${user.isOrganizer ? '  (organizer)' : ''}`);
    }
  }
  await mongoose.disconnect();
}
