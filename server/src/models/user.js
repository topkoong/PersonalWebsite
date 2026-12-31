import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema(
  {
    googleId: String,
    displayName: String,
    image: String,
  },
  { toJSON: { virtuals: true } }
);

// Lets a post or project link to the profile of the person who added it.
userSchema.virtual('profile', { ref: 'profile', localField: '_id', foreignField: '_user', justOne: true });

export const User = mongoose.model('users', userSchema);
