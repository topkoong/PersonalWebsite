import { Link, useLoaderData } from 'react-router';
import { OwnWork } from '../components/account/OwnWork.jsx';
import { DeleteButton } from '../components/forms/DeleteButton.jsx';
import { Page } from '../components/layout/Page.jsx';
import { SectionHeading } from '../components/layout/SectionHeading.jsx';
import { BlockNotice } from '../components/moderation/BlockNotice.jsx';
import { useSession } from '../hooks/useSession.js';
import { formatPeriod } from '../utils/format.js';

/** /account: your profile, everything you made, and deleting your account. */
export function AccountPage() {
  const { profile, work } = useLoaderData();
  const { user } = useSession();
  // Someone who is blocked can look, hide and delete, so every other button goes away. The server
  // refuses the same things.
  const isBlocked = Boolean(user?.block);
  return (
    <Page
      title="My account"
      intro={user && `Signed in as ${user.displayName}`}
      actions={
        !isBlocked && (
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
        )
      }
    >
      <BlockNotice member={user} />
      <OwnWork work={work} />
      {profile ? (
        <OwnProfile profile={profile} isBlocked={isBlocked} />
      ) : isBlocked ? null : (
        <section>
          <h2>Your profile</h2>
          <p>You don't have a profile yet. Create one to appear on the Members page.</p>
          <Link className="button button-primary" to="profile">
            Create your profile
          </Link>
        </section>
      )}
      <section>
        <h2>Leaving</h2>
        {/* Otherwise they could sign in again and get a new account that isn't blocked. */}
        {isBlocked ? (
          <p>To delete a blocked account, ask an organizer.</p>
        ) : (
          <>
            <p>
              Deleting your account removes your profile and your drafts, and signs you out. What you
              published stays.
            </p>
            <DeleteButton
              action="delete-account"
              label="Delete my account"
              question="Delete your account, profile and drafts? This can't be undone."
            />
          </>
        )}
      </section>
    </Page>
  );
}

/** Your job, skills, experience and education, with buttons to change them. */
const OwnProfile = ({ profile, isBlocked }) => (
  <>
    <section>
      <SectionHeading title="Your profile">
        <div className="actions">
          <Link className="button" to={`/profiles/${encodeURIComponent(profile.handle)}`}>
            View profile
          </Link>
          {!isBlocked && (
            <Link className="button" to="profile">
              Edit profile
            </Link>
          )}
        </div>
      </SectionHeading>
      <p>
        {profile.status}, {profile.skills.join(', ')}
      </p>
    </section>
    <OwnTimeline
      title="Experience"
      list="experience"
      isBlocked={isBlocked}
      items={profile.experience}
      name={job => `${job.title}, ${job.company}`}
    />
    <OwnTimeline
      title="Education"
      list="education"
      isBlocked={isBlocked}
      items={profile.education}
      name={study => `${study.degree}, ${study.school}`}
    />
  </>
);

/** Your jobs or your schools. Both look the same, so `name` says how to write one of them. */
const OwnTimeline = ({ title, list, isBlocked, items, name }) => (
  <section>
    <SectionHeading title={title}>
      {!isBlocked && (
        <Link className="button" to={`${list}/new`}>
          Add {list}
        </Link>
      )}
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
