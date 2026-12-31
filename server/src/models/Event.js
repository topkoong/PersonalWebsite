import mongoose, { Schema } from 'mongoose';
import { contentFields } from './contentFields.js';
import { schemaOptions } from './schemaOptions.js';

/** A meetup, talk or anything else that people can come to. */
const eventSchema = new Schema(
  {
    ...contentFields,
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    timeZone: { type: String, required: true }, // where it happens, such as "Asia/Bangkok"
    location: { type: String, required: true }, // an address, or "Online"
    signUpUrl: { type: String, default: '' },
    description: { type: String, required: true },
  },
  schemaOptions
);

/** The `events` collection. */
export const Event = mongoose.model('Event', eventSchema);
