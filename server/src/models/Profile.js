import mongoose, { Schema } from 'mongoose';
import { publicJson, schemaOptions } from './schemaOptions.js';

// When a job or school started and ended.
const period = {
  startDate: { type: Date, required: true },
  endDate: { type: Date, default: null }, // null means "until now"
  description: { type: String, default: '' },
};

// One job.
const experienceSchema = new Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: '' },
    ...period,
  },
  { toJSON: publicJson }
);

// One school or degree.
const educationSchema = new Schema(
  {
    school: { type: String, required: true },
    degree: { type: String, required: true },
    fieldOfStudy: { type: String, required: true },
    ...period,
  },
  { toJSON: publicJson }
);

/** What a person tells about themselves. Optional, and at most one per user. */
const profileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, sparse: true },
    handle: { type: String, required: true, unique: true }, // the end of the profile's address
    status: { type: String, required: true }, // such as "Developer"
    skills: [String],
    company: String,
    location: String,
    websiteUrl: String,
    bio: String,
    githubUsername: String,
    socialLinks: { twitter: String, facebook: String, linkedin: String, instagram: String },
    experience: [experienceSchema],
    education: [educationSchema],
  },
  schemaOptions
);

/** The `profiles` collection. */
export const Profile = mongoose.model('Profile', profileSchema);
