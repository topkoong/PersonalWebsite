import { Link, useLoaderData } from 'react-router';
import { DeleteButton } from '../components/forms/DeleteButton.jsx';
import { Page } from '../components/layout/Page.jsx';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { RemovedList } from '../components/moderation/RemovedList.jsx';
import { useSession } from '../hooks/useSession.js';
import { formatPeriod } from '../utils/format.js';

/** /dashboard: your profile, what was taken down, and deleting your account. */
export function DashboardPage() {
  const { profile, removed } = useLoaderData();
  const { user } = useSession();
  return (
    <Page
      title="Dashboard"
      intro={user && `Signed in as ${user.displayName}`}
      actions={
        <>
          <Link className="button" to="/blog/new">
            Write a post
          </Link>
          <Link className="button" to="/projects/new">
            Add a project
          </Link>
          <Link className="button" to="/events/new">
            Add an event
          </Link>
        </>
      }
    >
      {profile ? (
        <OwnProfile profile={profile} />
      ) : (
        <section>
          <h2>Your profile</h2>
          <p>You don't have a profile yet. Create one to appear on the Members page.</p>
          <Link className="button button-primary" to="profile">
            Create your profile
          </Link>
        </section>
      )}
      <RemovedList removed={removed} />
      <section>
        <h2>Account</h2>
        <p>Deleting your account removes your profile and signs you out. What you published stays.</p>
        <DeleteButton
          action="delete-account"
          label="Delete my account"
          question="Delete your account and profile? This can't be undone."
        />
      </section>
    </Page>
  );
}

const OwnProfile = ({ profile }) => (
  <>
    <section>
      <SectionHeading title="Your profile">
        <div className="actions">
          <Link className="button" to={`/profiles/${encodeURIComponent(profile.handle)}`}>
            View profile
          </Link>
          <Link className="button" to="profile">
            Edit profile
          </Link>
        </div>
      </SectionHeading>
      <p>
        {profile.status}, {profile.skills.join(', ')}
      </p>
    </section>
    <OwnTimeline
      title="Experience"
      list="experience"
      items={profile.experience}
      name={job => `${job.title}, ${job.company}`}
    />
    <OwnTimeline
      title="Education"
      list="education"
      items={profile.education}
      name={study => `${study.degree}, ${study.school}`}
    />
  </>
);

const OwnTimeline = ({ title, list, items, name }) => (
  <section>
    <SectionHeading title={title}>
      <Link className="button" to={`${list}/new`}>
        Add {list}
      </Link>
    </SectionHeading>
    {items.length === 0 && <p className="empty">Nothing added yet.</p>}
    <ul className="records">
      {items.map(item => (
        <li key={item.id} className="record-row">
          <div>
            <h3>{name(item)}</h3>
            <p className="detail">{formatPeriod(item)}</p>
          </div>
          <DeleteButton
            action={`${list}/${item.id}/delete`}
            question={`Delete "${name(item)}"?`}
            name={name(item)}
          />
        </li>
      ))}
    </ul>
  </section>
);
