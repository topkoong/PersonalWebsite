import { Link, useLoaderData } from 'react-router';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { Page } from '../components/Page.jsx';
import { formatRange } from '../format.js';
import { useSession } from '../useSession.js';

export function Dashboard() {
  const profile = useLoaderData();
  const { user } = useSession();
  return (
    <Page
      title="Dashboard"
      intro={user && `Signed in as ${user.displayName}`}
      actions={
        <>
          <Link className="button" to="/blog/new">Write a post</Link>
          <Link className="button" to="/projects/new">Add a project</Link>
        </>
      }
    >
      {profile ? <OwnProfile profile={profile} /> : (
        <section>
          <h2>Your profile</h2>
          <p>You don't have a profile yet. Create one to appear on the Profiles page.</p>
          <Link className="button button-primary" to="profile">Create your profile</Link>
        </section>
      )}
      <section>
        <h2>Account</h2>
        <p>Deleting your account removes your profile and signs you out. Your posts and projects stay.</p>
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
      <div className="section-heading">
        <h2>Your profile</h2>
        <div className="actions">
          <Link className="button" to={`/profiles/${encodeURIComponent(profile.handle)}`}>View profile</Link>
          <Link className="button" to="profile">Edit profile</Link>
        </div>
      </div>
      <p>{profile.status}, {profile.skills.join(', ')}</p>
    </section>
    <EntryTable title="Experience" path="experience" items={profile.experience} name={job => `${job.title}, ${job.company}`} />
    <EntryTable title="Education" path="education" items={profile.education} name={study => `${study.degree}, ${study.school}`} />
  </>
);

const EntryTable = ({ title, path, items, name }) => (
  <section>
    <div className="section-heading">
      <h2>{title}</h2>
      <Link className="button" to={`${path}/new`}>Add {path}</Link>
    </div>
    {items.length === 0 && <p className="empty">Nothing added yet.</p>}
    <ul className="records">
      {items.map(item => (
        <li key={item._id} className="record-row">
          <div>
            <h3>{name(item)}</h3>
            <p className="detail">{formatRange(item.from, item.to)}</p>
          </div>
          <DeleteButton action={`${path}/${item._id}/delete`} question={`Delete "${name(item)}"?`} name={name(item)} />
        </li>
      ))}
    </ul>
  </section>
);
