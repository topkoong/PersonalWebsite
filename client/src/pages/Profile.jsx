import { Link, useLoaderData } from 'react-router';
import { GithubRepos } from '../components/GithubRepos.jsx';
import { Avatar, describeJob } from '../components/People.jsx';
import { Page } from '../components/Page.jsx';
import { SectionHeading } from '../components/SectionHeading.jsx';
import { StoryGrid } from '../components/Stories.jsx';
import { fromPost, fromProject } from '../entries.js';
import { formatRange } from '../format.js';

const linkLabels = { twitter: 'Twitter', facebook: 'Facebook', linkedin: 'LinkedIn', instagram: 'Instagram' };

export function Profile() {
  const { profile, posts, projects } = useLoaderData();
  const name = profile._user?.displayName ?? profile.handle;
  const links = [
    ['Website', profile.website],
    ...Object.entries(linkLabels).map(([key, label]) => [label, profile.social?.[key]]),
  ].filter(([, url]) => /^https?:\/\//.test(url));

  return (
    <Page title={name} intro={profile.status ? describeJob(profile) : `${name} hasn't filled in a profile yet.`}>
      <div className="person">
        <Avatar user={profile._user} />
        <div>
          {profile.bio && <p className="preserve-lines bio">{profile.bio}</p>}
          {links.length > 0 && (
            <p className="inline-links">
              {links.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}
            </p>
          )}
        </div>
      </div>
      {posts.length > 0 && (
        <section>
          <SectionHeading title="Posts" text={`by ${name}`} />
          <StoryGrid entries={posts.map(fromPost)} />
        </section>
      )}
      {projects.length > 0 && (
        <section>
          <SectionHeading title="Projects" text={`by ${name}`} />
          <StoryGrid entries={projects.map(fromProject)} />
        </section>
      )}
      {profile.skills.length > 0 && (
        <section>
          <h2>Skills</h2>
          <p>{profile.skills.join(', ')}</p>
        </section>
      )}
      {profile.status && (
        <div className="columns">
          <Records title="Experience" empty="No experience listed." items={profile.experience.map(job => ({
            ...job, heading: job.title, place: [job.company, job.location],
          }))} />
          <Records title="Education" empty="No education listed." items={profile.education.map(study => ({
            ...study, heading: `${study.degree}, ${study.fieldofstudy}`, place: [study.school],
          }))} />
        </div>
      )}
      {profile.githubusername && <GithubRepos username={profile.githubusername} />}
      <Link to="/profiles">Back to all people</Link>
    </Page>
  );
}

function Records({ title, empty, items }) {
  return (
    <section>
      <h2>{title}</h2>
      {items.length === 0 && <p className="empty">{empty}</p>}
      <ul className="records">
        {items.map(item => (
          <li key={item._id}>
            <h3>{item.heading}</h3>
            <p>{item.place.filter(Boolean).join(', ')}</p>
            <p className="detail">{formatRange(item.from, item.to)}</p>
            {item.description && <p className="preserve-lines">{item.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
