import mongoose, { Schema } from 'mongoose';
import { contentFields } from './contentFields.js';
import { schemaOptions } from './schemaOptions.js';

/** Something a person built. */
const projectSchema = new Schema(
  {
    ...contentFields,
    technologies: [String],
    description: { type: String, required: true },
  },
  schemaOptions
);
projectSchema.index({ createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
