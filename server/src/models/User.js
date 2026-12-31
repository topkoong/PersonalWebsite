import mongoose, { Schema } from 'mongoose';
import { publicJson, schemaOptions } from './schemaOptions.js';

/** An account, created the first time someone signs in. */
const userSchema = new Schema(
  {
    // Left out of every query unless asked for, so it never reaches the browser.
    googleId: { type: String, unique: true, sparse: true, select: false },
    displayName: { type: String, required: true },
    avatarUrl: { type: String, default: '' },
    isOrganizer: { type: Boolean, default: false }, // may take down what others published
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

userSchema.virtual('profile', { ref: 'Profile', localField: '_id', foreignField: 'user', justOne: true });

export const User = mongoose.model('User', userSchema);
