import { useLoaderData } from 'react-router';
import { Page } from '../components/layout/Page.jsx';
import { BlockedList } from '../components/moderation/BlockedList.jsx';
import { RemovedList } from '../components/moderation/RemovedList.jsx';
import { ReportList } from '../components/moderation/ReportList.jsx';

/** /organizer: what members reported, what was taken down, and who is blocked. */
export function OrganizerPage() {
  const { reports, removed, blocked } = useLoaderData();
  return (
    <Page
      title="Organizer"
      intro="What needs a look, and what you did about it. Only organizers see this page."
    >
      <ReportList reports={reports} />
      <RemovedList removed={removed} />
      <BlockedList members={blocked} />
    </Page>
  );
}
