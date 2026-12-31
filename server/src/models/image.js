import mongoose, { Schema } from 'mongoose';

const imageSchema = new Schema({
  data: Buffer,
  type: String, // such as "image/webp"
  dateAdded: { type: Date, default: Date.now },
  _user: { type: Schema.Types.ObjectId, ref: 'users' },
});

export const Image = mongoose.model('images', imageSchema);
