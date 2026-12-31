import mongoose, { Schema } from 'mongoose';
import { contentFields, coverImageFields } from './contentFields.js';
import { schemaOptions } from './schemaOptions.js';

/** Something a person built. */
const projectSchema = new Schema(
  {
    ...contentFields,
    ...coverImageFields,
    technologies: [String],
    description: { type: String, required: true },
  },
  schemaOptions
);
// The same as for posts: a list of someone's own work is newest first.
projectSchema.index({ createdAt: -1 });

/** The `projects` collection. */
export const Project = mongoose.model('Project', projectSchema);
