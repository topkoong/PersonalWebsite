import { Link, useLoaderData } from 'react-router';
import { EventList } from '../components/events/EventList.jsx';
import { Page } from '../components/layout/Page.jsx';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { splitEvents } from '../utils/events.js';

/** /events: what is coming up, then what is over. */
export function EventsPage() {
  const { upcoming, past } = splitEvents(useLoaderData());
  return (
    <Page
      title="Events"
      intro="Meetups, talks and workshops by members. Times are local to each event."
      actions={
        <Link className="button button-primary" to="/events/new">
          Add an event
        </Link>
      }
    >
      <section>
        <SectionHeading title="Coming up" />
        <EventList events={upcoming} emptyText="Nothing planned yet. Why not add something?" />
      </section>
      {past.length > 0 && (
        <section>
          <SectionHeading title="Past events" />
          <EventList events={past} />
        </section>
      )}
    </Page>
  );
}
