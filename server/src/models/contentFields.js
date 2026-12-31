import { Schema } from 'mongoose';

/** Set when an organizer takes something down. Nothing is deleted, so it can be put back. */
const removalSchema = new Schema(
  {
    removedAt: { type: Date, required: true },
    removedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true }, // the author sees this
  },
  { _id: false }
);

/** The fields that posts, projects and events have in common. */
export const contentFields = {
  title: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  authorName: { type: String, required: true }, // kept for when the account is gone
  removal: removalSchema, // missing on everything that is public
};

/** The picture at the top of a post or project. */
export const coverImageFields = {
  coverImageUrl: { type: String, default: '' }, // such as /api/images/<id>
  coverImageAlt: { type: String, default: '' },
};
