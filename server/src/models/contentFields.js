import { Schema } from 'mongoose';

/** The fields that posts, projects and events have in common. */
export const contentFields = {
  title: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  authorName: { type: String, required: true }, // kept for when the account is gone
};

/** The picture at the top of a post or project. */
export const coverImageFields = {
  coverImageUrl: { type: String, default: '' }, // such as /api/images/<id>
  coverImageAlt: { type: String, default: '' },
};
