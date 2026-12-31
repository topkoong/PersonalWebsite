import mongoose, { Schema } from 'mongoose';

const projectSchema = new Schema({
  title: String,
  technology: String,
  description: String,
  image: String, // the address of a picture, such as /api/images/<id>
  imageAlt: String,
  creator: String, // the owner's name, kept for when their account is gone
  datePosted: { type: Date, default: Date.now },
  _user: { type: Schema.Types.ObjectId, ref: 'users' },
});

export const Project = mongoose.model('projects', projectSchema);
