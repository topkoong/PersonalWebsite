import { Report } from '../models/Report.js';

/** Saves what a member says about an item. Reporting it again only changes their reason. */
export function saveReport(item, reporter, reason) {
  return Report.findOneAndUpdate(
    { item: item._id, reporter: reporter._id, closedAt: null },
    { kind: item.constructor.modelName, reporterName: reporter.displayName, reason },
    { upsert: true, returnDocument: 'after' }
  );
}

/** Takes an item off the organizers' list. The reports themselves are kept. */
export function closeReports(itemId) {
  return Report.updateMany({ item: itemId, closedAt: null }, { closedAt: new Date() });
}

/** What organizers still have to look at, newest first. */
export async function listOpenReports() {
  const reports = await Report.find({ closedAt: null })
    .sort({ createdAt: -1 })
    .populate('item', 'title author authorName isDraft');
  // The item can be gone. While it is a draft, there is nothing to look at.
  return reports.filter(({ item }) => item && !item.isDraft);
}
