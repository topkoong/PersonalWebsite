import mongoose, { Schema } from 'mongoose';
import { schemaOptions } from './schemaOptions.js';

/** An uploaded picture. The file itself is stored in `data`. */
const imageSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contentType: { type: String, required: true }, // such as "image/webp"
    isHidden: { type: Boolean, default: false }, // while the post that shows it is taken down
    data: { type: Buffer, required: true },
  },
  schemaOptions
);

export const Image = mongoose.model('Image', imageSchema);
