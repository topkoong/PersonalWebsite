import mongoose, { Schema } from 'mongoose';
import { contentFields, coverImageFields } from './contentFields.js';
import { schemaOptions } from './schemaOptions.js';

/** An article on the blog. */
const postSchema = new Schema(
  {
    ...contentFields,
    ...coverImageFields,
    tag: { type: String, required: true },
    body: { type: String, required: true }, // HTML from the editor. The client cleans it before showing it.
  },
  schemaOptions
);
// Your own work is listed newest first. An index saves the database from sorting all posts.
postSchema.index({ createdAt: -1 });

/** The `posts` collection. */
export const Post = mongoose.model('Post', postSchema);
