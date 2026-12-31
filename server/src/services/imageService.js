import { Image } from '../models/Image.js';

const IMAGE_ADDRESS = /\/api\/images\/([a-f\d]{24})/g;

/** Stores an uploaded file and returns its address on this site. */
export async function saveImage({ data, contentType, owner }) {
  const image = await Image.create({ data, contentType, owner });
  return `/api/images/${image.id}`;
}

/**
 * Deletes the pictures a post or project used and no longer does. Called after it
 * is changed (with its new version) or deleted (with nothing).
 */
export async function deleteUnusedImages(before, after = {}) {
  const stillUsed = new Set(findImageIds(after));
  const unused = findImageIds(before).filter(id => !stillUsed.has(id));
  if (unused.length > 0) await Image.deleteMany({ _id: { $in: unused }, owner: before.author });
}

/** Hides the pictures of a draft or of something that is taken down, and shows all others. */
export async function updateImageVisibility(item) {
  const isHidden = item.isDraft || Boolean(item.removal);
  await Image.updateMany({ _id: { $in: findImageIds(item) }, owner: item.author }, { isHidden });
}

/** Pictures can be the cover, or inside the text of a post. */
const findImageIds = ({ coverImageUrl = '', body = '' }) =>
  [...`${coverImageUrl} ${body}`.matchAll(IMAGE_ADDRESS)].map(match => match[1]);
