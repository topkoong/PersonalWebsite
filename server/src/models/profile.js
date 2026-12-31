import mongoose, { Schema } from 'mongoose';

const dates = {
  from: { type: Date, required: true },
  to: Date, // empty means "present"
  current: { type: Boolean, default: false },
  description: String,
};

const profileSchema = new Schema({
  _user: { type: Schema.Types.ObjectId, ref: 'users' },
  handle: { type: String, required: true, unique: true },
  status: { type: String, required: true },
  skills: { type: [String], required: true },
  company: String,
  website: String,
  location: String,
  bio: String,
  githubusername: String,
  experience: [
    {
      title: { type: String, required: true },
      company: { type: String, required: true },
      location: String,
      ...dates,
    },
  ],
  education: [
    {
      school: { type: String, required: true },
      degree: { type: String, required: true },
      fieldofstudy: { type: String, required: true },
      ...dates,
    },
  ],
  social: { twitter: String, facebook: String, linkedin: String, instagram: String },
  date: { type: Date, default: Date.now },
});

export const Profile = mongoose.model('profile', profileSchema, 'profiles');
