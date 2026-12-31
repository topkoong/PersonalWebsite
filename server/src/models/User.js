import mongoose, { Schema } from 'mongoose';
import { publicJson, schemaOptions } from './schemaOptions.js';

/** Set when an organizer blocks someone. They can still read, and delete what is theirs. */
const blockSchema = new Schema(
  {
    blockedAt: { type: Date, required: true },
    blockedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true }, // the blocked person sees this
  },
  { _id: false }
);

/** An account, created the first time someone signs in. */
const userSchema = new Schema(
  {
    // Left out of every query unless asked for, so it never reaches the browser.
    googleId: { type: String, unique: true, sparse: true, select: false },
    displayName: { type: String, required: true },
    avatarUrl: { type: String, default: '' },
    isOrganizer: { type: Boolean, default: false }, // may take down what others published
    block: blockSchema, // missing for everyone who is not blocked
  },
  {
    ...schemaOptions,
    toJSON: {
      ...publicJson,
      virtuals: ['profile'],
      // A populated profile becomes just its handle, which is all a link needs.
      transform(document, value) {
        const { profile, ...user } = publicJson.transform(document, value);
        return profile ? { ...user, handle: profile.handle } : user;
      },
    },
  }
);

// Not stored on the user. populate('profile') finds the profile whose `user` is this account.
userSchema.virtual('profile', { ref: 'Profile', localField: '_id', foreignField: 'user', justOne: true });

/** The `users` collection. */
export const User = mongoose.model('User', userSchema);
