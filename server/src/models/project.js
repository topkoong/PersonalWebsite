import mongoose, { Schema } from 'mongoose';

const projectSchema = new Schema({
  title: String,
  technology: String,
  description: String,
  creator: String,
  datePosted: { type: Date, default: Date.now },
  _user: { type: Schema.Types.ObjectId, ref: 'users' },
});

export const Project = mongoose.model('projects', projectSchema);
