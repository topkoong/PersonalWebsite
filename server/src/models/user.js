import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema({
  googleId: String,
  displayName: String,
  image: String,
});

export const User = mongoose.model('users', userSchema);
