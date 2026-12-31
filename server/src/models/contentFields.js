import { Schema } from 'mongoose';

/** The fields that posts and projects have in common. */
export const contentFields = {
  title: { type: String, required: true },
  coverImageUrl: { type: String, default: '' }, // such as /api/images/<id>
  coverImageAlt: { type: String, default: '' },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  authorName: { type: String, required: true }, // kept for when the account is gone
};
