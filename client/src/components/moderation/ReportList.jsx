import { Form, Link } from 'react-router';
import { SectionHeading } from '../layout/SectionHeading.jsx';

const ADDRESSES = { Post: '/blog', Project: '/projects', Event: '/events' };

/** The part of an organizer's dashboard with what members reported, one entry for each item. */
export function ReportList({ reports }) {
  const reportsByItem = Object.values(Object.groupBy(reports, report => report.item.id));
  if (reportsByItem.length === 0) return null;
  return (
    <section>
      <SectionHeading title="Reports" text="to look at" />
      <ul className="records">
        {reportsByItem.map(itemReports => {
          const { item, kind } = itemReports[0];
          const address = `${ADDRESSES[kind]}/${item.id}`;
          return (
            <li key={item.id} className="record-row">
              <div>
                <h3>
                  <Link to={address}>{item.title}</Link>
                </h3>
                <p className="detail">By {item.authorName}</p>
                {itemReports.map(({ id, reporterName, reason }) => (
                  <p key={id}>
                    {reporterName}: {reason}
                  </p>
                ))}
              </div>
              <Form method="post" action={`${address}/dismiss-reports`}>
                <button className="button" aria-label={`Dismiss reports about ${item.title}`}>
                  Dismiss
                </button>
              </Form>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
