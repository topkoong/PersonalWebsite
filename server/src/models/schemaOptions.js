/**
 * Shared by every model. MongoDB calls the key `_id`; the API calls it `id` and
 * leaves out Mongoose's version number.
 */
export const publicJson = {
  versionKey: false,
  transform(document, { _id, ...rest }) {
    return { id: String(_id), ...rest };
  },
};

/** `timestamps` makes Mongoose fill in `createdAt` and `updatedAt`. */
export const schemaOptions = { timestamps: true, toJSON: publicJson };
