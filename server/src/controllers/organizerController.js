import { notFound } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { listOpenReports } from '../services/reportService.js';
import { blockSchema } from '../validation/reasonSchema.js';

/** The reports nobody has handled yet. */
export async function showReports(req, res) {
  res.json(await listOpenReports());
}

/** Who is blocked and why, the latest first. */
export async function listBlocked(req, res) {
  const users = await User.find({ block: { $ne: null } }, 'displayName avatarUrl block');
  res.json(users.sort((a, b) => b.block.blockedAt - a.block.blockedAt));
}

/** Stops someone from publishing. What they published stays until it is taken down. */
export async function blockMember(req, res) {
  const { reason } = blockSchema.parse(req.body);
  const block = { reason, blockedBy: req.user._id, blockedAt: new Date() };
  const member = await User.findOneAndUpdate(
    { _id: req.params.id, isOrganizer: { $ne: true } },
    { block },
    { returnDocument: 'after' }
  );
  if (member) return res.json(member);
  if (!(await User.exists({ _id: req.params.id }))) return notFound(req, res);
  res.status(409).json({ message: "An organizer can't be blocked" });
}

/** Lets someone publish again. They are signed in as before, so they need to do nothing. */
export async function unblockMember(req, res) {
  const member = await User.findByIdAndUpdate(
    req.params.id,
    { $unset: { block: 1 } },
    { returnDocument: 'after' }
  );
  if (!member) return notFound(req, res);
  res.json(member);
}
