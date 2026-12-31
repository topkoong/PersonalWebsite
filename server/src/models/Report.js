import mongoose, { Schema } from 'mongoose';
import { schemaOptions } from './schemaOptions.js';

/** A member telling the organizers about a post, project or event. */
const reportSchema = new Schema(
  {
    kind: { type: String, enum: ['Post', 'Project', 'Event'], required: true }, // which model `item` is in
    item: { type: Schema.Types.ObjectId, refPath: 'kind', required: true, index: true },
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reporterName: { type: String, required: true }, // kept for when the account is gone
    reason: { type: String, required: true },
    closedAt: { type: Date, default: null }, // empty while an organizer still has to look at it
  },
  schemaOptions
);

/** The `reports` collection. */
export const Report = mongoose.model('Report', reportSchema);
